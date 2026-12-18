import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { logger } from '../config/logger.js'
import { RefreshSession } from '../models/refreshSession.model.js'
import { ApiError } from '../utils/ApiError.js'

const JWT_ISSUER = 'planit-api'
const JWT_AUDIENCE = 'planit-web'
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000
const ABSOLUTE_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000

export function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex')
}

export function signAccessToken({ userId, sessionId }) {
  return jwt.sign(
    { sid: sessionId, type: 'access' },
    env.ACCESS_TOKEN_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: env.ACCESS_TOKEN_EXPIRY,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      subject: String(userId),
    }
  )
}

export function verifyAccessToken(token) {
  const decoded = jwt.verify(token, env.ACCESS_TOKEN_SECRET, {
    algorithms: ['HS256'],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  })
  if (decoded.type !== 'access' || !decoded.sub || !decoded.sid) {
    throw new ApiError(401, 'Invalid access token')
  }
  return decoded
}

function signRefreshToken({ userId, sessionId, tokenFamilyId }) {
  return jwt.sign(
    {
      sid: sessionId,
      fid: tokenFamilyId,
      type: 'refresh',
      jti: crypto.randomUUID(),
    },
    env.REFRESH_TOKEN_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: env.REFRESH_TOKEN_EXPIRY,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      subject: String(userId),
    }
  )
}

export function verifyRefreshTokenJwt(token) {
  const decoded = jwt.verify(token, env.REFRESH_TOKEN_SECRET, {
    algorithms: ['HS256'],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  })
  if (decoded.type !== 'refresh' || !decoded.sub || !decoded.sid || !decoded.fid) {
    throw new ApiError(401, 'Invalid refresh token')
  }
  return decoded
}

export async function createSessionTokens(userId) {
  const sessionId = crypto.randomUUID()
  const tokenFamilyId = crypto.randomUUID()
  const now = new Date()
  const expiresAt = new Date(now.getTime() + REFRESH_TTL_MS)
  const absoluteExpiresAt = new Date(now.getTime() + ABSOLUTE_SESSION_TTL_MS)

  const refreshToken = signRefreshToken({ userId, sessionId, tokenFamilyId })
  const tokenHash = hashToken(refreshToken)

  await RefreshSession.create({
    userId,
    sessionId,
    tokenHash,
    tokenFamilyId,
    expiresAt,
    absoluteExpiresAt,
    lastUsedAt: now,
  })

  const accessToken = signAccessToken({ userId, sessionId })
  return { accessToken, refreshToken, sessionId }
}

export async function rotateRefreshToken(rawRefreshToken) {
  if (!rawRefreshToken) {
    throw new ApiError(401, 'Refresh token is required')
  }

  let decoded
  try {
    decoded = verifyRefreshTokenJwt(rawRefreshToken)
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token')
  }

  const presentedHash = hashToken(rawRefreshToken)
  const now = new Date()

  // Pre-generate replacement token so rotation can be recorded atomically
  const nextRefreshToken = signRefreshToken({
    userId: decoded.sub,
    sessionId: decoded.sid,
    tokenFamilyId: decoded.fid,
  })
  const nextHash = hashToken(nextRefreshToken)

  // Atomic conditional update prevents concurrent double-consumption
  const consumed = await RefreshSession.findOneAndUpdate(
    {
      tokenHash: presentedHash,
      revokedAt: null,
      expiresAt: { $gt: now },
      absoluteExpiresAt: { $gt: now },
    },
    {
      $set: {
        revokedAt: now,
        replacedByTokenHash: nextHash,
        lastUsedAt: now,
      },
    },
    { new: false }
  )

  if (!consumed) {
    // Check whether this token was already consumed/revoked (reuse detection)
    const existing = await RefreshSession.findOne({ tokenHash: presentedHash })
    if (existing) {
      await RefreshSession.updateMany(
        { tokenFamilyId: existing.tokenFamilyId, revokedAt: null },
        { $set: { revokedAt: now } }
      )
      logger.warn(
        { userId: String(existing.userId), sessionId: existing.sessionId },
        'Refresh token reuse detected; revoked entire token family'
      )
    }
    throw new ApiError(401, 'Session expired or revoked. Please sign in again.')
  }

  const nextExpiresAt = new Date(
    Math.min(
      now.getTime() + REFRESH_TTL_MS,
      consumed.absoluteExpiresAt.getTime()
    )
  )

  await RefreshSession.create({
    userId: consumed.userId,
    sessionId: consumed.sessionId,
    tokenHash: nextHash,
    tokenFamilyId: consumed.tokenFamilyId,
    expiresAt: nextExpiresAt,
    absoluteExpiresAt: consumed.absoluteExpiresAt,
    lastUsedAt: now,
  })

  const accessToken = signAccessToken({
    userId: consumed.userId,
    sessionId: consumed.sessionId,
  })

  logger.info(
    { userId: String(consumed.userId), sessionId: consumed.sessionId },
    'Refresh token rotated'
  )

  return {
    userId: consumed.userId,
    sessionId: consumed.sessionId,
    accessToken,
    refreshToken: nextRefreshToken,
  }
}

export async function revokeSessionByRefreshToken(rawRefreshToken) {
  if (!rawRefreshToken) return
  const tokenHash = hashToken(rawRefreshToken)
  const doc = await RefreshSession.findOne({ tokenHash })
  if (!doc) return

  await RefreshSession.updateMany(
    { tokenFamilyId: doc.tokenFamilyId, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  )
  logger.info(
    { userId: String(doc.userId), sessionId: doc.sessionId },
    'Session revoked'
  )
}

export async function revokeAllUserSessions(userId) {
  await RefreshSession.updateMany(
    { userId, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  )
  logger.info({ userId: String(userId) }, 'All user sessions revoked')
}
