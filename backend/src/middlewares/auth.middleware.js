import mongoose from 'mongoose'
import { User } from '../models/user.model.js'
import { RefreshSession } from '../models/refreshSession.model.js'
import { verifyAccessToken } from '../services/token.service.js'
import { sanitizeUser } from '../services/auth.service.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { logger } from '../config/logger.js'

/**
 * Authenticates Bearer JWT access tokens and verifies that the associated
 * RefreshSession remains active so logged-out or revoked sessions are
 * immediately denied.
 */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) {
    logger.debug(
      { authCode: 'AUTH_HEADER_MISSING', path: req.originalUrl },
      'Authentication rejected'
    )
    throw new ApiError(401, 'Authentication required')
  }

  const token = authHeader.slice(7).trim()
  if (!token) {
    logger.debug(
      { authCode: 'AUTH_HEADER_MISSING', path: req.originalUrl },
      'Authentication rejected'
    )
    throw new ApiError(401, 'Authentication required')
  }

  let decoded
  try {
    decoded = verifyAccessToken(token)
  } catch (err) {
    const authCode =
      err?.name === 'TokenExpiredError'
        ? 'ACCESS_TOKEN_EXPIRED'
        : 'ACCESS_TOKEN_INVALID'
    logger.debug(
      { authCode, path: req.originalUrl },
      'Access token verification failed'
    )
    throw new ApiError(401, 'Invalid or expired access token')
  }

  if (!mongoose.Types.ObjectId.isValid(decoded.sub)) {
    logger.debug(
      { authCode: 'ACCESS_TOKEN_INVALID', path: req.originalUrl },
      'Invalid token subject'
    )
    throw new ApiError(401, 'Invalid authentication token')
  }

  const now = new Date()
  const [user, activeSession] = await Promise.all([
    User.findById(decoded.sub),
    RefreshSession.findOne({
      userId: decoded.sub,
      sessionId: decoded.sid,
      revokedAt: null,
      expiresAt: { $gt: now },
      absoluteExpiresAt: { $gt: now },
    }).lean(),
  ])

  if (!user) {
    logger.warn(
      { authCode: 'SESSION_NOT_FOUND', userId: String(decoded.sub) },
      'Authenticated user record not found'
    )
    throw new ApiError(401, 'Session is invalid or has been revoked')
  }

  if (!activeSession) {
    const latestSession = await RefreshSession.findOne({
      userId: decoded.sub,
      sessionId: decoded.sid,
    })
      .sort({ createdAt: -1 })
      .select('revokedAt expiresAt absoluteExpiresAt')
      .lean()

    let authCode = 'SESSION_NOT_FOUND'
    if (latestSession) {
      if (latestSession.revokedAt) {
        authCode = 'SESSION_REVOKED'
      } else if (
        latestSession.expiresAt <= now ||
        latestSession.absoluteExpiresAt <= now
      ) {
        authCode = 'SESSION_EXPIRED'
      }
    }

    logger.debug(
      {
        authCode,
        userId: String(decoded.sub),
        sessionId: decoded.sid,
        path: req.originalUrl,
      },
      'Active session verification failed'
    )
    throw new ApiError(401, 'Session is invalid or has been revoked')
  }

  if (user.passwordChangedAt && decoded.iat) {
    const changedAtSec = Math.floor(user.passwordChangedAt.getTime() / 1000)
    if (decoded.iat < changedAtSec) {
      logger.debug(
        { authCode: 'SESSION_REVOKED', userId: String(decoded.sub) },
        'Token issued before password change'
      )
      throw new ApiError(401, 'Session invalidated by recent password change')
    }
  }

  req.user = sanitizeUser(user)
  req.sessionId = decoded.sid
  next()
})
