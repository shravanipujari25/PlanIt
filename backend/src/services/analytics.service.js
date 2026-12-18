import mongoose from 'mongoose'
import { Task } from '../models/task.model.js'
import { FocusSession } from '../models/focusSession.model.js'
import { Activity } from '../models/activity.model.js'
import { normalizeTimeZone, toLocalDateString } from '../utils/date.util.js'

function buildDateBuckets(startDate, endDate, tz) {
  const buckets = []
  const seen = new Set()
  const cur = new Date(startDate)
  while (cur <= endDate && buckets.length < 185) {
    const key = toLocalDateString(cur, tz)
    if (!seen.has(key)) {
      seen.add(key)
      buckets.push(key)
    }
    cur.setUTCDate(cur.getUTCDate() + 1)
  }
  return buckets
}

export function computeStreaksFromLocalDates(dateSet, todayLocalDate, yesterdayLocalDate) {
  if (!dateSet || dateSet.size === 0) {
    return { currentStreak: 0, longestStreak: 0 }
  }

  let currentStreak = 0
  let cursor = dateSet.has(todayLocalDate)
    ? todayLocalDate
    : dateSet.has(yesterdayLocalDate)
    ? yesterdayLocalDate
    : null

  while (cursor && dateSet.has(cursor)) {
    currentStreak += 1
    const d = new Date(`${cursor}T12:00:00Z`)
    d.setUTCDate(d.getUTCDate() - 1)
    cursor = d.toISOString().slice(0, 10)
  }

  const sorted = Array.from(dateSet).sort()
  let longestStreak = 1
  let run = 1
  for (let i = 1; i < sorted.length; i += 1) {
    const prev = new Date(`${sorted[i - 1]}T12:00:00Z`)
    prev.setUTCDate(prev.getUTCDate() + 1)
    if (prev.toISOString().slice(0, 10) === sorted[i]) {
      run += 1
      if (run > longestStreak) longestStreak = run
    } else {
      run = 1
    }
  }

  return { currentStreak, longestStreak }
}

