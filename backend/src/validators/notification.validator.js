import { z } from 'zod'
import { NOTIFICATION_CATEGORIES } from '../constants/notification.constants.js'

export const notificationQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    category: z.enum(['all', ...NOTIFICATION_CATEGORIES]).optional().default('all'),
    status: z.enum(['all', 'unread', 'read']).optional().default('all'),
    sort: z.enum(['newest', 'oldest']).optional().default('newest'),
  })
  .strict()

export const clearNotificationsSchema = z
  .object({
    scope: z.enum(['read', 'all']).default('read'),
  })
  .strict()

export const updatePreferencesSchema = z
  .object({
    taskReminders: z.boolean().optional(),
    overdueReminders: z.boolean().optional(),
    calendarReminders: z.boolean().optional(),
    focusNotifications: z.boolean().optional(),
    coffeeNotifications: z.boolean().optional(),
    achievementNotifications: z.boolean().optional(),
    teamInvitations: z.boolean().optional(),
    teamTaskUpdates: z.boolean().optional(),
    teamActivityNotifications: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one preference field is required',
  })
