import test from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'

import { Notification } from '../src/models/notification.model.js'
import { NotificationPreference } from '../src/models/notificationPreference.model.js'
import { Task } from '../src/models/task.model.js'
import { CalendarEvent } from '../src/models/calendarEvent.model.js'
import { TeamTask } from '../src/models/teamTask.model.js'
import {
  notificationQuerySchema,
  clearNotificationsSchema,
  updatePreferencesSchema,
} from '../src/validators/notification.validator.js'
import * as notificationService from '../src/services/notification.service.js'
import { runReminderCycle } from '../src/jobs/reminder.job.js'

test('Notification validators enforce strict schemas and reject unknown fields', () => {
  assert.equal(
    notificationQuerySchema.safeParse({
      page: '1',
      limit: '20',
      category: 'tasks',
      status: 'unread',
    }).success,
    true
  )
  assert.equal(
    notificationQuerySchema.safeParse({ userId: 'other' }).success,
    false
  )
  assert.equal(
    clearNotificationsSchema.safeParse({ scope: 'read' }).success,
    true
  )
  assert.equal(
    updatePreferencesSchema.safeParse({ taskReminders: false }).success,
    true
  )
  assert.equal(updatePreferencesSchema.safeParse({}).success, false)
  assert.equal(
    updatePreferencesSchema.safeParse({ securityAlerts: false }).success,
    false
  )
})

test('Notification model enforces indexes, immutable userId, and safe actionPaths', () => {
  assert.equal(Notification.schema.path('userId').options.immutable, true)
  assert.equal(NotificationPreference.schema.path('userId').options.immutable, true)

  const indexes = Notification.schema.indexes()
  assert.ok(
    indexes.some(
      ([fields, opts]) =>
        fields.userId === 1 && fields.uniqueEventKey === 1 && opts.unique === true
    )
  )

  assert.equal(notificationService.sanitizeActionPath('/tasks'), '/tasks')
  assert.equal(notificationService.sanitizeActionPath('https://evil.com'), null)
  assert.equal(notificationService.sanitizeActionPath('//evil.com'), null)
  assert.equal(
    notificationService.sanitizeActionPath('javascript:alert(1)'),
    null
  )
})

test('Cross-user notification access (User A -> User B) returns 404', async () => {
  const userA = new mongoose.Types.ObjectId().toString()
  const userB = new mongoose.Types.ObjectId().toString()
  const notifBId = new mongoose.Types.ObjectId().toString()

  const origUpdate = Notification.findOneAndUpdate
  const origDelete = Notification.findOneAndDelete

  Notification.findOneAndUpdate = (filter) => ({
    lean: async () =>
      String(filter._id) === notifBId && String(filter.userId) === userB
        ? {
            _id: notifBId,
            userId: userB,
            type: 'task_overdue',
            category: 'tasks',
            title: 'Overdue',
            message: 'Private',
            isRead: true,
          }
        : null,
  })
  Notification.findOneAndDelete = (filter) => ({
    lean: async () =>
      String(filter._id) === notifBId && String(filter.userId) === userB
        ? { _id: notifBId }
        : null,
  })

  try {
    await assert.rejects(
      () => notificationService.markAsRead(userA, notifBId),
      (err) => err.statusCode === 404
    )
    await assert.rejects(
      () => notificationService.markAsUnread(userA, notifBId),
      (err) => err.statusCode === 404
    )
    await assert.rejects(
      () => notificationService.deleteNotification(userA, notifBId),
      (err) => err.statusCode === 404
    )

    const okB = await notificationService.markAsRead(userB, notifBId)
    assert.equal(okB.isRead, true)
  } finally {
    Notification.findOneAndUpdate = origUpdate
    Notification.findOneAndDelete = origDelete
  }
})

test('Reminder scheduler processes 24h, 1h, and overdue tasks with deduplication', async () => {
  const now = new Date('2026-12-18T12:00:00.000Z')
  const userId = new mongoose.Types.ObjectId()

  const tasks = [
    {
      _id: new mongoose.Types.ObjectId(),
      userId,
      title: 'Overdue task',
      dueDate: new Date(now.getTime() - 10 * 60 * 1000),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      userId,
      title: '1h task',
      dueDate: new Date(now.getTime() + 30 * 60 * 1000),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      userId,
      title: '24h task',
      dueDate: new Date(now.getTime() + 12 * 60 * 60 * 1000),
    },
  ]

  const origTaskFind = Task.find
  const origEventFind = CalendarEvent.find
  const origTeamTaskFind = TeamTask.find
  const origPrefFindOne = NotificationPreference.findOne
  const origNotifCreate = Notification.create

  const seenKeys = new Set()
  const createdTypes = []

  Task.find = () => ({
    select: () => ({ limit: () => ({ lean: async () => tasks }) }),
  })
  CalendarEvent.find = () => ({
    select: () => ({ limit: () => ({ lean: async () => [] }) }),
  })
  TeamTask.find = () => ({
    select: () => ({ limit: () => ({ lean: async () => [] }) }),
  })
  NotificationPreference.findOne = () => ({
    lean: async () => ({
      userId,
      taskReminders: true,
      overdueReminders: true,
    }),
  })
  Notification.create = async (doc) => {
    if (doc.uniqueEventKey && seenKeys.has(doc.uniqueEventKey)) {
      const dupErr = new Error('Duplicate key')
      dupErr.code = 11000
      throw dupErr
    }
    if (doc.uniqueEventKey) seenKeys.add(doc.uniqueEventKey)
    createdTypes.push(doc.type)
    return { _id: new mongoose.Types.ObjectId(), ...doc, createdAt: now }
  }

  try {
    const first = await runReminderCycle(now)
    assert.equal(first.tasksChecked, 3)
    assert.equal(first.notificationsCreated, 3)
    assert.deepEqual(createdTypes, [
      'task_overdue',
      'task_deadline_1h',
      'task_deadline_24h',
    ])

    // Second run with same clock must create 0 duplicates
    const second = await runReminderCycle(now)
    assert.equal(second.notificationsCreated, 0)
  } finally {
    Task.find = origTaskFind
    CalendarEvent.find = origEventFind
    TeamTask.find = origTeamTaskFind
    NotificationPreference.findOne = origPrefFindOne
    Notification.create = origNotifCreate
  }
})
