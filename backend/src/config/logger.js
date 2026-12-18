import crypto from 'node:crypto'
import pino from 'pino'
import pinoHttp from 'pino-http'
import { env } from './env.js'

const REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'res.headers["set-cookie"]',
  '*.password',
  '*.confirmPassword',
  '*.currentPassword',
  '*.newPassword',
  '*.accessToken',
  '*.refreshToken',
  '*.token',
  '*.resetUrl',
  '*.SMTP_PASS',
  '*.BREVO_API_KEY',
  '*.apiKey',
  '*.MONGODB_URI',
  '*.ACCESS_TOKEN_SECRET',
  '*.REFRESH_TOKEN_SECRET',
]

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: REDACT_PATHS,
    censor: '[REDACTED]',
  },
  ...(env.isDev
    ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:HH:MM:ss',
            ignore: 'pid,hostname',
          },
        },
      }
    : {}),
})

export const httpLogger = pinoHttp({
  logger,
  genReqId(req, res) {
    const existing = req.headers['x-request-id']
    const id =
      typeof existing === 'string' && existing.length <= 64
        ? existing
        : crypto.randomUUID()
    res.setHeader('X-Request-ID', id)
    return id
  },
  autoLogging: {
    ignore(req) {
      // Avoid noisy logs for static assets and Vite HMR
      return (
        !req.url.startsWith('/api') ||
        req.url.startsWith('/@vite') ||
        req.url.startsWith('/src/')
      )
    },
  },
  customLogLevel(_req, res, err) {
    if (err || res.statusCode >= 500) return 'error'
    if (res.statusCode >= 400) return 'warn'
    return 'info'
  },
  serializers: {
    req(req) {
      return {
        id: req.id,
        method: req.method,
        url: req.url?.split('?')[0],
      }
    },
    res(res) {
      return {
        statusCode: res.statusCode,
      }
    },
  },
})
