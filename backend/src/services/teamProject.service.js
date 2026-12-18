import mongoose from 'mongoose'
import { TeamProject } from '../models/teamProject.model.js'
import { TeamMember } from '../models/teamMember.model.js'
import { TeamInvitation } from '../models/teamInvitation.model.js'
import { TeamTask } from '../models/teamTask.model.js'
import { TeamActivity } from '../models/teamActivity.model.js'
import { Notification } from '../models/notification.model.js'
import { ApiError } from '../utils/ApiError.js'
import {
  emitTeamNotificationEvent,
  TEAM_NOTIFICATION_EVENTS,
} from './teamNotification.service.js'

function parseDeadline(val) {
  if (val === undefined) return undefined
  if (val === null || val === '') return null
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return new Date(`${val}T23:59:59.000Z`)
  }
  const d = new Date(val)
  return Number.isNaN(d.getTime()) ? null : d
}

export function serializeProject(doc, role = 'member') {
  return {
    id: String(doc._id),
    name: doc.name,
    description: doc.description || '',
    ownerId: String(doc.ownerId),
    color: doc.color || '#2563EB',
    icon: doc.icon || 'Folder',
    deadline: doc.deadline ? new Date(doc.deadline).toISOString() : null,
    status: doc.status || 'active',
    myRole: role,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  }
}

export async function recordTeamActivity({
  projectId,
  actorId,
  action,
  entityId = null,
  metadata = {},
}) {
  try {
    await TeamActivity.create({
      projectId,
      actorId,
      action,
      entityId,
      metadata,
    })
  } catch {
    // Activity logging should not break primary team operations
  }
}

export async function createProject(ownerId, input) {
  const deadline = parseDeadline(input.deadline) ?? null
  let projectDoc = null

  const session = await mongoose.startSession()
  try {
    await session.withTransaction(async () => {
      const [created] = await TeamProject.create(
        [
          {
            name: input.name,
            description: input.description || '',
            ownerId,
            color: input.color || '#2563EB',
            icon: input.icon || 'Folder',
            deadline,
            status: 'active',
          },
        ],
        { session }
      )
      await TeamMember.create(
        [
          {
            projectId: created._id,
            userId: ownerId,
            role: 'owner',
            joinedAt: new Date(),
          },
        ],
        { session }
      )
      projectDoc = created
    })
  } catch (err) {
    // Fallback if MongoDB deployment does not support multi-document transactions
    if (/Transaction numbers are only allowed|replica set/i.test(err.message)) {
      projectDoc = await TeamProject.create({
        name: input.name,
        description: input.description || '',
        ownerId,
        color: input.color || '#2563EB',
        icon: input.icon || 'Folder',
        deadline,
        status: 'active',
      })
      try {
        await TeamMember.create({
          projectId: projectDoc._id,
          userId: ownerId,
          role: 'owner',
          joinedAt: new Date(),
        })
      } catch (memberErr) {
        await TeamProject.deleteOne({ _id: projectDoc._id }).catch(() => {})
        throw memberErr
      }
    } else {
      throw err
    }
  } finally {
    await session.endSession()
  }

  await recordTeamActivity({
    projectId: projectDoc._id,
    actorId: ownerId,
    action: 'project_created',
    entityId: projectDoc._id,
    metadata: { name: projectDoc.name },
  })

  return serializeProject(projectDoc, 'owner')
}

export async function listProjectsForUser(userId) {
  const memberships = await TeamMember.find({ userId }).lean()
  if (memberships.length === 0) return []

  const projectIds = memberships.map((m) => m.projectId)
  const roleByProjectId = new Map(
    memberships.map((m) => [String(m.projectId), m.role])
  )

  const [projects, allMembers, taskStats, pendingInvites] = await Promise.all([
    TeamProject.find({ _id: { $in: projectIds } })
      .sort({ updatedAt: -1 })
      .lean(),
    TeamMember.find({ projectId: { $in: projectIds } })
      .populate('userId', 'fullName avatarId')
      .lean(),
    TeamTask.aggregate([
      { $match: { projectId: { $in: projectIds } } },
      {
        $group: {
          _id: '$projectId',
          totalTasks: { $sum: 1 },
          completedTasks: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
        },
      },
    ]),
    TeamInvitation.aggregate([
      {
        $match: {
          projectId: { $in: projectIds },
          status: 'pending',
          expiresAt: { $gt: new Date() },
        },
      },
      { $group: { _id: '$projectId', count: { $sum: 1 } } },
    ]),
  ])

  const membersMap = new Map()
  for (const m of allMembers) {
    const pid = String(m.projectId)
    if (!membersMap.has(pid)) membersMap.set(pid, [])
    if (m.userId) {
      membersMap.get(pid).push({
        id: String(m.userId._id),
        fullName: m.userId.fullName,
        avatarId: m.userId.avatarId || 'owl',
        role: m.role,
      })
    }
  }

  const statsMap = new Map(
    taskStats.map((s) => [
      String(s._id),
      { totalTasks: s.totalTasks, completedTasks: s.completedTasks },
    ])
  )
  const invitesMap = new Map(
    pendingInvites.map((i) => [String(i._id), i.count])
  )

  return projects.map((p) => {
    const pid = String(p._id)
    const role = roleByProjectId.get(pid) || 'member'
    const counts = statsMap.get(pid) || { totalTasks: 0, completedTasks: 0 }
    const progressPercentage =
      counts.totalTasks > 0
        ? Math.round((counts.completedTasks / counts.totalTasks) * 100)
        : 0

    return {
      ...serializeProject(p, role),
      members: membersMap.get(pid) || [],
      totalTasks: counts.totalTasks,
      completedTasks: counts.completedTasks,
      progressPercentage,
      pendingInvitationsCount: role === 'owner' ? invitesMap.get(pid) || 0 : 0,
    }
  })
}

