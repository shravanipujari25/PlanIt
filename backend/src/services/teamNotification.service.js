import { logger } from '../config/logger.js'
import * as notificationService from './notification.service.js'
import { TeamProject } from '../models/teamProject.model.js'
import { User } from '../models/user.model.js'

export const TEAM_NOTIFICATION_EVENTS = {
  INVITATION_RECEIVED: 'team_invitation_received',
  INVITATION_ACCEPTED: 'team_invitation_accepted',
  MEMBER_JOINED: 'team_member_joined',
  TASK_ASSIGNED: 'team_task_assigned',
  TASK_DEADLINE_APPROACHING: 'team_task_deadline_approaching',
  TASK_COMPLETED: 'team_task_completed',
  MEMBER_REMOVED: 'team_member_removed',
}

/**
 * Clean integration interface for team notification events.
 * Failures never corrupt successful team operations.
 */
export async function emitTeamNotificationEvent(eventType, payload = {}) {
  try {
    if (eventType === TEAM_NOTIFICATION_EVENTS.MEMBER_REMOVED && payload.targetUserId) {
      await notificationService.notifyMemberRemoved({
        userId: payload.targetUserId,
        projectId: payload.projectId,
      })
      return
    }

    const project = payload.projectId
      ? await TeamProject.findById(payload.projectId).select('name ownerId').lean()
      : null
    const projectName = project?.name || 'a PlanIt project'

    if (eventType === TEAM_NOTIFICATION_EVENTS.INVITATION_RECEIVED && payload.targetUserId) {
      const inviter = payload.actorId
        ? await User.findById(payload.actorId).select('fullName').lean()
        : null
      await notificationService.notifyTeamInvitation({
        recipientUserId: payload.targetUserId,
        inviterName: inviter?.fullName || 'A teammate',
        projectId: payload.projectId,
        projectName,
        invitationId: payload.entityId || payload.projectId,
      })
      return
    }

    if (eventType === TEAM_NOTIFICATION_EVENTS.MEMBER_JOINED && payload.targetUserId) {
      const member = payload.actorId
        ? await User.findById(payload.actorId).select('fullName').lean()
        : null
      await notificationService.notifyMemberJoined({
        ownerId: payload.targetUserId,
        memberId: payload.actorId || payload.targetUserId,
        memberName: member?.fullName || 'A teammate',
        projectId: payload.projectId,
        projectName,
      })
      return
    }

    if (eventType === TEAM_NOTIFICATION_EVENTS.TASK_ASSIGNED && payload.targetUserId) {
      await notificationService.notifyTaskAssigned({
        assigneeId: payload.targetUserId,
        actorId: payload.actorId || null,
        projectId: payload.projectId,
        projectName,
        taskId: payload.entityId || payload.projectId,
        taskTitle: payload.taskTitle || 'a team task',
      })
      return
    }

    if (eventType === TEAM_NOTIFICATION_EVENTS.TASK_COMPLETED && payload.targetUserId) {
      await notificationService.notifyTeamTaskCompleted({
        recipientId: payload.targetUserId,
        actorId: payload.actorId || null,
        actorName: payload.actorName || 'A teammate',
        projectId: payload.projectId,
        projectName,
        taskId: payload.entityId || payload.projectId,
        taskTitle: payload.taskTitle || 'a team task',
      })
    }
  } catch (err) {
    logger.warn(
      { err: err?.message, eventType },
      'Team notification event failed non-fatally'
    )
  }
}
