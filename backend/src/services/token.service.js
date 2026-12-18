import crypto from 'node:crypto'
import mongoose from 'mongoose'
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
    logger.debug({ authCode: 'REFRESH_COOKIE_MISSING' }, 'Refresh token missing')
    throw new ApiError(401, 'Refresh token is required')
  }

  let decoded
  try {
    decoded = verifyRefreshTokenJwt(rawRefreshToken)
  } catch {
    logger.debug({ authCode: 'REFRESH_TOKEN_INVALID' }, 'Refresh JWT invalid')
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

  let rotatedResult = null
  let reuseDetectedFor = null

  const dbSession = await mongoose.startSession()
  try {
    await dbSession.withTransaction(async () => {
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
        { new: false, session: dbSession }
      )

      if (!consumed) {
        const existing = await RefreshSession.findOne({
          tokenHash: presentedHash,
        }).session(dbSession)

        if (existing) {
          await RefreshSession.updateMany(
            { tokenFamilyId: existing.tokenFamilyId, revokedAt: null },
            { $set: { revokedAt: now } },
            { session: dbSession }
          )
          reuseDetectedFor = {
            userId: String(existing.userId),
            sessionId: existing.sessionId,
          }
        }
        return
      }

      const nextExpiresAt = new Date(
        Math.min(
          now.getTime() + REFRESH_TTL_MS,
          consumed.absoluteExpiresAt.getTime()
        )
      )

      await RefreshSession.create(
        [
          {
            userId: consumed.userId,
            sessionId: consumed.sessionId,
            tokenHash: nextHash,
            tokenFamilyId: consumed.tokenFamilyId,
            expiresAt: nextExpiresAt,
            absoluteExpiresAt: consumed.absoluteExpiresAt,
            lastUsedAt: now,
          },
        ],
        { session: dbSession }
      )

      rotatedResult = {
        userId: consumed.userId,
        sessionId: consumed.sessionId,
      }
    })
  } catch (err) {
    // Fallback for standalone MongoDB without replica set: insert replacement before revoking old
    if (/Transaction numbers are only allowed|replica set/i.test(err.message)) {
      const existingActive = await RefreshSession.findOne({
        tokenHash: presentedHash,
        revokedAt: null,
        expiresAt: { $gt: now },
        absoluteExpiresAt: { $gt: now },
      }).lean()

      if (!existingActive) {
        const existing = await RefreshSession.findOne({
          tokenHash: presentedHash,
        }).lean()
        if (existing) {
          await RefreshSession.updateMany(
            { tokenFamilyId: existing.tokenFamilyId, revokedAt: null },
            { $set: { revokedAt: now } }
          )
          logger.warn(
            {
              authCode: 'REFRESH_TOKEN_REUSE_DETECTED',
              userId: String(existing.userId),
              sessionId: existing.sessionId,
            },
            'Refresh token reuse detected; revoked entire token family'
          )
        }
        throw new ApiError(401, 'Session expired or revoked. Please sign in again.')
      }

      const nextExpiresAt = new Date(
        Math.min(
          now.getTime() + REFRESH_TTL_MS,
          new Date(existingActive.absoluteExpiresAt).getTime()
        )
      )

      // Create replacement first so requireAuth always sees an active session during rotation
      const replacementDoc = await RefreshSession.create({
        userId: existingActive.userId,
        sessionId: existingActive.sessionId,
        tokenHash: nextHash,
        tokenFamilyId: existingActive.tokenFamilyId,
        expiresAt: nextExpiresAt,
        absoluteExpiresAt: existingActive.absoluteExpiresAt,
        lastUsedAt: now,
      })

      const consumed = await RefreshSession.findOneAndUpdate(
        {
          _id: existingActive._id,
          tokenHash: presentedHash,
          revokedAt: null,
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
        // Concurrent request won; remove orphaned replacement
        await RefreshSession.deleteOne({ _id: replacementDoc._id }).catch(() => {})
        throw new ApiError(401, 'Session expired or revoked. Please sign in again.')
      }

      rotatedResult = {
        userId: consumed.userId,
        sessionId: consumed.sessionId,
      }
    } else {
      throw err
    }
  } finally {
    await dbSession.endSession()
  }

  if (reuseDetectedFor) {
    logger.warn(
      {
        authCode: 'REFRESH_TOKEN_REUSE_DETECTED',
        ...reuseDetectedFor,
      },
      'Refresh token reuse detected; revoked entire token family'
    )
    throw new ApiError(401, 'Session expired or revoked. Please sign in again.')
  }

  if (!rotatedResult) {
    logger.debug({ authCode: 'SESSION_EXPIRED' }, 'Refresh session not found or expired')
    throw new ApiError(401, 'Session expired or revoked. Please sign in again.')
  }

  const accessToken = signAccessToken({
    userId: rotatedResult.userId,
    sessionId: rotatedResult.sessionId,
  })

  logger.info(
    { userId: String(rotatedResult.userId), sessionId: rotatedResult.sessionId },
    'Refresh token rotated'
  )

  return {
    userId: rotatedResult.userId,
    sessionId: rotatedResult.sessionId,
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