export async function getProjectMembers(projectId) {
  const members = await TeamMember.find({ projectId })
    .populate('userId', 'fullName avatarId')
    .sort({ role: 1, joinedAt: 1 })
    .lean()

  return members
    .filter((m) => m.userId)
    .map((m) => ({
      memberId: String(m._id),
      userId: String(m.userId._id),
      fullName: m.userId.fullName,
      avatarId: m.userId.avatarId || 'owl',
      role: m.role,
      joinedAt: m.joinedAt ? new Date(m.joinedAt).toISOString() : null,
    }))
}

export async function getProjectById(project, membership) {
  const [members, taskCounts] = await Promise.all([
    getProjectMembers(project._id),
    TeamTask.aggregate([
      { $match: { projectId: project._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),
  ])

  const counts = { todo: 0, in_progress: 0, completed: 0 }
  for (const c of taskCounts) {
    counts[c._id] = c.count
  }
  const totalTasks = counts.todo + counts.in_progress + counts.completed
  const progressPercentage =
    totalTasks > 0 ? Math.round((counts.completed / totalTasks) * 100) : 0

  return {
    ...serializeProject(project, membership.role),
    members,
    stats: {
      totalTasks,
      todoTasks: counts.todo,
      inProgressTasks: counts.in_progress,
      completedTasks: counts.completed,
      progressPercentage,
    },
  }
}

export async function updateProject(projectId, actorId, updates) {
  const setFields = {}
  if (updates.name !== undefined) setFields.name = updates.name
  if (updates.description !== undefined) setFields.description = updates.description
  if (updates.color !== undefined) setFields.color = updates.color
  if (updates.icon !== undefined) setFields.icon = updates.icon
  if (updates.status !== undefined) setFields.status = updates.status
  if (updates.deadline !== undefined) {
    setFields.deadline = parseDeadline(updates.deadline)
  }

  const updated = await TeamProject.findByIdAndUpdate(
    projectId,
    { $set: setFields },
    { new: true, runValidators: true }
  ).lean()

  if (!updated) throw new ApiError(404, 'Team project not found')

  await recordTeamActivity({
    projectId,
    actorId,
    action: 'project_updated',
    entityId: projectId,
    metadata: { updatedFields: Object.keys(setFields) },
  })

  return serializeProject(updated, 'owner')
}

export async function deleteProject(projectId) {
  const deleted = await TeamProject.findByIdAndDelete(projectId).lean()
  if (!deleted) throw new ApiError(404, 'Team project not found')

  await Promise.all([
    TeamMember.deleteMany({ projectId }),
    TeamInvitation.deleteMany({ projectId }),
    TeamTask.deleteMany({ projectId }),
    TeamActivity.deleteMany({ projectId }),
    Notification.deleteMany({ projectId }),
  ])
}

export async function removeMember(projectId, actorId, memberUserId) {
  const targetMember = await TeamMember.findOne({
    projectId,
    userId: memberUserId,
  }).lean()

  if (!targetMember) {
    throw new ApiError(404, 'Project member not found')
  }
  if (targetMember.role === 'owner') {
    throw new ApiError(
      400,
      'Cannot remove the project owner. Transfer ownership first.'
    )
  }

  await TeamMember.deleteOne({ _id: targetMember._id })

  // Safely unassign outstanding tasks while preserving historical authorship
  await TeamTask.updateMany(
    {
      projectId,
      assignedTo: memberUserId,
      status: { $ne: 'completed' },
    },
    { $set: { assignedTo: null } }
  )

  await recordTeamActivity({
    projectId,
    actorId,
    action: 'member_removed',
    entityId: memberUserId,
    metadata: { removedUserId: String(memberUserId) },
  })

  await emitTeamNotificationEvent(TEAM_NOTIFICATION_EVENTS.MEMBER_REMOVED, {
    projectId,
    targetUserId: memberUserId,
  })
}

export async function leaveProject(projectId, userId, membership) {
  if (membership.role === 'owner') {
    throw new ApiError(
      400,
      'Project owners must transfer ownership or delete the project before leaving'
    )
  }

  await TeamMember.deleteOne({ projectId, userId })

  await TeamTask.updateMany(
    {
      projectId,
      assignedTo: userId,
      status: { $ne: 'completed' },
    },
    { $set: { assignedTo: null } }
  )

  await recordTeamActivity({
    projectId,
    actorId: userId,
    action: 'member_left',
    entityId: userId,
  })
}

export async function transferOwnership(projectId, currentOwnerId, newOwnerId) {
  if (String(currentOwnerId) === String(newOwnerId)) {
    throw new ApiError(400, 'You are already the owner of this project')
  }

  const targetMembership = await TeamMember.findOne({
    projectId,
    userId: newOwnerId,
  }).lean()

  if (!targetMembership) {
    throw new ApiError(400, 'Target user must be an active member of this project')
  }

  await Promise.all([
    TeamProject.updateOne(
      { _id: projectId, ownerId: currentOwnerId },
      { $set: { ownerId: newOwnerId } }
    ),
    TeamMember.updateOne(
      { projectId, userId: newOwnerId },
      { $set: { role: 'owner' } }
    ),
    TeamMember.updateOne(
      { projectId, userId: currentOwnerId },
      { $set: { role: 'member' } }
    ),
  ])

  await recordTeamActivity({
    projectId,
    actorId: currentOwnerId,
    action: 'ownership_transferred',
    entityId: newOwnerId,
    metadata: { newOwnerId: String(newOwnerId) },
  })

  const updated = await TeamProject.findById(projectId).lean()
  return serializeProject(updated, 'member')
}
