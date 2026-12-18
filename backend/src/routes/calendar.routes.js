import { Router } from 'express'
import * as calendarController from '../controllers/calendar.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'
import {
  validateBody,
  validateQuery,
  validateParamId,
} from '../middlewares/validate.middleware.js'
import { objectIdSchema } from '../validators/task.validator.js'
import {
  calendarRangeQuerySchema,
  createCalendarEventSchema,
  updateCalendarEventSchema,
} from '../validators/calendar.validator.js'

const router = Router()

router.use(requireAuth)

router.get(
  '/',
  validateQuery(calendarRangeQuerySchema),
  calendarController.getCalendar
)

router.post(
  '/events',
  validateBody(createCalendarEventSchema),
  calendarController.createEvent
)

router.patch(
  '/events/:eventId',
  validateParamId('eventId', objectIdSchema),
  validateBody(updateCalendarEventSchema),
  calendarController.updateEvent
)

router.delete(
  '/events/:eventId',
  validateParamId('eventId', objectIdSchema),
  calendarController.deleteEvent
)

export default router
