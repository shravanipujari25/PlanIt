import crypto from 'node:crypto'
import { env } from '../config/env.js'
import { User } from '../models/user.model.js'
import { TeamProject } from '../models/teamProject.model.js'
import { TeamMember } from '../models/teamMember.model.js'
import { TeamInvitation } from '../models/teamInvitation.model.js'
import { ApiError } from '../utils/ApiError.js'
import { sendTeamInvitationEmail } from './email.service.js'
import { recordTeamActivity } from './teamProject.service.js'
import {
  emitTeamNotificationEvent,
  TEAM_NOTIFICATION_EVENTS,
} from './teamNotification.service.js'

const INVITATION_EXPIRY_HOURS = 48

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex')
}

function generateInvitationToken() {
  const rawToken = crypto.randomBytes(32).toString('hex')
  return { rawToken, tokenHash: hashToken(rawToken) }
}

function buildInviteUrl(rawToken) {
  const baseUrl = env.APP_URL.replace(/\/+$/, '')
  return `${baseUrl}/team/invite?token=${encodeURIComponent(rawToken)}`
}

export function serializeInvitation(doc) {
  const now = new Date()
  const isExpired =
    doc.status === 'pending' && new Date(doc.expiresAt) <= now
  return {
    id: String(doc._id),
    projectId: String(doc.projectId),
    invitedEmail: doc.invitedEmail,
    status: isExpired ? 'expired' : doc.status,
    expiresAt: doc.expiresAt ? new Date(doc.expiresAt).toISOString() : null,
    acceptedAt: doc.acceptedAt ? new Date(doc.acceptedAt).toISOString() : null,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
  }
}

export async function createInvitation(project, inviterUser, rawEmail) {
  const invitedEmail = String(rawEmail).trim().toLowerCase()
  const now = new Date()

  if (invitedEmail === String(inviterUser.email).trim().toLowerCase()) {
    throw new ApiError(400, 'You cannot invite yourself to your own project')
  }

  const existingUser = await User.findOne({ email: invitedEmail })
    .select('_id email')
    .lean()

  if (existingUser) {
    if (String(existingUser._id) === String(project.ownerId)) {
      throw new ApiError(400, 'This user is already the project owner')
    }
    const existingMember = await TeamMember.exists({
      projectId: project._id,
      userId: existingUser._id,
    })
    if (existingMember) {
      throw new ApiError(409, 'This user is already a member of the project')
    }
  }

  // Expire any stale pending invitations for this email before checking duplicates
  await TeamInvitation.updateMany(
    {
      projectId: project._id,
      invitedEmail,
      status: 'pending',
      expiresAt: { $lte: now },
    },
    { $set: { status: 'expired' } }
  )

  const existingPending = await TeamInvitation.findOne({
    projectId: project._id,
    invitedEmail,
    status: 'pending',
    expiresAt: { $gt: now },
  }).lean()

  if (existingPending) {
    throw new ApiError(
      409,
      'A pending invitation already exists for this email address'
    )
  }

  const { rawToken, tokenHash } = generateInvitationToken()
  const expiresAt = new Date(
    now.getTime() + INVITATION_EXPIRY_HOURS * 60 * 60 * 1000
  )

  const invitation = await TeamInvitation.create({
    projectId: project._id,
    invitedEmail,
    invitedBy: inviterUser.id,
    tokenHash,
    status: 'pending',
    expiresAt,
  })

  const inviteUrl = buildInviteUrl(rawToken)
  const emailResult = await sendTeamInvitationEmail({
    to: invitedEmail,
    inviterName: inviterUser.fullName,
    projectName: project.name,
    inviteUrl,
  })

  await recordTeamActivity({
    projectId: project._id,
    actorId: inviterUser.id,
    action: 'member_invited',
    entityId: invitation._id,
    metadata: { emailDelivered: emailResult.delivered },
  })

  if (existingUser) {
    await emitTeamNotificationEvent(
      TEAM_NOTIFICATION_EVENTS.INVITATION_RECEIVED,
      {
        projectId: project._id,
        targetUserId: existingUser._id,
      }
    )
  }

  return {
    invitation: serializeInvitation(invitation),
    emailDelivered: emailResult.delivered,
    deliveryReason: emailResult.reason || null,
  }
}

