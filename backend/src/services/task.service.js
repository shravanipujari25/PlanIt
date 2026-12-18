import { Task } from '../models/task.model.js'
import { Activity } from '../models/activity.model.js'
import { ApiError } from '../utils/ApiError.js'
import { logger } from '../config/logger.js'
import {
  getLocalDayBoundsUtc,
  toLocalDateString,
  normalizeTimeZone,
} from '../utils/date.util.js'

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function serializeTask(doc) {
  const now = Date.now()
  const dueMs = doc.dueDate ? new Date(doc.dueDate).getTime() : null
  const isCompleted = doc.status === 'completed'
  const isOverdue = !isCompleted && dueMs !== null && dueMs < now
  const isUpcoming = !isCompleted && dueMs !== null && dueMs >= now

  return {
    id: String(doc._id),
    title: doc.title,
    description: doc.description || '',
    priority: doc.priority,
    status: doc.status,
    completed: isCompleted,
    dueDate: doc.dueDate ? new Date(doc.dueDate).toISOString() : null,
    completedAt: doc.completedAt
      ? new Date(doc.completedAt).toISOString()
      : null,
    workspace: doc.workspace || 'Personal',
    pinned: Boolean(doc.pinned),
    archived: Boolean(doc.archived),
    isOverdue,
    isUpcoming,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  }
}

export async function createTask(userId, data) {
  const task = await Task.create({
    title: data.title,
    description: data.description || '',
    priority: data.priority || 'medium',
    dueDate: data.dueDate ? new Date(data.dueDate) : null,
    workspace: data.workspace || 'Personal',
    pinned: Boolean(data.pinned),
    userId, // Always derived exclusively from authenticated user
  })

  logger.info({ userId: String(userId), taskId: String(task._id) }, 'Task created')
  return serializeTask(task)
}

export async function listTasks(userId, query) {
  const tz = normalizeTimeZone(query.timezone)
  const now = new Date()
  const filter = { userId }

  if (query.archived === 'true') filter.archived = true
  else if (query.archived === 'false') filter.archived = false

  if (query.priority && query.priority !== 'all') {
    filter.priority = query.priority
  }

  if (query.workspace && query.workspace !== 'all') {
    filter.workspace = query.workspace
  }

  if (query.status === 'pending') {
    filter.status = 'pending'
  } else if (query.status === 'completed') {
    filter.status = 'completed'
  } else if (query.status === 'overdue') {
    filter.status = 'pending'
    filter.dueDate = { $ne: null, $lt: now }
  } else if (query.status === 'upcoming') {
    filter.status = 'pending'
    filter.dueDate = { $ne: null, $gte: now }
  } else if (query.status === 'today') {
    const { startUtc, endUtc } = getLocalDayBoundsUtc(now, tz)
    filter.dueDate = { $gte: startUtc, $lte: endUtc }
  }

  if (query.dueFrom || query.dueTo) {
    filter.dueDate = { ...(filter.dueDate || {}) }
    if (query.dueFrom) filter.dueDate.$gte = new Date(query.dueFrom)
    if (query.dueTo) filter.dueDate.$lte = new Date(query.dueTo)
  }

  if (query.search) {
    const safeRegex = new RegExp(escapeRegex(query.search), 'i')
    filter.$or = [{ title: safeRegex }, { description: safeRegex }]
  }

  const sortDir = query.sortOrder === 'asc' ? 1 : -1
  const sort = { [query.sortBy]: sortDir, _id: -1 }
  const skip = (query.page - 1) * query.limit

  const [docs, total] = await Promise.all([
    Task.find(filter).sort(sort).skip(skip).limit(query.limit).lean(),
    Task.countDocuments(filter),
  ])

  return {
    tasks: docs.map(serializeTask),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  }
}

export async function getTaskById(userId, taskId) {
  const task = await Task.findOne({ _id: taskId, userId }).lean()
  if (!task) {
    throw new ApiError(404, 'Task not found')
  }
  return serializeTask(task)
}

export async function updateTask(userId, taskId, updates) {
  const setFields = {}
  if (updates.title !== undefined) setFields.title = updates.title
  if (updates.description !== undefined) setFields.description = updates.description
  if (updates.priority !== undefined) setFields.priority = updates.priority
  if (updates.dueDate !== undefined) {
    setFields.dueDate = updates.dueDate ? new Date(updates.dueDate) : null
  }
  if (updates.workspace !== undefined) setFields.workspace = updates.workspace
  if (updates.pinned !== undefined) setFields.pinned = updates.pinned
  if (updates.archived !== undefined) setFields.archived = updates.archived

  const updated = await Task.findOneAndUpdate(
    { _id: taskId, userId },
    { $set: setFields },
    { new: true, runValidators: true }
  ).lean()

  if (!updated) {
    throw new ApiError(404, 'Task not found')
  }

  logger.info({ userId: String(userId), taskId: String(taskId) }, 'Task updated')
  return serializeTask(updated)
}

export async function deleteTask(userId, taskId) {
  const deleted = await Task.findOneAndDelete({ _id: taskId, userId }).lean()
  if (!deleted) {
    throw new ApiError(404, 'Task not found')
  }

  logger.info({ userId: String(userId), taskId: String(taskId) }, 'Task deleted')
}

export async function completeTask(
  userId,
  taskId,
  timezone = 'UTC',
  onCompletedHook = null
) {
  const now = new Date()
  const updated = await Task.findOneAndUpdate(
    { _id: taskId, userId, status: 'pending' },
    { $set: { status: 'completed', completedAt: now } },
    { new: true }
  ).lean()

  if (!updated) {
    const existing = await Task.findOne({ _id: taskId, userId }).lean()
    if (!existing) {
      throw new ApiError(404, 'Task not found')
    }
    // Idempotent return if already completed — never award duplicate rewards
    return { task: serializeTask(existing), newlyCompleted: false, unlockedAchievements: [] }
  }

  // Record unique task completion activity idempotently
  await Activity.updateOne(
    { userId, uniqueEventKey: `task:${taskId}` },
    {
      $setOnInsert: {
        userId,
        type: 'task_completed',
        entityId: updated._id,
        uniqueEventKey: `task:${taskId}`,
        occurredAt: now,
        localDate: toLocalDateString(now, timezone),
        durationMinutes: 0,
      },
    },
    { upsert: true }
  )

  const unlockedAchievements = onCompletedHook
    ? await onCompletedHook(userId, timezone)
    : []

  logger.info({ userId: String(userId), taskId: String(taskId) }, 'Task completed')
  return {
    task: serializeTask(updated),
    newlyCompleted: true,
    unlockedAchievements,
  }
}

export async function reopenTask(userId, taskId) {
  const updated = await Task.findOneAndUpdate(
    { _id: taskId, userId, status: 'completed' },
    { $set: { status: 'pending', completedAt: null } },
    { new: true }
  ).lean()

  if (!updated) {
    const existing = await Task.findOne({ _id: taskId, userId }).lean()
    if (!existing) {
      throw new ApiError(404, 'Task not found')
    }
    return serializeTask(existing)
  }

  logger.info({ userId: String(userId), taskId: String(taskId) }, 'Task reopened')
  return serializeTask(updated)
}
