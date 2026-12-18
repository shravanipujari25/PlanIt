import { Router } from 'express'
import * as diaryController from '../controllers/diary.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'
import {
  validateBody,
  validateQuery,
  validateParamId,
} from '../middlewares/validate.middleware.js'
import {
  diaryDateSchema,
  diaryQuerySchema,
  upsertDiarySchema,
} from '../validators/journal.validator.js'

const router = Router()

router.use(requireAuth)

router.get('/', validateQuery(diaryQuerySchema), diaryController.getDiary)

router.put(
  '/:date',
  validateParamId('date', diaryDateSchema),
  validateBody(upsertDiarySchema),
  diaryController.upsertDiary
)

router.delete(
  '/:date',
  validateParamId('date', diaryDateSchema),
  diaryController.removeDiary
)

export default router
