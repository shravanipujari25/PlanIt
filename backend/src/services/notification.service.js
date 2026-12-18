import mongoose from 'mongoose'
import { Notification } from '../models/notification.model.js'
import { NotificationPreference } from '../models/notificationPreference.model.js'
import { TeamMember } from '../models/teamMember.model.js'
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  NOTIFICATION_TYPES,
  PREFERENCE_KEY_BY_TYPE,
} from '../constants/notification.constants.js'
import { ApiError } from '../utils/ApiError.js'
import { logger } from '../config/logger.js'
import { emitNotificationEvent } from '../config/realtime.js'

export function sanitizeActionPath(path) {
  if (!path || typeof path !== 'string') return null
  const trimmed = path.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return null
  if (/[\r\n\0]/.test(trimmed)) return null
  if (/javascript:|data:|vbscript:/i.test(trimmed)) return null
  return trimmed.slice(0, 200)
}

export function serializeNotification(doc) {
  return {
    id: String(doc._id),
    type: doc.type,
    category: doc.category,
    title: doc.title,
    message: doc.message,
    entityType: doc.entityType || null,
    entityId: doc.entityId ? String(doc.entityId) : null,
    projectId: doc.projectId ? String(doc.projectId) : null,
    actorId: doc.actorId ? String(doc.actorId) : null,
    actionPath: doc.actionPath || null,
    priority: doc.priority || 'normal',
    isRead: Boolean(doc.isRead),
    readAt: doc.readAt ? new Date(doc.readAt).toISOString() : null,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
  }
}

export async function getPreferences(userId) {
  let pref = await NotificationPreference.findOne({ userId }).lean()
  if (!pref) {
    pref = await NotificationPreference.findOneAndUpdate(
      { userId },
      { $setOnInsert: { userId, ...DEFAULT_NOTIFICATION_PREFERENCES } },
      { upsert: true, new: true }
    ).lean()
  }
  return {
    taskReminders: Boolean(pref.taskReminders),
    overdueReminders: Boolean(pref.overdueReminders),
    calendarReminders: Boolean(pref.calendarReminders),
    focusNotifications: Boolean(pref.focusNotifications),
    coffeeNotifications: Boolean(pref.coffeeNotifications),
    achievementNotifications: Boolean(pref.achievementNotifications),
    teamInvitations: Boolean(pref.teamInvitations),
    teamTaskUpdates: Boolean(pref.teamTaskUpdates),
    teamActivityNotifications: Boolean(pref.teamActivityNotifications),
  }
}

export async function updatePreferences(userId, updates) {
  const pref = await NotificationPreference.findOneAndUpdate(
    { userId },
    {
      $set: updates,
      $setOnInsert: { userId },
    },
    { upsert: true, new: true, runValidators: true }
  ).lean()

  return {
    taskReminders: Boolean(pref.taskReminders),
    overdueReminders: Boolean(pref.overdueReminders),
    calendarReminders: Boolean(pref.calendarReminders),
    focusNotifications: Boolean(pref.focusNotifications),
    coffeeNotifications: Boolean(pref.coffeeNotifications),
    achievementNotifications: Boolean(pref.achievementNotifications),
    teamInvitations: Boolean(pref.teamInvitations),
    teamTaskUpdates: Boolean(pref.teamTaskUpdates),
    teamActivityNotifications: Boolean(pref.teamActivityNotifications),
  }
}

export async function createNotification({
  userId,
  type,
  category,
  title,
  message,
  entityType = null,
  entityId = null,
  projectId = null,
  actorId = null,
  actionPath = null,
  priority = 'normal',
  uniqueEventKey = undefined,
}) {
  try {
    if (!userId || !mongoose.Types.ObjectId.isValid(String(userId))) {
      return null
    }
    if (!NOTIFICATION_TYPES.includes(type)) {
      logger.warn({ type }, 'Ignored unknown notification type')
      return null
    }

    // Check recipient preference (security alerts have null prefKey and always send)
    const prefKey = PREFERENCE_KEY_BY_TYPE[type]
    if (prefKey) {
      const prefs = await getPreferences(userId)
      if (!prefs[prefKey]) {
        return null
      }
    }

    const docData = {
      userId,
      type,
      category,
      title: String(title).trim().slice(0, 140),
      message: String(message).trim().slice(0, 500),
      entityType,
      entityId: entityId || null,
      projectId: projectId || null,
      actorId: actorId || null,
      actionPath: sanitizeActionPath(actionPath),
      priority,
      isRead: false,
      readAt: null,
    }
    if (uniqueEventKey) {
      docData.uniqueEventKey = String(uniqueEventKey).slice(0, 200)
    }

    const created = await Notification.create(docData)
    const serialized = serializeNotification(created)

    // Publish live SSE event after DB persistence
    emitNotificationEvent(userId, 'notification:new', {
      notificationId: serialized.id,
      category: serialized.category,
      priority: serialized.priority,
    })

    return serialized
  } catch (err) {
    // Duplicate key error (11000) is expected for idempotent event keys
    if (err?.code === 11000) {
      return null
    }
    logger.error(
      { err: err?.message, type, category },
      'Failed to create notification'
    )
    return null
  }
}

