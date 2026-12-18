import mongoose from 'mongoose'

const notificationPreferenceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      immutable: true,
    },
    taskReminders: { type: Boolean, default: true },
    overdueReminders: { type: Boolean, default: true },
    calendarReminders: { type: Boolean, default: true },
    focusNotifications: { type: Boolean, default: true },
    coffeeNotifications: { type: Boolean, default: true },
    achievementNotifications: { type: Boolean, default: true },
    teamInvitations: { type: Boolean, default: true },
    teamTaskUpdates: { type: Boolean, default: true },
    teamActivityNotifications: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export const NotificationPreference = mongoose.model(
  'NotificationPreference',
  notificationPreferenceSchema
)
