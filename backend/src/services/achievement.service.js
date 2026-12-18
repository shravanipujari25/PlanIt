import mongoose from 'mongoose'
import { Activity } from '../models/activity.model.js'
import { UserAchievement } from '../models/userAchievement.model.js'
import { ACHIEVEMENT_DEFINITIONS } from '../constants/achievement.constants.js'
import { toLocalDateString, normalizeTimeZone } from '../utils/date.util.js'
import { computeStreaksFromLocalDates } from './analytics.service.js'
import { logger } from '../config/logger.js'
import * as notificationService from './notification.service.js'

async function getLifetimeStatsForUser(userId, timezone = 'UTC') {
  const tz = normalizeTimeZone(timezone)
  const ownerObjectId = new mongoose.Types.ObjectId(userId)

  const [agg, activityDates] = await Promise.all([
    Activity.aggregate([
      { $match: { userId: ownerObjectId } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          minutes: { $sum: '$durationMinutes' },
        },
      },
    ]),
    Activity.distinct('localDate', { userId: ownerObjectId }),
  ])

  let uniqueTasks = 0
  let focusSessions = 0
  let focusMinutes = 0

  for (const row of agg) {
    if (row._id === 'task_completed') uniqueTasks = row.count
    if (row._id === 'focus_completed') {
      focusSessions = row.count
      focusMinutes = row.minutes
    }
  }

  const now = new Date()
  const todayLocal = toLocalDateString(now, tz)
  const yesterdayLocal = toLocalDateString(
    new Date(now.getTime() - 24 * 60 * 60 * 1000),
    tz
  )
  const streaks = computeStreaksFromLocalDates(
    new Set(activityDates),
    todayLocal,
    yesterdayLocal
  )

  return {
    uniqueTasks,
    focusSessions,
    focusMinutes,
    currentStreak: streaks.currentStreak,
    longestStreak: streaks.longestStreak,
  }
}

export async function evaluateUserAchievements(userId, timezone = 'UTC') {
  const stats = await getLifetimeStatsForUser(userId, timezone)
  const existingDocs = await UserAchievement.find({ userId })
    .select('achievementId')
    .lean()
  const existingSet = new Set(existingDocs.map((d) => d.achievementId))

  const newlyUnlocked = []
  const now = new Date()

  for (const def of ACHIEVEMENT_DEFINITIONS) {
    if (existingSet.has(def.id)) continue
    const currentVal = stats[def.type] || 0
    if (currentVal >= def.target) {
      const res = await UserAchievement.updateOne(
        { userId, achievementId: def.id },
        {
          $setOnInsert: {
            userId,
            achievementId: def.id,
            unlockedAt: now,
            progressSnapshot: currentVal,
          },
        },
        { upsert: true }
      )
      if (res.upsertedCount > 0) {
        newlyUnlocked.push({
          ...def,
          unlockedAt: now.toISOString(),
        })
        await notificationService.notifyAchievementUnlocked({
          userId,
          achievement: {
            key: def.id,
            title: def.title || def.name,
            name: def.name,
            description: def.description,
          },
        })
      }
    }
  }

  if (newlyUnlocked.length > 0) {
    logger.info(
      {
        userId: String(userId),
        unlockedIds: newlyUnlocked.map((a) => a.id),
      },
      'New garden achievements unlocked'
    )
  }

  return newlyUnlocked
}

export async function getGardenState(userId, timezone = 'UTC') {
  // Reconcile any missed milestones safely
  await evaluateUserAchievements(userId, timezone)

  const [stats, unlockedDocs] = await Promise.all([
    getLifetimeStatsForUser(userId, timezone),
    UserAchievement.find({ userId }).sort({ unlockedAt: -1 }).lean(),
  ])

  const unlockedMap = new Map(
    unlockedDocs.map((d) => [d.achievementId, d.unlockedAt])
  )

  const unlockedPlants = []
  const lockedPlants = []

  for (const def of ACHIEVEMENT_DEFINITIONS) {
    const current = stats[def.type] || 0
    const unlockedAt = unlockedMap.get(def.id) || null
    const item = {
      ...def,
      current,
      progressPct: Math.min(100, Math.round((current / def.target) * 100)),
      unlocked: Boolean(unlockedAt),
      unlockedAt: unlockedAt ? new Date(unlockedAt).toISOString() : null,
    }
    if (item.unlocked) unlockedPlants.push(item)
    else lockedPlants.push(item)
  }

  return {
    lifetimeStats: stats,
    totalUnlocked: unlockedPlants.length,
    totalMilestones: ACHIEVEMENT_DEFINITIONS.length,
    unlockedPlants,
    lockedPlants,
    recentlyUnlocked: unlockedPlants.slice(0, 3),
  }
}

export async function getAchievementHistory(userId) {
  const docs = await UserAchievement.find({ userId })
    .sort({ unlockedAt: -1 })
    .lean()
  const defMap = new Map(ACHIEVEMENT_DEFINITIONS.map((d) => [d.id, d]))

  return docs.map((d) => ({
    id: d.achievementId,
    ...(defMap.get(d.achievementId) || {}),
    unlockedAt: d.unlockedAt ? new Date(d.unlockedAt).toISOString() : null,
    progressSnapshot: d.progressSnapshot || 0,
  }))
}
