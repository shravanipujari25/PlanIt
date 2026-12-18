import { TeamTask } from '../models/teamTask.model.js'
import { TeamMember } from '../models/teamMember.model.js'
import { TeamActivity } from '../models/teamActivity.model.js'
import { ApiError } from '../utils/ApiError.js'
import { recordTeamActivity } from './teamProject.service.js'
import {
  emitTeamNotificationEvent,
  TEAM_NOTIFICATION_EVENTS,
} from './teamNotification.service.js'

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function parseDueDate(val) {
  if (val === undefined) return undefined
  if (val === null || val === '') return null
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return new Date(`${val}T23:59:59.000Z`)
  }
  const d = new Date(val)
  return Number.isNaN(d.getTime()) ? null : d
}

function serializeUserSummary(userDoc) {
  if (!userDoc || typeof userDoc !== 'object' || !userDoc._id) return null
  return {
    id: String(userDoc._id),
    fullName: userDoc.fullName,
    avatarId: userDoc.avatarId || 'owl',
  }
}

export function serializeTeamTask(doc) {
  const now = new Date()
  const dueDateObj = doc.dueDate ? new Date(doc.dueDate) : null
  const isOverdue =
    Boolean(dueDateObj) && doc.status !== 'completed' && dueDateObj < now

  return {
    id: String(doc._id),
    projectId: String(doc.projectId),
    createdBy:
      doc.createdBy && doc.createdBy._id
        ? String(doc.createdBy._id)
        : String(doc.createdBy),
    creator: serializeUserSummary(doc.createdBy),
    assignedTo:
      doc.assignedTo && doc.assignedTo._id
        ? String(doc.assignedTo._id)
        : doc.assignedTo
        ? String(doc.assignedTo)
        : null,
    assignee: serializeUserSummary(doc.assignedTo),
    title: doc.title,
    description: doc.description || '',
    priority: doc.priority || 'medium',
    status: doc.status || 'todo',
    dueDate: dueDateObj ? dueDateObj.toISOString() : null,
    completedAt: doc.completedAt ? new Date(doc.completedAt).toISOString() : null,
    isOverdue,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  }
}

async function assertProjectAssignee(projectId, userId) {
  if (!userId) return
  const exists = await TeamMember.exists({ projectId, userId })
  if (!exists) {
    throw new ApiError(
      400,
      'Assignee must be an active member of this project'
    )
  }
}

export async function createTeamTask(projectId, actorId, input) {
  if (input.assignedTo) {
    await assertProjectAssignee(projectId, input.assignedTo)
  }

  const now = new Date()
  const doc = await TeamTask.create({
    projectId,
    createdBy: actorId,
    assignedTo: input.assignedTo || null,
    title: input.title,
    description: input.description || '',
    priority: input.priority || 'medium',
    status: input.status || 'todo',
    dueDate: parseDueDate(input.dueDate) ?? null,
    completedAt: input.status === 'completed' ? now : null,
  })

  const populated = await TeamTask.findById(doc._id)
    .populate('createdBy', 'fullName avatarId')
    .populate('assignedTo', 'fullName avatarId')
    .lean()

  await recordTeamActivity({
    projectId,
    actorId,
    action: 'task_created',
    entityId: doc._id,
    metadata: { title: doc.title },
  })

  if (input.assignedTo) {
    await emitTeamNotificationEvent(TEAM_NOTIFICATION_EVENTS.TASK_ASSIGNED, {
      projectId,
      targetUserId: input.assignedTo,
    })
  }

  return serializeTeamTask(populated)
}