export async function notifyTaskDeadline({ userId, task, windowType }) {
  const dueMs = new Date(task.dueDate).getTime()
  const is1h = windowType === '1h'
  return createNotification({
    userId,
    type: is1h ? 'task_deadline_1h' : 'task_deadline_24h',
    category: 'tasks',
    title: is1h ? 'Almost time!' : 'A little heads-up!',
    message: is1h
      ? `Your task "${task.title}" is due within one hour.`
      : `Your task "${task.title}" is due within 24 hours.`,
    entityType: 'task',
    entityId: task._id,
    actionPath: '/tasks',
    priority: is1h ? 'high' : 'normal',
    uniqueEventKey: `task:${task._id}:deadline${windowType}:${dueMs}`,
  })
}

export async function notifyOverdueTask({ userId, task }) {
  const dueMs = new Date(task.dueDate).getTime()
  return createNotification({
    userId,
    type: 'task_overdue',
    category: 'tasks',
    title: 'A task needs your attention',
    message: `"${task.title}" is overdue. You can reschedule it whenever you're ready.`,
    entityType: 'task',
    entityId: task._id,
    actionPath: '/tasks',
    priority: 'high',
    uniqueEventKey: `task:${task._id}:overdue:${dueMs}`,
  })
}

export async function notifyCalendarEvent({ userId, event }) {
  const eventKeyTime = event.startTime
    ? new Date(event.startTime).getTime()
    : event.date
  return createNotification({
    userId,
    type: 'calendar_event_upcoming',
    category: 'calendar',
    title: 'Coming up soon',
    message: `"${event.title}" starts soon on your calendar.`,
    entityType: 'calendar_event',
    entityId: event._id,
    actionPath: `/calendar?date=${encodeURIComponent(event.date)}`,
    priority: 'normal',
    uniqueEventKey: `calendar:${event._id}:upcoming:${eventKeyTime}`,
  })
}

export async function notifyFocusCompleted({ userId, session }) {
  const mins = Math.round((session.plannedDurationSeconds || 1500) / 60)
  return createNotification({
    userId,
    type: 'focus_completed',
    category: 'focus',
    title: 'Focus session complete!',
    message: `You completed a ${mins}-minute focus session and earned a ${session.coffeeRewardType || 'coffee'}!`,
    entityType: 'focus_session',
    entityId: session._id,
    actionPath: '/focus',
    priority: 'normal',
    uniqueEventKey: `focus:${session._id}:completed`,
  })
}

export async function notifyCoffeeEarned({ userId, session, coffeeType }) {
  return createNotification({
    userId,
    type: 'coffee_earned',
    category: 'focus',
    title: 'Your coffee is ready!',
    message: `You've earned a new ${coffeeType} for your coffee collection.`,
    entityType: 'focus_session',
    entityId: session._id,
    actionPath: '/focus',
    priority: 'normal',
    uniqueEventKey: `coffee:${session._id}:earned`,
  })
}

export async function notifyAchievementUnlocked({ userId, achievement }) {
  return createNotification({
    userId,
    type: 'achievement_unlocked',
    category: 'garden',
    title: achievement.title || "Look who's growing!",
    message:
      achievement.description ||
      `You unlocked "${achievement.name}" in your productivity garden!`,
    entityType: 'achievement',
    actionPath: '/analytics',
    priority: 'normal',
    uniqueEventKey: `achievement:${achievement.key}`,
  })
}

export async function notifyTeamInvitation({
  recipientUserId,
  inviterName,
  projectId,
  projectName,
  invitationId,
}) {
  return createNotification({
    userId: recipientUserId,
    type: 'team_invitation_received',
    category: 'teams',
    title: "You've been invited!",
    message: `${inviterName} invited you to collaborate on ${projectName}. Check your email to accept.`,
    entityType: 'team_invitation',
    entityId: invitationId,
    projectId,
    actionPath: '/projects',
    priority: 'high',
    uniqueEventKey: `team_invite:${invitationId}:${recipientUserId}`,
  })
}

export async function notifyMemberJoined({
  ownerId,
  memberId,
  memberName,
  projectId,
  projectName,
}) {
  return createNotification({
    userId: ownerId,
    type: 'team_invitation_accepted',
    category: 'teams',
    title: 'New teammate joined!',
    message: `${memberName} accepted your invitation and joined ${projectName}.`,
    entityType: 'team_project',
    entityId: projectId,
    projectId,
    actorId: memberId,
    actionPath: `/projects/${projectId}`,
    priority: 'normal',
    uniqueEventKey: `team_joined:${projectId}:${memberId}:${Date.now()}`,
  })
}

