import mongoose from 'mongoose'

export const TEAM_TASK_PRIORITIES = ['low', 'medium', 'high']
export const TEAM_TASK_STATUSES = ['todo', 'in_progress', 'completed']

const teamTaskSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TeamProject',
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [150, 'Task title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: '',
    },
    priority: {
      type: String,
      enum: TEAM_TASK_PRIORITIES,
      default: 'medium',
    },
    status: {
      type: String,
      enum: TEAM_TASK_STATUSES,
      default: 'todo',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
)

teamTaskSchema.index({ projectId: 1, status: 1 })
teamTaskSchema.index({ projectId: 1, assignedTo: 1 })
teamTaskSchema.index({ projectId: 1, dueDate: 1 })

export const TeamTask = mongoose.model('TeamTask', teamTaskSchema)
