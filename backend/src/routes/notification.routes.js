import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware.js'
import {
  validateBody,
  validateQuery,
  validateParamId,
} from '../middlewares/validate.middleware.js'
import { objectIdSchema } from '../validators/task.validator.js'
import {
  notificationQuerySchema,
  clearNotificationsSchema,
  updatePreferencesSchema,
} from '../validators/notification.validator.js'
import * as notificationController from '../controllers/notification.controller.js'

const router = Router()

router.use(requireAuth)

// Static routes must precede dynamic :notificationId routes
router.get('/stream', notificationController.streamNotifications)
router.get('/unread-count', notificationController.unreadCount)
router.patch('/read-all', notificationController.markAllRead)
router.get('/preferences', notificationController.getPreferences)
router.patch(
  '/preferences',
  validateBody(updatePreferencesSchema),
  notificationController.updatePreferences
)

router.get(
  '/',
  validateQuery(notificationQuerySchema),
  notificationController.list
)
router.delete(
  '/',
  validateBody(clearNotificationsSchema),
  notificationController.clear
)

router.patch(
  '/:notificationId/read',
  validateParamId('notificationId', objectIdSchema),
  notificationController.markRead
)
router.patch(
  '/:notificationId/unread',
  validateParamId('notificationId', objectIdSchema),
  notificationController.markUnread
)
router.delete(
  '/:notificationId',
  validateParamId('notificationId', objectIdSchema),
  notificationController.remove
)

export default router
