import { FocusSession } from '../models/focusSession.model.js'
import { Task } from '../models/task.model.js'
import { Activity } from '../models/activity.model.js'
import { getCoffeeRewardForDuration } from '../constants/focus.constants.js'
import { ApiError } from '../utils/ApiError.js'
import { logger } from '../config/logger.js'
import { toLocalDateString } from '../utils/date.util.js'
import * as notificationService from './notification.service.js'

export function computeServerElapsedSeconds(doc, now = new Date()) {
  let elapsed = doc.accumulatedFocusSeconds || 0
  if (doc.status === 'running' && doc.runningSince) {
    const delta = Math.max(
      0,
      Math.floor((now.getTime() - new Date(doc.runningSince).getTime()) / 1000)
    )
    elapsed += delta
  }
  if (doc.status === 'completed') {
    return doc.plannedDurationSeconds
  }
  return Math.min(doc.plannedDurationSeconds, Math.max(0, elapsed))
}

export function serializeFocusSession(doc, now = new Date()) {
  const elapsedSeconds = computeServerElapsedSeconds(doc, now)
  const remainingSeconds = Math.max(0, doc.plannedDurationSeconds - elapsedSeconds)

  return {
    id: String(doc._id),
    taskId: doc.taskId ? String(doc.taskId) : null,
    sessionTitle: doc.sessionTitle || 'Quiet focus',
    plannedDurationSeconds: doc.plannedDurationSeconds,
    accumulatedFocusSeconds: doc.accumulatedFocusSeconds || 0,
    elapsedSeconds,
    remainingSeconds,
    startedAt: doc.startedAt ? new Date(doc.startedAt).toISOString() : null,
    runningSince: doc.runningSince
      ? new Date(doc.runningSince).toISOString()
      : null,
    pausedAt: doc.pausedAt ? new Date(doc.pausedAt).toISOString() : null,
    completedAt: doc.completedAt
      ? new Date(doc.completedAt).toISOString()
      : null,
    status: doc.status,
    coffeeRewardType: doc.coffeeRewardType,
    durationMinutes: Math.round(doc.plannedDurationSeconds / 60),
  }
}

async function finalizeCompletedSession(doc, timezone, onCompletedHook) {
  const now = new Date()
  const updated = await FocusSession.findOneAndUpdate(
    {
      _id: doc._id,
      userId: doc.userId,
      status: { $in: ['running', 'paused'] },
    },
    {
      $set: {
        status: 'completed',
        accumulatedFocusSeconds: doc.plannedDurationSeconds,
        runningSince: null,
        pausedAt: null,
        completedAt: now,
      },
    },
    { new: true }
  ).lean()

  if (!updated) {
    const existing = await FocusSession.findOne({
      _id: doc._id,
      userId: doc.userId,
    }).lean()
    return {
      session: serializeFocusSession(existing, now),
      unlockedAchievements: [],
    }
  }

  const durationMinutes = Math.round(updated.plannedDurationSeconds / 60)
  await Activity.updateOne(
    { userId: updated.userId, uniqueEventKey: `focus:${updated._id}` },
    {
      $setOnInsert: {
        userId: updated.userId,
        type: 'focus_completed',
        entityId: updated._id,
        uniqueEventKey: `focus:${updated._id}`,
        occurredAt: now,
        localDate: toLocalDateString(now, timezone),
        durationMinutes,
      },
    },
    { upsert: true }
  )

  const unlockedAchievements = onCompletedHook
    ? await onCompletedHook(updated.userId, timezone)
    : []

  await notificationService.notifyFocusCompleted({
    userId: updated.userId,
    session: updated,
  })

  logger.info(
    {
      userId: String(updated.userId),
      sessionId: String(updated._id),
      coffeeRewardType: updated.coffeeRewardType,
    },
    'Focus session completed'
  )

  return {
    session: serializeFocusSession(updated, now),
    unlockedAchievements,
  }
}

export async function startFocusSession(
  userId,
  { plannedDurationSeconds, taskId, sessionTitle }
) {
  let resolvedTitle = sessionTitle?.trim() || 'Quiet focus'
  if (taskId) {
    const ownedTask = await Task.findOne({ _id: taskId, userId }).lean()
    if (!ownedTask) {
      throw new ApiError(404, 'Linked task not found')
    }
    if (!sessionTitle?.trim()) {
      resolvedTitle = ownedTask.title
    }
  }

  const existingActive = await FocusSession.findOne({
    userId,
    status: { $in: ['running', 'paused'] },
  }).lean()

  if (existingActive) {
    throw new ApiError(409, 'You already have an active focus session')
  }

  const now = new Date()
  const coffeeRewardType = getCoffeeRewardForDuration(plannedDurationSeconds)

  const created = await FocusSession.create({
    userId,
    taskId: taskId || null,
    sessionTitle: resolvedTitle,
    plannedDurationSeconds,
    accumulatedFocusSeconds: 0,
    startedAt: now,
    runningSince: now,
    status: 'running',
    coffeeRewardType,
  })

  logger.info(
    { userId: String(userId), sessionId: String(created._id) },
    'Focus session started'
  )
  return serializeFocusSession(created, now)
}

