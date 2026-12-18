import { Router } from 'express'
import * as focusController from '../controllers/focus.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'
import {
  validateBody,
  validateQuery,
  validateParamId,
} from '../middlewares/validate.middleware.js'
import { objectIdSchema } from '../validators/task.validator.js'
import {
  startFocusSchema,
  focusHistoryQuerySchema,
} from '../validators/focus.validator.js'

const router = Router()

router.use(requireAuth)

router.post(
  '/sessions',
  validateBody(startFocusSchema),
  focusController.start
)
router.get('/sessions/active', focusController.getActive)
router.get(
  '/sessions',
  validateQuery(focusHistoryQuerySchema),
  focusController.history
)
router.patch(
  '/sessions/:sessionId/pause',
  validateParamId('sessionId', objectIdSchema),
  focusController.pause
)
router.patch(
  '/sessions/:sessionId/resume',
  validateParamId('sessionId', objectIdSchema),
  focusController.resume
)
router.patch(
  '/sessions/:sessionId/complete',
  validateParamId('sessionId', objectIdSchema),
  focusController.complete
)
router.patch(
  '/sessions/:sessionId/cancel',
  validateParamId('sessionId', objectIdSchema),
  focusController.cancel
)

router.get('/collection', focusController.collection)

export default router
