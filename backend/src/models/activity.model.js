import mongoose from 'mongoose'

export const ACTIVITY_TYPES = ['task_completed', 'focus_completed']

const activitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true,
    },
    type: {
      type: String,
      enum: ACTIVITY_TYPES,
      required: true,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    uniqueEventKey: {
      type: String,
      required: true,
      trim: true,
    },
    occurredAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    localDate: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    durationMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
)

activitySchema.index({ userId: 1, uniqueEventKey: 1 }, { unique: true })
activitySchema.index({ userId: 1, localDate: 1 })
activitySchema.index({ userId: 1, occurredAt: -1 })

export const Activity =
  mongoose.models.Activity || mongoose.model('Activity', activitySchema)