export async function getAnalyticsData(
  userId,
  { range = 'week', start, end, timezone = 'UTC' }
) {
  const tz = normalizeTimeZone(timezone)
  const now = new Date()

  let rangeStart
  let rangeEnd = now
  if (range === 'custom' && start && end) {
    rangeStart = new Date(start)
    rangeEnd = new Date(end)
  } else if (range === 'month') {
    rangeStart = new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000)
  } else if (range === '90d') {
    rangeStart = new Date(now.getTime() - 89 * 24 * 60 * 60 * 1000)
  } else {
    rangeStart = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000)
  }

  const ownerObjectId = new mongoose.Types.ObjectId(userId)

  const [taskAgg, focusAgg, activityDates] = await Promise.all([
    Task.aggregate([
      { $match: { userId: ownerObjectId, archived: false } },
      {
        $facet: {
          overview: [
            {
              $group: {
                _id: null,
                totalTasks: { $sum: 1 },
                pendingTasks: {
                  $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] },
                },
                completedTasks: {
                  $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
                },
                overdueTasks: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ['$status', 'pending'] },
                          { $ne: ['$dueDate', null] },
                          { $lt: ['$dueDate', now] },
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
              },
            },
          ],
          priorityDistribution: [
            { $group: { _id: '$priority', count: { $sum: 1 } } },
          ],
          workspaceDistribution: [
            {
              $match: { status: 'completed' },
            },
            { $group: { _id: '$workspace', count: { $sum: 1 } } },
          ],
          createdPerDay: [
            {
              $match: {
                createdAt: { $gte: rangeStart, $lte: rangeEnd },
              },
            },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: '%Y-%m-%d',
                    date: '$createdAt',
                    timezone: tz,
                  },
                },
                count: { $sum: 1 },
              },
            },
          ],
          completedPerDay: [
            {
              $match: {
                status: 'completed',
                completedAt: { $ne: null, $gte: rangeStart, $lte: rangeEnd },
              },
            },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: '%Y-%m-%d',
                    date: '$completedAt',
                    timezone: tz,
                  },
                },
                count: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]),
    FocusSession.aggregate([
      { $match: { userId: ownerObjectId } },
      {
        $facet: {
          overview: [
            {
              $group: {
                _id: null,
                totalStartedOrEnded: {
                  $sum: {
                    $cond: [
                      { $in: ['$status', ['completed', 'cancelled']] },
                      1,
                      0,
                    ],
                  },
                },
                completedSessions: {
                  $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
                },
                totalFocusSeconds: {
                  $sum: {
                    $cond: [
                      { $eq: ['$status', 'completed'] },
                      '$plannedDurationSeconds',
                      0,
                    ],
                  },
                },
              },
            },
          ],
          dailyFocus: [
            {
              $match: {
                status: 'completed',
                completedAt: { $ne: null, $gte: rangeStart, $lte: rangeEnd },
              },
            },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: '%Y-%m-%d',
                    date: '$completedAt',
                    timezone: tz,
                  },
                },
                seconds: { $sum: '$plannedDurationSeconds' },
                sessions: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]),
    Activity.distinct('localDate', { userId: ownerObjectId }),
  ])

  const taskOverview = taskAgg[0]?.overview?.[0] || {
    totalTasks: 0,
    pendingTasks: 0,
    completedTasks: 0,
    overdueTasks: 0,
  }
  const completionRate =
    taskOverview.totalTasks > 0
      ? Math.round((taskOverview.completedTasks / taskOverview.totalTasks) * 100)
      : 0

  const priorityMap = { low: 0, medium: 0, high: 0 }
  for (const row of taskAgg[0]?.priorityDistribution || []) {
    if (priorityMap[row._id] !== undefined) priorityMap[row._id] = row.count
  }

  const workspaceDistribution = (
    taskAgg[0]?.workspaceDistribution || []
  ).map((w) => ({
    name: w._id || 'Personal',
    tasks: w.count,
  }))

  const focusOverview = focusAgg[0]?.overview?.[0] || {
    totalStartedOrEnded: 0,
    completedSessions: 0,
    totalFocusSeconds: 0,
  }
  const totalFocusMinutes = Math.round(focusOverview.totalFocusSeconds / 60)
  const averageSessionMinutes =
    focusOverview.completedSessions > 0
      ? Math.round(totalFocusMinutes / focusOverview.completedSessions)
      : 0
  const focusCompletionRate =
    focusOverview.totalStartedOrEnded > 0
      ? Math.round(
          (focusOverview.completedSessions /
            focusOverview.totalStartedOrEnded) *
            100
        )
      : 0

  const createdMap = new Map(
    (taskAgg[0]?.createdPerDay || []).map((r) => [r._id, r.count])
  )
  const completedMap = new Map(
    (taskAgg[0]?.completedPerDay || []).map((r) => [r._id, r.count])
  )
  const focusMap = new Map(
    (focusAgg[0]?.dailyFocus || []).map((r) => [
      r._id,
      { minutes: Math.round(r.seconds / 60), sessions: r.sessions },
    ])
  )

  const buckets = buildDateBuckets(rangeStart, rangeEnd, tz)
  const dailySeries = buckets.map((date) => ({
    date,
    tasksCreated: createdMap.get(date) || 0,
    tasksCompleted: completedMap.get(date) || 0,
    focusMinutes: focusMap.get(date)?.minutes || 0,
    focusSessions: focusMap.get(date)?.sessions || 0,
  }))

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
    range,
    timezone: tz,
    taskMetrics: {
      totalTasks: taskOverview.totalTasks,
      pendingTasks: taskOverview.pendingTasks,
      completedTasks: taskOverview.completedTasks,
      overdueTasks: taskOverview.overdueTasks,
      completionRate,
      priorityDistribution: priorityMap,
      workspaceDistribution,
    },
    focusMetrics: {
      totalCompletedSessions: focusOverview.completedSessions,
      totalFocusMinutes,
      averageSessionMinutes,
      weeklyFocusHours: Number((totalFocusMinutes / 60).toFixed(1)),
      focusCompletionRate,
    },
    streakMetrics: {
      currentStreak: streaks.currentStreak,
      longestStreak: streaks.longestStreak,
      activeDays: activityDates,
    },
    dailySeries,
  }
}
