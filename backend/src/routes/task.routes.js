import { Router } from 'express'
import * as taskController from '../controllers/task.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'
import {
  validateBody,
  validateQuery,
  validateParamId,
} from '../middlewares/validate.middleware.js'
import {
  objectIdSchema,
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema,
} from '../validators/task.validator.js'

const router = Router()

router.use(requireAuth)

router.get('/', validateQuery(taskQuerySchema), taskController.list)
router.post('/', validateBody(createTaskSchema), taskController.create)

router.get(
  '/:taskId',
  validateParamId('taskId', objectIdSchema),
  taskController.getOne
)
router.patch(
  '/:taskId',
  validateParamId('taskId', objectIdSchema),
  validateBody(updateTaskSchema),
  taskController.update
)
router.delete(
  '/:taskId',
  validateParamId('taskId', objectIdSchema),
  taskController.remove
)
router.patch(
  '/:taskId/complete',
  validateParamId('taskId', objectIdSchema),
  taskController.complete
)
router.patch(
  '/:taskId/reopen',
  validateParamId('taskId', objectIdSchema),
  taskController.reopen
)

export default router