export async function listTeamTasks(projectId, query) {
  const filter = { projectId }

  if (query.status && query.status !== 'all') {
    filter.status = query.status
  }
  if (query.priority && query.priority !== 'all') {
    filter.priority = query.priority
  }
  if (query.assignedTo && query.assignedTo !== 'all') {
    if (query.assignedTo === 'unassigned') {
      filter.assignedTo = null
    } else {
      filter.assignedTo = query.assignedTo
    }
  }
  if (query.overdue === 'true') {
    filter.status = { $ne: 'completed' }
    filter.dueDate = { $lt: new Date() }
  }
  if (query.search) {
    const safe = new RegExp(escapeRegex(query.search), 'i')
    filter.$or = [{ title: safe }, { description: safe }]
  }

  const docs = await TeamTask.find(filter)
    .populate('createdBy', 'fullName avatarId')
    .populate('assignedTo', 'fullName avatarId')
    .sort({ createdAt: -1 })
    .lean()

  return docs.map(serializeTeamTask)
}

export async function getTeamTaskById(projectId, taskId) {
  const doc = await TeamTask.findOne({ _id: taskId, projectId })
    .populate('createdBy', 'fullName avatarId')
    .populate('assignedTo', 'fullName avatarId')
    .lean()

  if (!doc) {
    throw new ApiError(404, 'Team task not found')
  }
  return serializeTeamTask(doc)
}

export async function updateTeamTask(projectId, taskId, actorId, membership, updates) {
  const task = await TeamTask.findOne({ _id: taskId, projectId }).lean()
  if (!task) {
    throw new ApiError(404, 'Team task not found')
  }

  const isOwner = membership.role === 'owner'
  const isCreator = String(task.createdBy) === String(actorId)
  if (!isOwner && !isCreator) {
    throw new ApiError(
      403,
      'Only the project owner or task creator can edit task details'
    )
  }

  const setFields = {}
  if (updates.title !== undefined) setFields.title = updates.title
  if (updates.description !== undefined) setFields.description = updates.description
  if (updates.priority !== undefined) setFields.priority = updates.priority
  if (updates.dueDate !== undefined) setFields.dueDate = parseDueDate(updates.dueDate)

  const updated = await TeamTask.findOneAndUpdate(
    { _id: taskId, projectId },
    { $set: setFields },
    { new: true, runValidators: true }
  )
    .populate('createdBy', 'fullName avatarId')
    .populate('assignedTo', 'fullName avatarId')
    .lean()

  await recordTeamActivity({
    projectId,
    actorId,
    action: 'task_updated',
    entityId: taskId,
    metadata: { title: updated.title },
  })

  return serializeTeamTask(updated)
}

export async function assignTeamTask(
  projectId,
  taskId,
  actorId,
  membership,
  assignedTo
) {
  const task = await TeamTask.findOne({ _id: taskId, projectId }).lean()
  if (!task) {
    throw new ApiError(404, 'Team task not found')
  }

  const isOwner = membership.role === 'owner'
  const isCreator = String(task.createdBy) === String(actorId)
  if (!isOwner && !isCreator) {
    throw new ApiError(
      403,
      'Only the project owner or task creator can assign tasks'
    )
  }

  if (assignedTo) {
    await assertProjectAssignee(projectId, assignedTo)
  }

  const updated = await TeamTask.findOneAndUpdate(
    { _id: taskId, projectId },
    { $set: { assignedTo: assignedTo || null } },
    { new: true }
  )
    .populate('createdBy', 'fullName avatarId')
    .populate('assignedTo', 'fullName avatarId')
    .lean()

  await recordTeamActivity({
    projectId,
    actorId,
    action: 'task_assigned',
    entityId: taskId,
    metadata: {
      title: updated.title,
      assignedTo: assignedTo ? String(assignedTo) : null,
    },
  })

  if (assignedTo) {
    await emitTeamNotificationEvent(TEAM_NOTIFICATION_EVENTS.TASK_ASSIGNED, {
      projectId,
      targetUserId: assignedTo,
    })
  }

  return serializeTeamTask(updated)
}

