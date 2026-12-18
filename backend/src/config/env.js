import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import { z } from 'zod'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const backendRoot = path.resolve(__dirname, '../..')

const nodeEnv = process.env.NODE_ENV || 'development'
const isProd = nodeEnv === 'production'

dotenv.config({
  path: path.join(backendRoot, '.env'),
  override: nodeEnv === 'development',
  quiet: true,
})

// Generate strong ephemeral secrets in development if not yet set in .env
// without logging or persisting them. In production, secrets are strictly required.
if (!isProd) {
  if (!process.env.ACCESS_TOKEN_SECRET) {
    process.env.ACCESS_TOKEN_SECRET = crypto.randomBytes(48).toString('hex')
  }
  if (!process.env.REFRESH_TOKEN_SECRET) {
    process.env.REFRESH_TOKEN_SECRET = crypto.randomBytes(48).toString('hex')
  }
}

if (!process.env.APP_URL) {
  process.env.APP_URL =
    process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL || undefined
}

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5173),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_URL: z.string().url().default('http://localhost:5173'),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  ACCESS_TOKEN_SECRET: z
    .string()
    .min(32, 'ACCESS_TOKEN_SECRET must be at least 32 characters (256 bits)'),
  ACCESS_TOKEN_EXPIRY: z.string().default('15m'),
  REFRESH_TOKEN_SECRET: z
    .string()
    .min(32, 'REFRESH_TOKEN_SECRET must be at least 32 characters (256 bits)'),
  REFRESH_TOKEN_EXPIRY: z.string().default('7d'),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),
  PASSWORD_RESET_EXPIRY_MINUTES: z.coerce.number().int().min(5).max(60).default(15),
  EMAIL_PROVIDER: z
    .string()
    .optional()
    .transform((v) => {
      const normalized = (v || '').replace(/^["']|["']$/g, '').trim().toLowerCase()
      return normalized || (isProd ? 'brevo' : 'smtp')
    })
    .pipe(z.enum(['smtp', 'brevo'])),
  BREVO_API_KEY: z
    .string()
    .optional()
    .default('')
    .transform((v) => v.replace(/^["']|["']$/g, '').trim()),
  BREVO_SENDER_EMAIL: z
    .string()
    .optional()
    .default('')
    .transform((v) => v.replace(/^["']|["']$/g, '').trim()),
  BREVO_SENDER_NAME: z
    .string()
    .optional()
    .default('PlanIt')
    .transform((v) => v.replace(/^["']|["']$/g, '').trim() || 'PlanIt'),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_USER: z
    .string()
    .optional()
    .default('')
    .transform((v) => {
      const cleaned = v.replace(/^["']|["']$/g, '').trim()
      // If formatted like "PlanIt user@domain.com", extract the email token
      const match = cleaned.match(/[^\s<>"]+@[^\s<>"]+/)
      return match ? match[0] : cleaned
    }),
  SMTP_PASS: z.string().optional().default(''),
  EMAIL_FROM: z.string().optional().default(''),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
    .default(isProd ? 'info' : 'debug'),
  TRUST_PROXY: z.string().optional().default('false'),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((i) => `${i.path.join('.')}: ${i.message}`)
    .join('; ')
  throw new Error(`Invalid environment configuration: ${issues}`)
}

if (parsed.data.ACCESS_TOKEN_SECRET === parsed.data.REFRESH_TOKEN_SECRET) {
  throw new Error('ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET must be distinct.')
}

export const env = {
  ...parsed.data,
  EMAIL_FROM:
    parsed.data.EMAIL_FROM ||
    (parsed.data.SMTP_USER
      ? `PlanIt <${parsed.data.SMTP_USER}>`
      : 'PlanIt <no-reply@planit.local>'),
  isProd: parsed.data.NODE_ENV === 'production',
  isDev: parsed.data.NODE_ENV === 'development',
  isTest: parsed.data.NODE_ENV === 'test',
  smtpConfigured: Boolean(
    parsed.data.SMTP_HOST && parsed.data.SMTP_USER && parsed.data.SMTP_PASS
  ),
  brevoConfigured: Boolean(
    parsed.data.BREVO_API_KEY && parsed.data.BREVO_SENDER_EMAIL
  ),
  emailConfigured:
    parsed.data.EMAIL_PROVIDER === 'brevo'
      ? Boolean(parsed.data.BREVO_API_KEY && parsed.data.BREVO_SENDER_EMAIL)
      : Boolean(
          parsed.data.SMTP_HOST &&
            parsed.data.SMTP_USER &&
            parsed.data.SMTP_PASS
        ),
}
