import mongoose from 'mongoose'

const activitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['task_completed', 'focus_completed'],
      required: true,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    uniqueEventKey: {
      type: String,
      required: true,
    },
    occurredAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    localDate: {
      type: String,
      required: true, // YYYY-MM-DD
    },
    durationMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
)

activitySchema.index({ userId: 1, uniqueEventKey: 1 }, { unique: true })
activitySchema.index({ userId: 1, occurredAt: -1 })
activitySchema.index({ userId: 1, localDate: 1 })

export const Activity =
  mongoose.models.Activity || mongoose.model('Activity', activitySchema)
