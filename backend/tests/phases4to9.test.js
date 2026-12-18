import test from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'

import {
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema,
} from '../src/validators/task.validator.js'
import {
  diaryDateSchema,
  upsertDiarySchema,
} from '../src/validators/journal.validator.js'
import { startFocusSchema } from '../src/validators/focus.validator.js'
import {
  computeServerElapsedSeconds,
  serializeFocusSession,
} from '../src/services/focus.service.js'
import { getCoffeeRewardForDuration } from '../src/constants/focus.constants.js'
import {
  normalizeTimeZone,
  toLocalDateString,
  getLocalDayBoundsUtc,
} from '../src/utils/date.util.js'
import { Task } from '../src/models/task.model.js'
import { CalendarEvent } from '../src/models/calendarEvent.model.js'
import { DiaryEntry } from '../src/models/diaryEntry.model.js'
import { FocusSession } from '../src/models/focusSession.model.js'
import { UserAchievement } from '../src/models/userAchievement.model.js'
import { Activity } from '../src/models/activity.model.js'
import * as taskService from '../src/services/task.service.js'
import { changePasswordLimiter } from '../src/middlewares/rateLimiter.middleware.js'

test('Task validator enforces strict fields and rejects mass assignment', () => {
  const valid = createTaskSchema.safeParse({
    title: 'Write PlanIt tests',
    priority: 'high',
    workspace: 'Work',
  })
  assert.equal(valid.success, true)

  const injectedUser = createTaskSchema.safeParse({
    title: 'Hack task',
    userId: new mongoose.Types.ObjectId().toString(),
  })
  assert.equal(injectedUser.success, false)

  const injectedStatus = updateTaskSchema.safeParse({
    status: 'completed',
  })
  assert.equal(injectedStatus.success, false)

  const emptyUpdate = updateTaskSchema.safeParse({})
  assert.equal(emptyUpdate.success, false)

  const validQuery = taskQuerySchema.safeParse({
    status: 'today',
    priority: 'medium',
    page: '1',
    limit: '20',
  })
  assert.equal(validQuery.success, true)
})

test('Diary validator enforces YYYY-MM-DD, mood enum, and max 5 stickers', () => {
  assert.equal(diaryDateSchema.safeParse('2026-12-18').success, true)
  assert.equal(diaryDateSchema.safeParse('18-12-2026').success, false)

  const valid = upsertDiarySchema.safeParse({
    content: 'Great focus day',
    mood: 'amazing',
    stickers: ['star', 'coffee'],
  })
  assert.equal(valid.success, true)

  const tooManyStickers = upsertDiarySchema.safeParse({
    stickers: ['1', '2', '3', '4', '5', '6'],
  })
  assert.equal(tooManyStickers.success, false)

  const invalidMood = upsertDiarySchema.safeParse({
    mood: 'ecstatic',
  })
  assert.equal(invalidMood.success, false)
})

test('Focus validator accepts only 15/25/50 min presets and rejects tampering', () => {
  assert.equal(
    startFocusSchema.safeParse({ plannedDurationSeconds: 900 }).success,
    true
  )
  assert.equal(
    startFocusSchema.safeParse({ plannedDurationSeconds: 1500 }).success,
    true
  )
  assert.equal(
    startFocusSchema.safeParse({ plannedDurationSeconds: 3000 }).success,
    true
  )
  assert.equal(
    startFocusSchema.safeParse({ plannedDurationSeconds: 10 }).success,
    false
  )
  assert.equal(
    startFocusSchema.safeParse({
      plannedDurationSeconds: 1500,
      userId: 'abc',
    }).success,
    false
  )
})

test('Focus elapsed calculation & coffee rewards are server-authoritative', () => {
  assert.equal(getCoffeeRewardForDuration(900), 'espresso')
  assert.equal(getCoffeeRewardForDuration(1500), 'cappuccino')
  assert.equal(getCoffeeRewardForDuration(3000), 'latte')

  const now = new Date('2026-12-18T10:10:00.000Z')
  const runningDoc = {
    _id: new mongoose.Types.ObjectId(),
    plannedDurationSeconds: 1500,
    accumulatedFocusSeconds: 120,
    status: 'running',
    runningSince: new Date('2026-12-18T10:05:00.000Z'), // +300s
    startedAt: new Date('2026-12-18T10:00:00.000Z'),
    coffeeRewardType: 'cappuccino',
  }
  assert.equal(computeServerElapsedSeconds(runningDoc, now), 420)

  const serialized = serializeFocusSession(runningDoc, now)
  assert.equal(serialized.elapsedSeconds, 420)
  assert.equal(serialized.remainingSeconds, 1080)
})

test('Date utility handles timezone normalization and local bounds', () => {
  assert.equal(normalizeTimeZone('Asia/Kolkata'), 'Asia/Kolkata')
  assert.equal(normalizeTimeZone('Invalid/Zone_XYZ'), 'UTC')

  const dateStr = toLocalDateString(new Date('2026-12-18T12:00:00.000Z'), 'UTC')
  assert.equal(dateStr, '2026-12-18')

  const bounds = getLocalDayBoundsUtc('2026-12-18', 'UTC')
  assert.equal(bounds.start.toISOString(), '2026-12-18T00:00:00.000Z')
  assert.equal(bounds.end.toISOString(), '2026-12-18T23:59:59.999Z')
})

test('All personal schemas enforce required, immutable userId ownership', () => {
  for (const Model of [
    Task,
    CalendarEvent,
    DiaryEntry,
    FocusSession,
    UserAchievement,
    Activity,
  ]) {
    const userIdPath = Model.schema.path('userId')
    assert.ok(userIdPath, `${Model.modelName} must define userId`)
    assert.equal(
      userIdPath.options.required,
      true,
      `${Model.modelName}.userId must be required`
    )
    assert.equal(
      userIdPath.options.immutable,
      true,
      `${Model.modelName}.userId must be immutable`
    )
  }
})

test('Cross-user task access (User B -> User A task) is blocked with 404', async () => {
  const userAId = new mongoose.Types.ObjectId().toString()
  const userBId = new mongoose.Types.ObjectId().toString()
  const taskAId = new mongoose.Types.ObjectId().toString()

  const originalFindOne = Task.findOne
  Task.findOne = (filter) => ({
    lean: async () => {
      if (
        String(filter._id) === taskAId &&
        String(filter.userId) === userAId
      ) {
        return {
          _id: taskAId,
          userId: userAId,
          title: 'Private Task A',
          status: 'pending',
          priority: 'medium',
          workspace: 'Personal',
        }
      }
      return null
    },
  })

  try {
    const owned = await taskService.getTaskById(userAId, taskAId)
    assert.equal(owned.title, 'Private Task A')

    await assert.rejects(
      () => taskService.getTaskById(userBId, taskAId),
      (err) => err.statusCode === 404
    )
  } finally {
    Task.findOne = originalFindOne
  }
})

test('changePasswordLimiter loads cleanly with IPv6-safe keyGenerator', () => {
  assert.equal(typeof changePasswordLimiter, 'function')
})
