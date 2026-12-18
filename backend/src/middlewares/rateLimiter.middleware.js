import { rateLimit, ipKeyGenerator } from 'express-rate-limit'
import { env } from '../config/env.js'
import { logger } from '../config/logger.js'

// Note: In-memory store is used for single-instance deployment.
// When scaling horizontally across multiple instances, configure a shared Redis store.
function createLimiter({ windowMs, max, message, skipSuccessfulRequests = false }) {
  return rateLimit({
    windowMs,
    max: env.isTest ? max * 20 : max,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skipSuccessfulRequests,
    handler(req, res) {
      logger.warn(
        { requestId: req.id, path: req.originalUrl, method: req.method },
        'Rate limit exceeded'
      )
      res.status(429).json({
        success: false,
        statusCode: 429,
        message,
        errors: [],
        requestId: req.id || null,
      })
    },
  })
}

export const generalApiLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: 'Too many requests. Please slow down and try again shortly.',
})

export const registerLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'Too many registration attempts from this IP. Please try again later.',
})

export const loginIpLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true,
  message: 'Too many failed login attempts. Please wait 15 minutes and try again.',
})

export const forgotPasswordLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 3,
  message: 'Too many password reset requests. Please try again in 15 minutes.',
})

export const resetPasswordLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many password reset attempts. Please try again in 15 minutes.',
})

export const refreshLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many session refresh requests. Please try again shortly.',
})

export const changePasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isTest ? 100 : 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => {
    if (req.user?.id) {
      return `user:${req.user.id}`
    }
    return `ip:${ipKeyGenerator(req.ip || '')}`
  },
  handler(req, res) {
    logger.warn(
      { requestId: req.id, userId: req.user?.id || null },
      'Password change rate limit exceeded'
    )
    res.status(429).json({
      success: false,
      statusCode: 429,
      message: 'Too many password change attempts. Please try again in 15 minutes.',
      errors: [],
      requestId: req.id || null,
    })
  },
})

export const teamInvitationSendLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: env.isTest ? 200 : 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => {
    const ipPart = ipKeyGenerator(req.ip || '')
    if (req.user?.id) {
      return `invite:${req.user.id}:${req.params?.projectId || 'global'}`
    }
    return `invite:${ipPart}`
  },
  handler(req, res) {
    logger.warn(
      { requestId: req.id, userId: req.user?.id || null },
      'Team invitation rate limit exceeded'
    )
    res.status(429).json({
      success: false,
      statusCode: 429,
      message: 'Too many invitations sent. Please wait before sending more.',
      errors: [],
      requestId: req.id || null,
    })
  },
})

export const teamInvitationActionLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many invitation requests. Please try again shortly.',
})