export async function updateTeamTaskStatus(
  projectId,
  taskId,
  actorId,
  membership,
  nextStatus
) {
  const task = await TeamTask.findOne({ _id: taskId, projectId }).lean()
  if (!task) {
    throw new ApiError(404, 'Team task not found')
  }

  const isOwner = membership.role === 'owner'
  const isCreator = String(task.createdBy) === String(actorId)
  const isAssignee =
    task.assignedTo && String(task.assignedTo) === String(actorId)

  if (!isOwner && !isCreator && !isAssignee) {
    throw new ApiError(
      403,
      'Only the project owner, task creator, or assigned member can update task status'
    )
  }

  const completedAt = nextStatus === 'completed' ? new Date() : null

  const updated = await TeamTask.findOneAndUpdate(
    { _id: taskId, projectId },
    { $set: { status: nextStatus, completedAt } },
    { new: true, runValidators: true }
  )
    .populate('createdBy', 'fullName avatarId')
    .populate('assignedTo', 'fullName avatarId')
    .lean()

  await recordTeamActivity({
    projectId,
    actorId,
    action: nextStatus === 'completed' ? 'task_completed' : 'task_status_changed',
    entityId: taskId,
    metadata: { title: updated.title, status: nextStatus },
  })

  if (nextStatus === 'completed') {
    await emitTeamNotificationEvent(TEAM_NOTIFICATION_EVENTS.TASK_COMPLETED, {
      projectId,
      targetUserId: task.createdBy,
    })
  }

  return serializeTeamTask(updated)
}

export async function deleteTeamTask(projectId, taskId, actorId, membership) {
  const task = await TeamTask.findOne({ _id: taskId, projectId }).lean()
  if (!task) {
    throw new ApiError(404, 'Team task not found')
  }

  const isOwner = membership.role === 'owner'
  const isCreator = String(task.createdBy) === String(actorId)
  if (!isOwner && !isCreator) {
    throw new ApiError(
      403,
      'Only the project owner or task creator can delete this task'
    )
  }

  await TeamTask.deleteOne({ _id: taskId, projectId })

  await recordTeamActivity({
    projectId,
    actorId,
    action: 'task_deleted',
    entityId: taskId,
    metadata: { title: task.title },
  })
}

export async function getProjectActivity(projectId) {
  const docs = await TeamActivity.find({ projectId })
    .populate('actorId', 'fullName avatarId')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean()

  return docs.map((d) => ({
    id: String(d._id),
    projectId: String(d.projectId),
    actor: serializeUserSummary(d.actorId),
    action: d.action,
    entityId: d.entityId ? String(d.entityId) : null,
    metadata: d.metadata || {},
    createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : null,
  }))
}

export async function getProjectStats(projectId) {
  const now = new Date()
  const [tasks, members] = await Promise.all([
    TeamTask.find({ projectId }).lean(),
    TeamMember.find({ projectId })
      .populate('userId', 'fullName avatarId')
      .lean(),
  ])

  const totalTasks = tasks.length
  const todoTasks = tasks.filter((t) => t.status === 'todo').length
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length
  const completedTasks = tasks.filter((t) => t.status === 'completed').length
  const overdueTasks = tasks.filter(
    (t) => t.status !== 'completed' && t.dueDate && new Date(t.dueDate) < now
  ).length
  const completionPercentage =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  const distribution = members
    .filter((m) => m.userId)
    .map((m) => {
      const uid = String(m.userId._id)
      const assigned = tasks.filter(
        (t) => t.assignedTo && String(t.assignedTo) === uid
      )
      return {
        userId: uid,
        fullName: m.userId.fullName,
        avatarId: m.userId.avatarId || 'owl',
        role: m.role,
        totalAssigned: assigned.length,
        completedAssigned: assigned.filter((t) => t.status === 'completed').length,
      }
    })

  return {
    totalTasks,
    pendingTasks: todoTasks,
    inProgressTasks,
    completedTasks,
    overdueTasks,
    completionPercentage,
    memberDistribution: distribution,
  }
}
