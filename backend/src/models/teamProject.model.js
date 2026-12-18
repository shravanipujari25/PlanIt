import mongoose from 'mongoose'

export const TEAM_PROJECT_STATUSES = ['active', 'completed', 'archived']

const teamProjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [120, 'Project name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    color: {
      type: String,
      trim: true,
      maxlength: 30,
      default: '#2563EB',
    },
    icon: {
      type: String,
      trim: true,
      maxlength: 40,
      default: 'Folder',
    },
    deadline: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: TEAM_PROJECT_STATUSES,
      default: 'active',
    },
  },
  { timestamps: true }
)

teamProjectSchema.index({ ownerId: 1 })
teamProjectSchema.index({ status: 1 })

export const TeamProject = mongoose.model('TeamProject', teamProjectSchema)
