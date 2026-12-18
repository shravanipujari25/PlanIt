import { z } from 'zod'

export const createInvitationSchema = z
  .object({
    email: z
      .string({ required_error: 'Email address is required' })
      .trim()
      .toLowerCase()
      .email('Please provide a valid email address')
      .max(254, 'Email address is too long'),
  })
  .strict()

export const invitationTokenSchema = z
  .object({
    token: z
      .string({ required_error: 'Invitation token is required' })
      .trim()
      .min(32, 'Invalid invitation token')
      .max(256, 'Invalid invitation token'),
  })
  .strict()
