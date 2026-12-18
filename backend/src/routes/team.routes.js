import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware.js'
import {
  requireTeamMembership,
  requireTeamOwner,
} from '../middlewares/teamAuth.middleware.js'
import {
  validateBody,
  validateQuery,
  validateParamId,
} from '../middlewares/validate.middleware.js'
import { verifySameOriginCsrf } from '../middlewares/csrf.middleware.js'
import {
  teamInvitationSendLimiter,
  teamInvitationActionLimiter,
} from '../middlewares/rateLimiter.middleware.js'
import { objectIdSchema } from '../validators/task.validator.js'
import {
  createProjectSchema,
  updateProjectSchema,
  transferOwnershipSchema,
} from '../validators/teamProject.validator.js'
import {
  createInvitationSchema,
  invitationTokenSchema,
} from '../validators/teamInvitation.validator.js'
import {
  createTeamTaskSchema,
  updateTeamTaskSchema,
  assignTeamTaskSchema,
  updateTeamTaskStatusSchema,
  teamTaskQuerySchema,
} from '../validators/teamTask.validator.js'
import * as teamProjectController from '../controllers/teamProject.controller.js'
import * as teamInvitationController from '../controllers/teamInvitation.controller.js'
import * as teamTaskController from '../controllers/teamTask.controller.js'

const router = Router()

// Public invitation validation (never auto-accepts, uses POST body token)
router.post(
  '/invitations/validate',
  teamInvitationActionLimiter,
  validateBody(invitationTokenSchema),
  teamInvitationController.validateInvitation
)

// All other team routes require authentication
router.use(requireAuth)

// Invitation accept / decline (explicit authenticated POST actions)
router.post(
  '/invitations/accept',
  verifySameOriginCsrf,
  teamInvitationActionLimiter,
  validateBody(invitationTokenSchema),
  teamInvitationController.acceptInvitation
)
router.post(
  '/invitations/decline',
  verifySameOriginCsrf,
  teamInvitationActionLimiter,
  validateBody(invitationTokenSchema),
  teamInvitationController.declineInvitation
)

// Team Projects
router.post(
  '/projects',
  validateBody(createProjectSchema),
  teamProjectController.createProject
)
router.get('/projects', teamProjectController.listProjects)

router.get(
  '/projects/:projectId',
  requireTeamMembership,
  teamProjectController.getProject
)
router.patch(
  '/projects/:projectId',
  requireTeamMembership,
  requireTeamOwner,
  validateBody(updateProjectSchema),
  teamProjectController.updateProject
)
router.delete(
  '/projects/:projectId',
  requireTeamMembership,
  requireTeamOwner,
  teamProjectController.deleteProject
)

// Memberships
router.get(
  '/projects/:projectId/members',
  requireTeamMembership,
  teamProjectController.listMembers
)
router.delete(
  '/projects/:projectId/members/:memberId',
  requireTeamMembership,
  requireTeamOwner,
  validateParamId('memberId', objectIdSchema),
  teamProjectController.removeMember
)
router.post(
  '/projects/:projectId/leave',
  requireTeamMembership,
  teamProjectController.leaveProject
)
router.patch(
  '/projects/:projectId/transfer-ownership',
  requireTeamMembership,
  requireTeamOwner,
  validateBody(transferOwnershipSchema),
  teamProjectController.transferOwnership
)

// Project Invitations (Owner only)
router.post(
  '/projects/:projectId/invitations',
  requireTeamMembership,
  requireTeamOwner,
  teamInvitationSendLimiter,
  validateBody(createInvitationSchema),
  teamInvitationController.createInvitation
)
router.get(
  '/projects/:projectId/invitations',
  requireTeamMembership,
  requireTeamOwner,
  teamInvitationController.listInvitations
)
router.post(
  '/projects/:projectId/invitations/:invitationId/resend',
  requireTeamMembership,
  requireTeamOwner,
  validateParamId('invitationId', objectIdSchema),
  teamInvitationSendLimiter,
  teamInvitationController.resendInvitation
)
router.delete(
  '/projects/:projectId/invitations/:invitationId',
  requireTeamMembership,
  requireTeamOwner,
  validateParamId('invitationId', objectIdSchema),
  teamInvitationController.revokeInvitation
)

// Team Tasks
router.post(
  '/projects/:projectId/tasks',
  requireTeamMembership,
  validateBody(createTeamTaskSchema),
  teamTaskController.createTask
)
router.get(
  '/projects/:projectId/tasks',
  requireTeamMembership,
  validateQuery(teamTaskQuerySchema),
  teamTaskController.listTasks
)
router.get(
  '/projects/:projectId/tasks/:taskId',
  requireTeamMembership,
  validateParamId('taskId', objectIdSchema),
  teamTaskController.getTask
)
router.patch(
  '/projects/:projectId/tasks/:taskId',
  requireTeamMembership,
  validateParamId('taskId', objectIdSchema),
  validateBody(updateTeamTaskSchema),
  teamTaskController.updateTask
)
router.patch(
  '/projects/:projectId/tasks/:taskId/assign',
  requireTeamMembership,
  validateParamId('taskId', objectIdSchema),
  validateBody(assignTeamTaskSchema),
  teamTaskController.assignTask
)
router.patch(
  '/projects/:projectId/tasks/:taskId/status',
  requireTeamMembership,
  validateParamId('taskId', objectIdSchema),
  validateBody(updateTeamTaskStatusSchema),
  teamTaskController.updateTaskStatus
)
router.delete(
  '/projects/:projectId/tasks/:taskId',
  requireTeamMembership,
  validateParamId('taskId', objectIdSchema),
  teamTaskController.deleteTask
)

// Team Activity & Progress
router.get(
  '/projects/:projectId/activity',
  requireTeamMembership,
  teamTaskController.listActivity
)
router.get(
  '/projects/:projectId/stats',
  requireTeamMembership,
  teamTaskController.getStats
)

export default router
