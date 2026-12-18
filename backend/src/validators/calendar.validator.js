import { z } from 'zod'

const MAX_CALENDAR_RANGE_MS = 93 * 24 * 60 * 60 * 1000

const ALLOWED_CATEGORIES = ['Personal', 'Work', 'Study', 'Fitness', 'Other']
const ALLOWED_COLORS = ['#2563EB', '#FDE047', '#10B981', '#F43F5E', '#8B5CF6']

export const calendarRangeQuerySchema = z
  .object({
    start: z.string().datetime({ offset: true, message: 'Valid start ISO datetime is required' }),
    end: z.string().datetime({ offset: true, message: 'Valid end ISO datetime is required' }),
    timezone: z.string().max(64).optional().default('UTC'),
  })
  .strict()
  .refine(
    (q) => {
      const s = new Date(q.start).getTime()
      const e = new Date(q.end).getTime()
      return e >= s && e - s <= MAX_CALENDAR_RANGE_MS
    },
    { message: 'Calendar date range must be valid and at most 93 days' }
  )

export const createCalendarEventSchema = z
  .object({
    title: z
      .string({ required_error: 'Event title is required' })
      .trim()
      .min(1, 'Event title cannot be empty')
      .max(150, 'Event title cannot exceed 150 characters'),
    description: z
      .string()
      .trim()
      .max(2000, 'Description cannot exceed 2000 characters')
      .optional()
      .default(''),
    startAt: z.string().datetime({ offset: true, message: 'Valid startAt ISO datetime is required' }),
    endAt: z.string().datetime({ offset: true, message: 'Valid endAt ISO datetime is required' }),
    allDay: z.boolean().optional().default(false),
    localDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'localDate must be YYYY-MM-DD')
      .nullable()
      .optional(),
    category: z.enum(ALLOWED_CATEGORIES).optional().default('Personal'),
    color: z.enum(ALLOWED_COLORS).optional().default('#2563EB'),
  })
  .strict()
  .refine(
    (d) => new Date(d.endAt).getTime() >= new Date(d.startAt).getTime(),
    { path: ['endAt'], message: 'endAt cannot precede startAt' }
  )

export const updateCalendarEventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Event title cannot be empty')
      .max(150, 'Event title cannot exceed 150 characters')
      .optional(),
    description: z
      .string()
      .trim()
      .max(2000, 'Description cannot exceed 2000 characters')
      .optional(),
    startAt: z.string().datetime({ offset: true }).optional(),
    endAt: z.string().datetime({ offset: true }).optional(),
    allDay: z.boolean().optional(),
    localDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .nullable()
      .optional(),
    category: z.enum(ALLOWED_CATEGORIES).optional(),
    color: z.enum(ALLOWED_COLORS).optional(),
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: 'At least one field is required',
  })
