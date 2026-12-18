import mongoose from 'mongoose'

const calendarEventSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      minlength: [1, 'Event title cannot be empty'],
      maxlength: [150, 'Event title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    startAt: {
      type: Date,
      required: true,
    },
    endAt: {
      type: Date,
      required: true,
    },
    allDay: {
      type: Boolean,
      default: false,
    },
    localDate: {
      type: String,
      default: null, // YYYY-MM-DD preserved for all-day events
    },
    category: {
      type: String,
      enum: ['Personal', 'Work', 'Study', 'Fitness', 'Other'],
      default: 'Personal',
    },
    color: {
      type: String,
      enum: ['#2563EB', '#FDE047', '#10B981', '#F43F5E', '#8B5CF6'],
      default: '#2563EB',
    },
  },
  {
    timestamps: true,
  }
)

calendarEventSchema.index({ userId: 1, startAt: 1 })
calendarEventSchema.index({ userId: 1, endAt: 1 })

export const CalendarEvent =
  mongoose.models.CalendarEvent ||
  mongoose.model('CalendarEvent', calendarEventSchema)
