import { z } from 'zod'
import { FOCUS_PRESETS_SECONDS } from '../constants/focus.constants.js'
import { objectIdSchema } from './task.validator.js'

export const startFocusSchema = z
  .object({
    plannedDurationSeconds: z
      .number({ required_error: 'plannedDurationSeconds is required' })
      .int()
      .refine((v) => FOCUS_PRESETS_SECONDS.includes(v), {
        message: 'Duration must be 15, 25, or 50 minutes (900, 1500, or 3000 seconds)',
      }),
    taskId: objectIdSchema.nullable().optional(),
    sessionTitle: z.string().trim().max(150).optional(),
  })
  .strict()

export const focusHistoryQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict()
