import mongoose from 'mongoose'

export const TEAM_ACTIVITY_ACTIONS = [
  'project_created',
  'project_updated',
  'ownership_transferred',
  'member_invited',
  'member_joined',
  'member_left',
  'member_removed',
  'task_created',
  'task_updated',
  'task_assigned',
  'task_status_changed',
  'task_completed',
  'task_deleted',
]

const teamActivitySchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TeamProject',
      required: true,
    },
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      enum: TEAM_ACTIVITY_ACTIONS,
      required: true,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { versionKey: false }
)

teamActivitySchema.index({ projectId: 1, createdAt: -1 })

export const TeamActivity = mongoose.model('TeamActivity', teamActivitySchema)
