import { z } from 'zod'
import { TEAM_PROJECT_STATUSES } from '../models/teamProject.model.js'
import { objectIdSchema } from './task.validator.js'

const nullableIsoDate = z
  .union([
    z.string().datetime({ offset: true, message: 'Invalid ISO datetime' }),
    z.string().datetime({ message: 'Invalid ISO datetime' }),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
    z.null(),
  ])
  .optional()

export const createProjectSchema = z
  .object({
    name: z
      .string({ required_error: 'Project name is required' })
      .trim()
      .min(1, 'Project name is required')
      .max(120, 'Project name cannot exceed 120 characters'),
    description: z
      .string()
      .trim()
      .max(1000, 'Description cannot exceed 1000 characters')
      .optional()
      .default(''),
    color: z.string().trim().max(30).optional().default('#2563EB'),
    icon: z.string().trim().max(40).optional().default('Folder'),
    deadline: nullableIsoDate,
  })
  .strict()

export const updateProjectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Project name cannot be empty')
      .max(120, 'Project name cannot exceed 120 characters')
      .optional(),
    description: z
      .string()
      .trim()
      .max(1000, 'Description cannot exceed 1000 characters')
      .optional(),
    color: z.string().trim().max(30).optional(),
    icon: z.string().trim().max(40).optional(),
    deadline: nullableIsoDate,
    status: z.enum(TEAM_PROJECT_STATUSES).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update',
  })

export const transferOwnershipSchema = z
  .object({
    newOwnerId: objectIdSchema,
  })
  .strict()
