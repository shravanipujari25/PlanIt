import crypto from 'node:crypto'
import { env } from '../config/env.js'
import { logger } from '../config/logger.js'
import { User } from '../models/user.model.js'
import { PasswordResetToken } from '../models/passwordResetToken.model.js'
import { ApiError } from '../utils/ApiError.js'
import {
  hashPassword,
  verifyPassword,
  dummyPasswordCompare,
} from './password.service.js'
import {
  createSessionTokens,
  rotateRefreshToken,
  revokeSessionByRefreshToken,
  revokeAllUserSessions,
  hashToken,
} from './token.service.js'
import {
  sendPasswordResetEmail,
  sendPasswordChangedEmail,
} from './email.service.js'

// Account-level brute-force protection (temporary sliding window, avoids permanent lockouts)
const loginAttemptMap = new Map()
const LOGIN_WINDOW_MS = 15 * 60 * 1000
const MAX_ACCOUNT_FAILURES = 8

const resetCooldownMap = new Map()
const RESET_COOLDOWN_MS = 60 * 1000

function checkAccountLoginThrottle(normalizedEmail) {
  const entry = loginAttemptMap.get(normalizedEmail)
  if (!entry) return
  if (Date.now() - entry.windowStart > LOGIN_WINDOW_MS) {
    loginAttemptMap.delete(normalizedEmail)
    return
  }
  if (entry.failures >= MAX_ACCOUNT_FAILURES) {
    throw new ApiError(
      429,
      'Too many failed login attempts. Please wait 15 minutes and try again.'
    )
  }
}

function recordAccountLoginFailure(normalizedEmail) {
  const now = Date.now()
  const entry = loginAttemptMap.get(normalizedEmail)
  if (!entry || now - entry.windowStart > LOGIN_WINDOW_MS) {
    loginAttemptMap.set(normalizedEmail, { failures: 1, windowStart: now })
  } else {
    entry.failures += 1
  }
}

function clearAccountLoginFailures(normalizedEmail) {
  loginAttemptMap.delete(normalizedEmail)
}

import { ALLOWED_AVATAR_IDS, DEFAULT_AVATAR_ID } from '../constants/avatars.js'

export function sanitizeUser(userDoc) {
  if (!userDoc) return null
  const avatarId = ALLOWED_AVATAR_IDS.includes(userDoc.avatarId)
    ? userDoc.avatarId
    : DEFAULT_AVATAR_ID

  return {
    id: String(userDoc._id),
    fullName: userDoc.fullName,
    email: userDoc.email,
    avatarId,
    memberSince: userDoc.createdAt
      ? new Date(userDoc.createdAt).toLocaleDateString('en-US', {
          month: 'short',
          year: 'numeric',
        })
      : null,
    createdAt: userDoc.createdAt || null,
    updatedAt: userDoc.updatedAt || null,
  }
}

export async function registerUser({ fullName, email, password }) {
  const normalizedEmail = email.trim().toLowerCase()

  const existing = await User.findOne({ email: normalizedEmail }).lean()
  if (existing) {
    throw new ApiError(409, 'Unable to create account with these details')
  }

  const passwordHash = await hashPassword(password)
  const created = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    password: passwordHash,
  })

  logger.info({ userId: String(created._id) }, 'User registered successfully')
  return sanitizeUser(created)
}

export async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase()
  checkAccountLoginThrottle(normalizedEmail)

  const user = await User.findOne({ email: normalizedEmail }).select('+password')
  if (!user) {
    await dummyPasswordCompare(password)
    recordAccountLoginFailure(normalizedEmail)
    logger.warn('Failed login attempt (unknown account)')
    throw new ApiError(401, 'Invalid email or password')
  }

  const passwordValid = await verifyPassword(password, user.password)
  if (!passwordValid) {
    recordAccountLoginFailure(normalizedEmail)
    logger.warn({ userId: String(user._id) }, 'Failed login attempt (bad password)')
    throw new ApiError(401, 'Invalid email or password')
  }

  clearAccountLoginFailures(normalizedEmail)
  user.lastLoginAt = new Date()
  await user.save()

  const { accessToken, refreshToken } = await createSessionTokens(user._id)
  logger.info({ userId: String(user._id) }, 'User signed in successfully')

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  }
}

