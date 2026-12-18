import mongoose from 'mongoose'
import {
  FOCUS_STATUSES,
  COFFEE_REWARD_TYPES,
} from '../constants/focus.constants.js'

const focusSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true,
    },
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      default: null,
    },
    sessionTitle: {
      type: String,
      trim: true,
      default: 'Quiet focus',
      maxlength: 150,
    },
    plannedDurationSeconds: {
      type: Number,
      required: true,
      min: 60,
      max: 7200,
    },
    accumulatedFocusSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    startedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    runningSince: {
      type: Date,
      default: null,
    },
    pausedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: FOCUS_STATUSES,
      default: 'running',
    },
    coffeeRewardType: {
      type: String,
      enum: COFFEE_REWARD_TYPES,
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

focusSessionSchema.index({ userId: 1, createdAt: -1 })
focusSessionSchema.index({ userId: 1, status: 1 })
focusSessionSchema.index({ userId: 1, completedAt: -1 })
// Enforce at most one active (running or paused) session per user at the DB level
focusSessionSchema.index(
  { userId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['running', 'paused'] } },
  }
)

export const FocusSession =
  mongoose.models.FocusSession ||
  mongoose.model('FocusSession', focusSessionSchema)
