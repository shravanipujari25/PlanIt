import mongoose from 'mongoose'
import { z } from 'zod'
import {
  TASK_PRIORITIES,
  TASK_WORKSPACES,
  TASK_SORT_FIELDS,
  MAX_TASK_PAGE_LIMIT,
} from '../constants/task.constants.js'

const isoDatetimeNullable = z
  .union([
    z.string().datetime({ offset: true, message: 'Invalid ISO datetime' }),
    z.string().datetime({ message: 'Invalid ISO datetime' }),
    z.null(),
  ])
  .optional()

export const objectIdSchema = z
  .string()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid identifier format',
  })

export const createTaskSchema = z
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
    priority: z.enum(TASK_PRIORITIES).optional().default('medium'),
    dueDate: isoDatetimeNullable,
    workspace: z.enum(TASK_WORKSPACES).optional().default('Personal'),
    pinned: z.boolean().optional().default(false),
    timezone: z.string().max(64).optional(),
  })
  .strict()

export const updateTaskSchema = z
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
    priority: z.enum(TASK_PRIORITIES).optional(),
    dueDate: isoDatetimeNullable,
    workspace: z.enum(TASK_WORKSPACES).optional(),
    pinned: z.boolean().optional(),
    archived: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one updatable field is required',
  })

export const taskQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    status: z
      .enum(['all', 'pending', 'completed', 'overdue', 'upcoming', 'today'])
      .optional()
      .default('all'),
    priority: z.enum(['all', ...TASK_PRIORITIES]).optional().default('all'),
    workspace: z.enum(['all', ...TASK_WORKSPACES]).optional().default('all'),
    archived: z.enum(['true', 'false', 'all']).optional().default('false'),
    dueFrom: z.string().datetime({ offset: true }).optional(),
    dueTo: z.string().datetime({ offset: true }).optional(),
    sortBy: z.enum(TASK_SORT_FIELDS).optional().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(MAX_TASK_PAGE_LIMIT).default(50),
    timezone: z.string().max(64).optional().default('UTC'),
  })
  .strict()
