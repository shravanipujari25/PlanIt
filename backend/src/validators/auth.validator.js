import { z } from 'zod'
import { validatePasswordStrength } from '../services/password.service.js'

const emailSchema = z
  .string({ required_error: 'Email address is required' })
  .trim()
  .toLowerCase()
  .email('Please enter a valid email address')
  .max(254, 'Email address cannot exceed 254 characters')

const newPasswordSchema = z
  .string({ required_error: 'Password is required' })
  .superRefine((val, ctx) => {
    const check = validatePasswordStrength(val)
    if (!check.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: check.message,
      })
    }
  })

export const registerSchema = z
  .object({
    fullName: z
      .string({ required_error: 'Full name is required' })
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(80, 'Full name cannot exceed 80 characters'),
    email: emailSchema,
    password: newPasswordSchema,
  })
  .strict()

export const loginSchema = z
  .object({
    email: emailSchema,
    password: z
      .string({ required_error: 'Password is required' })
      .min(1, 'Password is required')
      .max(256, 'Invalid credentials'),
  })
  .strict()

export const forgotPasswordSchema = z
  .object({
    email: emailSchema,
  })
  .strict()

export const resetPasswordSchema = z
  .object({
    token: z
      .string({ required_error: 'Reset token is required' })
      .trim()
      .min(32, 'Invalid reset token'),
    password: newPasswordSchema,
    confirmPassword: z.string({
      required_error: 'Please confirm your password',
    }),
  })
  .strict()
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
