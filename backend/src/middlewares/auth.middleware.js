import mongoose from 'mongoose'
import { User } from '../models/user.model.js'
import { RefreshSession } from '../models/refreshSession.model.js'
import { verifyAccessToken } from '../services/token.service.js'
import { sanitizeUser } from '../services/auth.service.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

/**
 * Authenticates Bearer JWT access tokens and verifies that the associated
 * RefreshSession remains active so logged-out or revoked sessions are
 * immediately denied. (Trade-off: 1 indexed DB lookup per protected request.)
 */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required')
  }

  const token = authHeader.slice(7).trim()
  if (!token) {
    throw new ApiError(401, 'Authentication required')
  }

  const decoded = verifyAccessToken(token)
  if (!mongoose.Types.ObjectId.isValid(decoded.sub)) {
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

  if (!user || !activeSession) {
    throw new ApiError(401, 'Session is invalid or has been revoked')
  }

  if (user.passwordChangedAt && decoded.iat) {
    const changedAtSec = Math.floor(user.passwordChangedAt.getTime() / 1000)
    if (decoded.iat < changedAtSec) {
      throw new ApiError(401, 'Session invalidated by recent password change')
    }
  }

  req.user = sanitizeUser(user)
  req.sessionId = decoded.sid
  next()
})
