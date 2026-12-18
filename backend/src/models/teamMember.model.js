import mongoose from 'mongoose'

export const TEAM_MEMBER_ROLES = ['owner', 'member']

const teamMemberSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TeamProject',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: TEAM_MEMBER_ROLES,
      required: true,
      default: 'member',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
)

teamMemberSchema.index({ projectId: 1, userId: 1 }, { unique: true })
teamMemberSchema.index({ userId: 1 })

export const TeamMember = mongoose.model('TeamMember', teamMemberSchema)