export async function notifyTaskAssigned({
  assigneeId,
  actorId,
  projectId,
  projectName,
  taskId,
  taskTitle,
}) {
  const isMember = await TeamMember.exists({ projectId, userId: assigneeId })
  if (!isMember) return null
  return createNotification({
    userId: assigneeId,
    type: 'team_task_assigned',
    category: 'teams',
    title: 'A new mission for you!',
    message: `You've been assigned "${taskTitle}" in ${projectName}.`,
    entityType: 'team_task',
    entityId: taskId,
    projectId,
    actorId,
    actionPath: `/projects/${projectId}`,
    priority: 'high',
    uniqueEventKey: `team_task_assigned:${taskId}:${assigneeId}:${Date.now()}`,
  })
}

export async function notifyTeamTaskDeadline({
  assigneeId,
  projectId,
  projectName,
  task,
}) {
  const isMember = await TeamMember.exists({ projectId, userId: assigneeId })
  if (!isMember) return null
  const dueMs = new Date(task.dueDate).getTime()
  return createNotification({
    userId: assigneeId,
    type: 'team_task_deadline',
    category: 'teams',
    title: 'Team task deadline approaching',
    message: `"${task.title}" in ${projectName} is due soon.`,
    entityType: 'team_task',
    entityId: task._id,
    projectId,
    actionPath: `/projects/${projectId}`,
    priority: 'high',
    uniqueEventKey: `team_task:${task._id}:deadline:${assigneeId}:${dueMs}`,
  })
}

export async function notifyTeamTaskCompleted({
  recipientId,
  actorId,
  actorName,
  projectId,
  projectName,
  taskId,
  taskTitle,
}) {
  if (String(recipientId) === String(actorId)) return null
  const isMember = await TeamMember.exists({ projectId, userId: recipientId })
  if (!isMember) return null
  return createNotification({
    userId: recipientId,
    type: 'team_task_completed',
    category: 'teams',
    title: 'Team task completed!',
    message: `${actorName} completed "${taskTitle}" in ${projectName}.`,
    entityType: 'team_task',
    entityId: taskId,
    projectId,
    actorId,
    actionPath: `/projects/${projectId}`,
    priority: 'normal',
    uniqueEventKey: `team_task_completed:${taskId}:${recipientId}`,
  })
}

export async function notifyMemberRemoved({ userId, projectId }) {
  await revokeProjectNotificationsForUser(projectId, userId)
  return createNotification({
    userId,
    type: 'team_member_removed',
    category: 'teams',
    title: 'Team access updated',
    message: 'You are no longer a member of a shared team project.',
    actionPath: '/projects',
    priority: 'normal',
  })
}

export async function notifyPasswordChanged({ userId, isReset = false }) {
  return createNotification({
    userId,
    type: isReset ? 'security_password_reset' : 'security_password_changed',
    category: 'security',
    title: 'Your password was updated',
    message: 'Your PlanIt account password has been changed successfully.',
    actionPath: '/profile',
    priority: 'high',
  })
}

export async function revokeProjectNotificationsForUser(projectId, userId) {
  await Notification.deleteMany({
    userId,
    projectId,
    type: { $ne: 'team_member_removed' },
  })
}

export async function removeNotificationsForEntity(entityType, entityId) {
  await Notification.deleteMany({ entityType, entityId })
}

export async function getNotifications(userId, query) {
  const filter = { userId }
  if (query.category && query.category !== 'all') {
    filter.category = query.category
  }
  if (query.status === 'unread') filter.isRead = false
  if (query.status === 'read') filter.isRead = true

  const sortOrder = query.sort === 'oldest' ? 1 : -1
  const skip = (query.page - 1) * query.limit

  const [docs, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: sortOrder })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ userId, isRead: false }),
  ])

  return {
    notifications: docs.map(serializeNotification),
    unreadCount,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  }
}

export async function getUnreadCount(userId) {
  const unreadCount = await Notification.countDocuments({ userId, isRead: false })
  return { unreadCount }
}

export async function markAsRead(userId, notificationId) {
  const updated = await Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { $set: { isRead: true, readAt: new Date() } },
    { new: true }
  ).lean()
  if (!updated) throw new ApiError(404, 'Notification not found')
  return serializeNotification(updated)
}

export async function markAsUnread(userId, notificationId) {
  const updated = await Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { $set: { isRead: false, readAt: null } },
    { new: true }
  ).lean()
  if (!updated) throw new ApiError(404, 'Notification not found')
  return serializeNotification(updated)
}

export async function markAllAsRead(userId) {
  const result = await Notification.updateMany(
    { userId, isRead: false },
    { $set: { isRead: true, readAt: new Date() } }
  )
  return { modifiedCount: result.modifiedCount || 0 }
}

export async function deleteNotification(userId, notificationId) {
  const deleted = await Notification.findOneAndDelete({
    _id: notificationId,
    userId,
  }).lean()
  if (!deleted) throw new ApiError(404, 'Notification not found')
}

export async function clearNotifications(userId, scope = 'read') {
  const filter = scope === 'all' ? { userId } : { userId, isRead: true }
  const result = await Notification.deleteMany(filter)
  return { deletedCount: result.deletedCount || 0 }
}