export async function listProjectInvitations(projectId) {
  const now = new Date()
  await TeamInvitation.updateMany(
    {
      projectId,
      status: 'pending',
      expiresAt: { $lte: now },
    },
    { $set: { status: 'expired' } }
  )

  const docs = await TeamInvitation.find({ projectId })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean()

  return docs.map(serializeInvitation)
}

export async function resendInvitation(project, inviterUser, invitationId) {
  const existing = await TeamInvitation.findOne({
    _id: invitationId,
    projectId: project._id,
  }).lean()

  if (!existing) {
    throw new ApiError(404, 'Invitation not found')
  }
  if (existing.status === 'accepted') {
    throw new ApiError(400, 'Cannot resend an already accepted invitation')
  }
  if (existing.status === 'revoked') {
    throw new ApiError(400, 'Cannot resend a revoked invitation')
  }

  const now = new Date()
  const { rawToken, tokenHash } = generateInvitationToken()
  const expiresAt = new Date(
    now.getTime() + INVITATION_EXPIRY_HOURS * 60 * 60 * 1000
  )

  const updated = await TeamInvitation.findOneAndUpdate(
    {
      _id: invitationId,
      projectId: project._id,
      status: { $in: ['pending', 'expired', 'declined'] },
    },
    {
      $set: {
        tokenHash,
        status: 'pending',
        expiresAt,
      },
    },
    { new: true }
  ).lean()

  if (!updated) {
    throw new ApiError(400, 'Invitation could not be resent')
  }

  const inviteUrl = buildInviteUrl(rawToken)
  const emailResult = await sendTeamInvitationEmail({
    to: updated.invitedEmail,
    inviterName: inviterUser.fullName,
    projectName: project.name,
    inviteUrl,
  })

  return {
    invitation: serializeInvitation(updated),
    emailDelivered: emailResult.delivered,
    deliveryReason: emailResult.reason || null,
  }
}

export async function revokeInvitation(projectId, invitationId) {
  const updated = await TeamInvitation.findOneAndUpdate(
    {
      _id: invitationId,
      projectId,
      status: 'pending',
    },
    { $set: { status: 'revoked' } },
    { new: true }
  ).lean()

  if (!updated) {
    throw new ApiError(404, 'Pending invitation not found')
  }

  return serializeInvitation(updated)
}

export async function validateInvitationToken(rawToken) {
  const tokenHash = hashToken(rawToken)
  const doc = await TeamInvitation.findOne({ tokenHash })
    .populate('projectId', 'name description color icon')
    .populate('invitedBy', 'fullName avatarId')
    .lean()

  if (!doc || !doc.projectId) {
    throw new ApiError(404, 'Invitation link is invalid')
  }

  const now = new Date()
  let currentStatus = doc.status
  if (currentStatus === 'pending' && new Date(doc.expiresAt) <= now) {
    await TeamInvitation.updateOne(
      { _id: doc._id, status: 'pending' },
      { $set: { status: 'expired' } }
    )
    currentStatus = 'expired'
  }

  return {
    valid: currentStatus === 'pending',
    status: currentStatus,
    invitedEmail: doc.invitedEmail,
    expiresAt: doc.expiresAt ? new Date(doc.expiresAt).toISOString() : null,
    project: {
      id: String(doc.projectId._id),
      name: doc.projectId.name,
      description: doc.projectId.description || '',
      color: doc.projectId.color || '#2563EB',
      icon: doc.projectId.icon || 'Folder',
    },
    inviter: doc.invitedBy
      ? {
          fullName: doc.invitedBy.fullName,
          avatarId: doc.invitedBy.avatarId || 'owl',
        }
      : { fullName: 'A PlanIt user', avatarId: 'owl' },
  }
}

