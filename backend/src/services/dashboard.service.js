import mongoose from 'mongoose'
import { Task } from '../models/task.model.js'
import { getCurrentUser } from './auth.service.js'
import { serializeTask } from './task.service.js'
import { getLocalDayBoundsUtc, normalizeTimeZone } from '../utils/date.util.js'

export async function getDashboardData(userId, timezone = 'UTC') {
  const tz = normalizeTimeZone(timezone)
  const now = new Date()
  const { startUtc, endUtc, localDate } = getLocalDayBoundsUtc(now, tz)
  const ownerObjectId = new mongoose.Types.ObjectId(userId)

  const [user, agg] = await Promise.all([
    getCurrentUser(userId),
    Task.aggregate([
      { $match: { userId: ownerObjectId, archived: false } },
      {
        $facet: {
          counts: [
            {
              $group: {
                _id: null,
                totalTasks: { $sum: 1 },
                pendingCount: {
                  $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] },
                },
                completedCount: {
                  $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
                },
                overdueCount: {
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
                upcomingCount: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ['$status', 'pending'] },
                          { $ne: ['$dueDate', null] },
                          { $gte: ['$dueDate', now] },
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
                todayTotalCount: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $ne: ['$dueDate', null] },
                          { $gte: ['$dueDate', startUtc] },
                          { $lte: ['$dueDate', endUtc] },
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
                todayCompletedCount: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ['$status', 'completed'] },
                          { $ne: ['$dueDate', null] },
                          { $gte: ['$dueDate', startUtc] },
                          { $lte: ['$dueDate', endUtc] },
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
          todayTasks: [
            {
              $match: {
                dueDate: { $ne: null, $gte: startUtc, $lte: endUtc },
              },
            },
            { $sort: { status: 1, dueDate: 1, _id: -1 } },
            { $limit: 50 },
          ],
        },
      },
    ]),
  ])

  const summary = agg[0]?.counts?.[0] || {
    totalTasks: 0,
    pendingCount: 0,
    completedCount: 0,
    overdueCount: 0,
    upcomingCount: 0,
    todayTotalCount: 0,
    todayCompletedCount: 0,
  }

  const completionPercentage =
    summary.totalTasks > 0
      ? Math.round((summary.completedCount / summary.totalTasks) * 100)
      : 0

  return {
    user: {
      id: user.id,
      fullName: user.fullName,
      avatarId: user.avatarId,
    },
    localDate,
    timezone: tz,
    totalTasks: summary.totalTasks,
    pendingCount: summary.pendingCount,
    completedCount: summary.completedCount,
    overdueCount: summary.overdueCount,
    upcomingCount: summary.upcomingCount,
    completionPercentage,
    todayTotalCount: summary.todayTotalCount,
    todayCompletedCount: summary.todayCompletedCount,
    todayTasks: (agg[0]?.todayTasks || []).map(serializeTask),
  }
}
