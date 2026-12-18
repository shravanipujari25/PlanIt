import { z } from 'zod'

export const diaryDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')

export const diaryQuerySchema = z
  .object({
    date: diaryDateSchema.optional(),
    month: z
      .string()
      .regex(/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format')
      .optional(),
  })
  .strict()

export const upsertDiarySchema = z
  .object({
    title: z.string().trim().max(150).optional(),
    content: z
      .string()
      .max(10000, 'Diary entry cannot exceed 10000 characters')
      .optional(),
    mood: z
      .enum(['amazing', 'good', 'okay', 'tired', 'low'])
      .nullable()
      .optional(),
    stickers: z.array(z.string().trim().max(40)).max(5).optional(),
  })
  .strict()
