import mongoose from 'mongoose'
import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_PRIORITIES,
  NOTIFICATION_TYPES,
} from '../constants/notification.constants.js'

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true,
    },
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      required: true,
    },
    category: {
      type: String,
      enum: NOTIFICATION_CATEGORIES,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    entityType: {
      type: String,
      trim: true,
      maxlength: 40,
      default: null,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TeamProject',
      default: null,
    },
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    actionPath: {
      type: String,
      trim: true,
      maxlength: 200,
      default: null,
    },
    priority: {
      type: String,
      enum: NOTIFICATION_PRIORITIES,
      default: 'normal',
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
      default: null,
    },
    uniqueEventKey: {
      type: String,
      trim: true,
      maxlength: 200,
    },
  },
  { timestamps: true }
)

notificationSchema.index({ userId: 1, createdAt: -1 })
notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 })
notificationSchema.index(
  { userId: 1, uniqueEventKey: 1 },
  {
    unique: true,
    partialFilterExpression: { uniqueEventKey: { $type: 'string' } },
  }
)

export const Notification = mongoose.model('Notification', notificationSchema)