export async function getActiveFocusSession(
  userId,
  timezone = 'UTC',
  onCompletedHook = null
) {
  const active = await FocusSession.findOne({
    userId,
    status: { $in: ['running', 'paused'] },
  }).lean()

  if (!active) return { session: null, autoCompleted: false }

  const now = new Date()
  const elapsed = computeServerElapsedSeconds(active, now)

  // If timer reached zero while browser was closed, finalize idempotently
  if (active.status === 'running' && elapsed >= active.plannedDurationSeconds) {
    const result = await finalizeCompletedSession(
      active,
      timezone,
      onCompletedHook
    )
    return {
      session: result.session,
      autoCompleted: true,
      unlockedAchievements: result.unlockedAchievements,
    }
  }

  return { session: serializeFocusSession(active, now), autoCompleted: false }
}

export async function pauseFocusSession(userId, sessionId) {
  const existing = await FocusSession.findOne({
    _id: sessionId,
    userId,
    status: 'running',
  }).lean()

  if (!existing) {
    throw new ApiError(404, 'Active running focus session not found')
  }

  const now = new Date()
  const elapsed = computeServerElapsedSeconds(existing, now)

  const updated = await FocusSession.findOneAndUpdate(
    { _id: sessionId, userId, status: 'running' },
    {
      $set: {
        status: 'paused',
        accumulatedFocusSeconds: elapsed,
        runningSince: null,
        pausedAt: now,
      },
    },
    { new: true }
  ).lean()

  if (!updated) {
    throw new ApiError(409, 'Focus session state changed concurrently')
  }

  return serializeFocusSession(updated, now)
}

export async function resumeFocusSession(userId, sessionId) {
  const now = new Date()
  const updated = await FocusSession.findOneAndUpdate(
    { _id: sessionId, userId, status: 'paused' },
    {
      $set: {
        status: 'running',
        runningSince: now,
        pausedAt: null,
      },
    },
    { new: true }
  ).lean()

  if (!updated) {
    throw new ApiError(404, 'Paused focus session not found')
  }

  return serializeFocusSession(updated, now)
}

export async function completeFocusSession(
  userId,
  sessionId,
  timezone = 'UTC',
  onCompletedHook = null
) {
  const existing = await FocusSession.findOne({ _id: sessionId, userId }).lean()
  if (!existing) {
    throw new ApiError(404, 'Focus session not found')
  }

  if (existing.status === 'completed') {
    return {
      session: serializeFocusSession(existing),
      unlockedAchievements: [],
    }
  }

  if (existing.status === 'cancelled') {
    throw new ApiError(400, 'Cancelled sessions cannot be completed')
  }

  const now = new Date()
  const elapsed = computeServerElapsedSeconds(existing, now)
  if (elapsed < existing.plannedDurationSeconds) {
    throw new ApiError(
      400,
      'Focus session has not reached its planned duration yet'
    )
  }

  return finalizeCompletedSession(existing, timezone, onCompletedHook)
}

export async function cancelFocusSession(userId, sessionId) {
  const updated = await FocusSession.findOneAndUpdate(
    {
      _id: sessionId,
      userId,
      status: { $in: ['running', 'paused'] },
    },
    {
      $set: {
        status: 'cancelled',
        runningSince: null,
      },
    },
    { new: true }
  ).lean()

  if (!updated) {
    throw new ApiError(404, 'Active focus session not found')
  }

  logger.info(
    { userId: String(userId), sessionId: String(sessionId) },
    'Focus session cancelled'
  )
  return serializeFocusSession(updated)
}

export async function listFocusHistory(userId, { page, limit }) {
  const filter = { userId, status: 'completed' }
  const skip = (page - 1) * limit

  const [docs, total] = await Promise.all([
    FocusSession.find(filter)
      .sort({ completedAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    FocusSession.countDocuments(filter),
  ])

  return {
    sessions: docs.map((d) => serializeFocusSession(d)),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  }
}

export async function getCoffeeCollection(userId) {
  const completed = await FocusSession.find({
    userId,
    status: 'completed',
  })
    .select('coffeeRewardType plannedDurationSeconds completedAt')
    .lean()

  const totalCups = completed.length
  const totalMinutes = completed.reduce(
    (sum, s) => sum + Math.round((s.plannedDurationSeconds || 0) / 60),
    0
  )
  const countsByType = { espresso: 0, cappuccino: 0, americano: 0 }
  for (const s of completed) {
    if (countsByType[s.coffeeRewardType] !== undefined) {
      countsByType[s.coffeeRewardType] += 1
    }
  }

  return {
    totalCups,
    totalMinutes,
    loyaltyCardSize: 8,
    completedCards: Math.floor(totalCups / 8),
    currentCardCups:
      totalCups > 0 && totalCups % 8 === 0 ? 8 : totalCups % 8,
    countsByType,
  }
}
