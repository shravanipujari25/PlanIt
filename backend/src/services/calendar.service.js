import { Task } from '../models/task.model.js'
import { CalendarEvent } from '../models/calendarEvent.model.js'
import { serializeTask } from './task.service.js'
import { ApiError } from '../utils/ApiError.js'
import { logger } from '../config/logger.js'

function serializeEvent(doc) {
  return {
    id: String(doc._id),
    title: doc.title,
    description: doc.description || '',
    startAt: new Date(doc.startAt).toISOString(),
    endAt: new Date(doc.endAt).toISOString(),
    allDay: Boolean(doc.allDay),
    localDate: doc.localDate || null,
    category: doc.category || 'Personal',
    color: doc.color || '#2563EB',
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
  }
}

export async function getCalendarRange(userId, { start, end }) {
  const startDate = new Date(start)
  const endDate = new Date(end)

  const [tasks, events] = await Promise.all([
    Task.find({
      userId,
      archived: false,
      dueDate: { $ne: null, $gte: startDate, $lte: endDate },
    })
      .sort({ dueDate: 1, _id: -1 })
      .lean(),
    CalendarEvent.find({
      userId,
      startAt: { $lte: endDate },
      endAt: { $gte: startDate },
    })
      .sort({ startAt: 1, _id: -1 })
      .lean(),
  ])

  return {
    tasks: tasks.map(serializeTask),
    events: events.map(serializeEvent),
  }
}

export async function createCalendarEvent(userId, data) {
  const created = await CalendarEvent.create({
    userId,
    title: data.title,
    description: data.description || '',
    startAt: new Date(data.startAt),
    endAt: new Date(data.endAt),
    allDay: Boolean(data.allDay),
    localDate: data.allDay ? data.localDate || data.startAt.slice(0, 10) : null,
    category: data.category || 'Personal',
    color: data.color || '#2563EB',
  })

  logger.info(
    { userId: String(userId), eventId: String(created._id) },
    'Calendar event created'
  )
  return serializeEvent(created)
}

export async function updateCalendarEvent(userId, eventId, updates) {
  const existing = await CalendarEvent.findOne({ _id: eventId, userId })
  if (!existing) {
    throw new ApiError(404, 'Calendar event not found')
  }

  const nextStart = updates.startAt
    ? new Date(updates.startAt)
    : existing.startAt
  const nextEnd = updates.endAt ? new Date(updates.endAt) : existing.endAt

  if (nextEnd.getTime() < nextStart.getTime()) {
    throw new ApiError(400, 'endAt cannot precede startAt')
  }

  const setFields = {}
  if (updates.title !== undefined) setFields.title = updates.title
  if (updates.description !== undefined) setFields.description = updates.description
  if (updates.startAt !== undefined) setFields.startAt = nextStart
  if (updates.endAt !== undefined) setFields.endAt = nextEnd
  if (updates.allDay !== undefined) setFields.allDay = updates.allDay
  if (updates.localDate !== undefined) setFields.localDate = updates.localDate
  if (updates.category !== undefined) setFields.category = updates.category
  if (updates.color !== undefined) setFields.color = updates.color

  const updated = await CalendarEvent.findOneAndUpdate(
    { _id: eventId, userId },
    { $set: setFields },
    { new: true, runValidators: true }
  ).lean()

  logger.info(
    { userId: String(userId), eventId: String(eventId) },
    'Calendar event updated'
  )
  return serializeEvent(updated)
}

export async function deleteCalendarEvent(userId, eventId) {
  const deleted = await CalendarEvent.findOneAndDelete({
    _id: eventId,
    userId,
  }).lean()

  if (!deleted) {
    throw new ApiError(404, 'Calendar event not found')
  }

  logger.info(
    { userId: String(userId), eventId: String(eventId) },
    'Calendar event deleted'
  )
}
