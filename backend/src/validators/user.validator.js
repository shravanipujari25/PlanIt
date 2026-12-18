import { z } from 'zod'
import { ALLOWED_AVATAR_IDS } from '../constants/avatars.js'
import { validatePasswordStrength } from '../services/password.service.js'

const newPasswordSchema = z
  .string({ required_error: 'New password is required' })
  .superRefine((val, ctx) => {
    const check = validatePasswordStrength(val)
    if (!check.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: check.message,
      })
    }
  })

export const updateProfileSchema = z
  .object({
    fullName: z
      .string({ required_error: 'Full name is required' })
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(80, 'Full name cannot exceed 80 characters'),
  })
  .strict()

export const updateAvatarSchema = z
  .object({
    avatarId: z.enum(ALLOWED_AVATAR_IDS, {
      error: 'Please select a valid PlanIt character avatar',
    }),
  })
  .strict()

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ required_error: 'Current password is required' })
      .min(1, 'Current password is required')
      .max(256, 'Invalid current password'),
    newPassword: newPasswordSchema,
    confirmPassword: z.string({
      required_error: 'Please confirm your new password',
    }),
  })
  .strict()
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'New password and confirmation do not match',
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    path: ['newPassword'],
    message: 'New password must be different from your current password',
  })
