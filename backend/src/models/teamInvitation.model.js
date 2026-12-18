import mongoose from 'mongoose'

export const TEAM_INVITATION_STATUSES = [
  'pending',
  'accepted',
  'declined',
  'expired',
  'revoked',
]

const teamInvitationSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TeamProject',
      required: true,
    },
    invitedEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tokenHash: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: TEAM_INVITATION_STATUSES,
      default: 'pending',
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    acceptedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
)

teamInvitationSchema.index({ tokenHash: 1 }, { unique: true })
teamInvitationSchema.index({ projectId: 1, invitedEmail: 1 })
teamInvitationSchema.index({ expiresAt: 1 })
teamInvitationSchema.index(
  { projectId: 1, invitedEmail: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'pending' },
  }
)

export const TeamInvitation = mongoose.model(
  'TeamInvitation',
  teamInvitationSchema
)
