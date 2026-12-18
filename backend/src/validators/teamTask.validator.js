import { z } from 'zod'
import {
  TEAM_TASK_PRIORITIES,
  TEAM_TASK_STATUSES,
} from '../models/teamTask.model.js'
import { objectIdSchema } from './task.validator.js'

const nullableIsoDate = z
  .union([
    z.string().datetime({ offset: true, message: 'Invalid ISO datetime' }),
    z.string().datetime({ message: 'Invalid ISO datetime' }),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
    z.null(),
  ])
  .optional()

export const createTeamTaskSchema = z
  .object({
    title: z
      .string({ required_error: 'Task title is required' })
      .trim()
      .min(1, 'Task title is required')
      .max(150, 'Task title cannot exceed 150 characters'),
    description: z
      .string()
      .trim()
      .max(2000, 'Description cannot exceed 2000 characters')
      .optional()
      .default(''),
    priority: z.enum(TEAM_TASK_PRIORITIES).optional().default('medium'),
    status: z.enum(TEAM_TASK_STATUSES).optional().default('todo'),
    dueDate: nullableIsoDate,
    assignedTo: objectIdSchema.nullable().optional(),
  })
  .strict()

export const updateTeamTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Task title cannot be empty')
      .max(150, 'Task title cannot exceed 150 characters')
      .optional(),
    description: z
      .string()
      .trim()
      .max(2000, 'Description cannot exceed 2000 characters')
      .optional(),
    priority: z.enum(TEAM_TASK_PRIORITIES).optional(),
    dueDate: nullableIsoDate,
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one updatable field is required',
  })

export const assignTeamTaskSchema = z
  .object({
    assignedTo: objectIdSchema.nullable(),
  })
  .strict()

export const updateTeamTaskStatusSchema = z
  .object({
    status: z.enum(TEAM_TASK_STATUSES),
  })
  .strict()

export const teamTaskQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    status: z.enum(['all', ...TEAM_TASK_STATUSES]).optional().default('all'),
    priority: z.enum(['all', ...TEAM_TASK_PRIORITIES]).optional().default('all'),
    assignedTo: z.string().trim().optional(),
    overdue: z.enum(['true', 'false']).optional(),
  })
  .strict()