export async function acceptInvitation(rawToken, currentUser) {
  const tokenHash = hashToken(rawToken)
  const now = new Date()

  const existing = await TeamInvitation.findOne({ tokenHash }).lean()
  if (!existing) {
    throw new ApiError(404, 'Invitation link is invalid')
  }

  const userEmail = String(currentUser.email || '').trim().toLowerCase()
  if (userEmail !== existing.invitedEmail) {
    throw new ApiError(
      403,
      `This invitation was sent to ${existing.invitedEmail}. Please sign in with that email address.`
    )
  }

  if (existing.status === 'accepted') {
    throw new ApiError(400, 'This invitation has already been accepted')
  }
  if (existing.status === 'revoked') {
    throw new ApiError(400, 'This invitation has been revoked by the project owner')
  }
  if (existing.status === 'declined') {
    throw new ApiError(400, 'This invitation was already declined')
  }
  if (existing.status === 'expired' || new Date(existing.expiresAt) <= now) {
    if (existing.status === 'pending') {
      await TeamInvitation.updateOne(
        { _id: existing._id, status: 'pending' },
        { $set: { status: 'expired' } }
      )
    }
    throw new ApiError(410, 'This invitation has expired')
  }

  const project = await TeamProject.findById(existing.projectId).lean()
  if (!project) {
    throw new ApiError(404, 'The invited project no longer exists')
  }

  // Atomically consume pending non-expired invitation
  const consumed = await TeamInvitation.findOneAndUpdate(
    {
      _id: existing._id,
      tokenHash,
      status: 'pending',
      expiresAt: { $gt: now },
    },
    { $set: { status: 'accepted', acceptedAt: now } },
    { new: true }
  ).lean()

  if (!consumed) {
    throw new ApiError(409, 'Invitation could not be accepted or was already used')
  }

  // Create membership idempotently (unique compound index prevents duplicates)
  await TeamMember.findOneAndUpdate(
    { projectId: project._id, userId: currentUser.id },
    {
      $setOnInsert: {
        projectId: project._id,
        userId: currentUser.id,
        role: 'member',
        joinedAt: now,
      },
    },
    { upsert: true, new: true }
  )

  await recordTeamActivity({
    projectId: project._id,
    actorId: currentUser.id,
    action: 'member_joined',
    entityId: currentUser.id,
    metadata: { fullName: currentUser.fullName },
  })

  await Promise.all([
    emitTeamNotificationEvent(TEAM_NOTIFICATION_EVENTS.INVITATION_ACCEPTED, {
      projectId: project._id,
      targetUserId: project.ownerId,
    }),
    emitTeamNotificationEvent(TEAM_NOTIFICATION_EVENTS.MEMBER_JOINED, {
      projectId: project._id,
      targetUserId: project.ownerId,
    }),
  ])

  return {
    projectId: String(project._id),
    projectName: project.name,
  }
}

export async function declineInvitation(rawToken, currentUser) {
  const tokenHash = hashToken(rawToken)
  const now = new Date()

  const existing = await TeamInvitation.findOne({ tokenHash }).lean()
  if (!existing) {
    throw new ApiError(404, 'Invitation link is invalid')
  }

  const userEmail = String(currentUser.email || '').trim().toLowerCase()
  if (userEmail !== existing.invitedEmail) {
    throw new ApiError(
      403,
      `This invitation was sent to ${existing.invitedEmail}.`
    )
  }

  if (existing.status !== 'pending' || new Date(existing.expiresAt) <= now) {
    throw new ApiError(400, 'This invitation is no longer pending')
  }

  await TeamInvitation.findOneAndUpdate(
    { _id: existing._id, status: 'pending', expiresAt: { $gt: now } },
    { $set: { status: 'declined' } }
  )
}