export async function refreshUserSession(rawRefreshToken) {
  const { userId, accessToken, refreshToken } =
    await rotateRefreshToken(rawRefreshToken)

  const user = await User.findById(userId)
  if (!user) {
    throw new ApiError(401, 'Account no longer exists')
  }

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  }
}

export async function logoutUserSession(rawRefreshToken) {
  await revokeSessionByRefreshToken(rawRefreshToken)
}

export async function getCurrentUser(userId) {
  const user = await User.findById(userId)
  if (!user) {
    throw new ApiError(401, 'Authentication required')
  }
  return sanitizeUser(user)
}

export async function requestPasswordReset(email) {
  const normalizedEmail = email.trim().toLowerCase()
  const now = Date.now()
  const lastRequested = resetCooldownMap.get(normalizedEmail)

  if (lastRequested && now - lastRequested < RESET_COOLDOWN_MS) {
    logger.info('Password reset skipped due to 60s per-account cooldown')
    return { delivered: false, cooldown: true }
  }
  resetCooldownMap.set(normalizedEmail, now)

  const user = await User.findOne({ email: normalizedEmail })
  if (!user) {
    // Perform a tiny constant-ish work step to reduce timing discrepancies
    hashToken(crypto.randomBytes(32).toString('hex'))
    logger.info('Password reset requested for non-registered account')
    return { delivered: false }
  }

  // Invalidate prior unused reset tokens for this user
  await PasswordResetToken.updateMany(
    { userId: user._id, usedAt: null },
    { $set: { usedAt: new Date() } }
  )

  const rawToken = crypto.randomBytes(32).toString('hex')
  const tokenHash = hashToken(rawToken)
  const expiresAt = new Date(
    now + env.PASSWORD_RESET_EXPIRY_MINUTES * 60 * 1000
  )

  await PasswordResetToken.create({
    userId: user._id,
    tokenHash,
    expiresAt,
  })

  const baseAppUrl = env.APP_URL.replace(/\/+$/, '')
  const resetUrl = `${baseAppUrl}/reset-password?token=${encodeURIComponent(
    rawToken
  )}`

  const mailResult = await sendPasswordResetEmail({
    to: user.email,
    fullName: user.fullName,
    resetUrl,
  })

  logger.info(
    {
      userId: String(user._id),
      provider: env.EMAIL_PROVIDER,
      delivered: mailResult.delivered,
      reason: mailResult.reason || null,
    },
    'Password reset requested'
  )

  if (!env.emailConfigured) {
    throw new ApiError(
      503,
      'Password reset email delivery is not configured on this server.'
    )
  }

  return mailResult
}

export async function resetUserPassword({ token, password }) {
  const tokenHash = hashToken(token)
  const now = new Date()

  // Atomically consume the reset token exactly once
  const consumedToken = await PasswordResetToken.findOneAndUpdate(
    {
      tokenHash,
      usedAt: null,
      expiresAt: { $gt: now },
    },
    {
      $set: { usedAt: now },
    },
    { new: false }
  )

  if (!consumedToken) {
    throw new ApiError(400, 'Password reset link is invalid or has expired')
  }

  const user = await User.findById(consumedToken.userId)
  if (!user) {
    throw new ApiError(400, 'Account no longer exists')
  }

  user.password = await hashPassword(password)
  user.passwordChangedAt = now
  await user.save()

  // Invalidate any other outstanding reset tokens & revoke all active sessions
  await PasswordResetToken.updateMany(
    { userId: user._id, usedAt: null },
    { $set: { usedAt: now } }
  )
  await revokeAllUserSessions(user._id)

  await sendPasswordChangedEmail({
    to: user.email,
    fullName: user.fullName,
  })

  logger.info({ userId: String(user._id) }, 'Password reset completed')
}
