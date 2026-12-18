import { DiaryEntry } from '../models/diaryEntry.model.js'
import { ApiError } from '../utils/ApiError.js'
import { logger } from '../config/logger.js'

function serializeDiary(doc) {
  if (!doc) return null
  return {
    id: String(doc._id),
    entryDate: doc.entryDate,
    title: doc.title || '',
    content: doc.content || '',
    mood: doc.mood || null,
    stickers: Array.isArray(doc.stickers) ? doc.stickers : [],
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  }
}

export async function getDiaryEntry(userId, { date, month }) {
  if (date) {
    const doc = await DiaryEntry.findOne({ userId, entryDate: date }).lean()
    return { entry: serializeDiary(doc) }
  }

  if (month) {
    const docs = await DiaryEntry.find({
      userId,
      entryDate: { $regex: `^${month}-` },
    })
      .select('entryDate mood stickers updatedAt')
      .lean()

    return {
      entries: docs.map((d) => ({
        entryDate: d.entryDate,
        mood: d.mood || null,
        stickers: Array.isArray(d.stickers) ? d.stickers : [],
      })),
    }
  }

  return { entry: null }
}

export async function upsertDiaryEntry(userId, entryDate, data) {
  const setFields = {}
  if (data.title !== undefined) setFields.title = data.title
  if (data.content !== undefined) setFields.content = data.content
  if (data.mood !== undefined) setFields.mood = data.mood
  if (data.stickers !== undefined) setFields.stickers = data.stickers

  const updated = await DiaryEntry.findOneAndUpdate(
    { userId, entryDate },
    {
      $set: setFields,
      $setOnInsert: { userId, entryDate },
    },
    { new: true, upsert: true, runValidators: true }
  ).lean()

  // Never log diary content
  logger.info({ userId: String(userId), entryDate }, 'Diary entry saved')
  return serializeDiary(updated)
}

export async function deleteDiaryEntry(userId, entryDate) {
  const deleted = await DiaryEntry.findOneAndDelete({
    userId,
    entryDate,
  }).lean()
  if (!deleted) {
    throw new ApiError(404, 'Diary entry not found')
  }
  logger.info({ userId: String(userId), entryDate }, 'Diary entry deleted')
}
