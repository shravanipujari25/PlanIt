import { logger } from '../config/logger.js'
import { User } from '../models/user.model.js'
import { PasswordResetToken } from '../models/passwordResetToken.model.js'
import { ApiError } from '../utils/ApiError.js'
import { getCurrentUser, sanitizeUser } from './auth.service.js'
import { hashPassword, verifyPassword } from './password.service.js'
import { revokeAllUserSessions } from './token.service.js'
import { sendPasswordChangedEmail } from './email.service.js'
import * as notificationService from './notification.service.js'

const SAFE_PROFILE_PROJECTION = 'fullName email avatarId createdAt updatedAt'

export async function getUserProfile(userId) {
  return getCurrentUser(userId)
}

export async function updateUserProfile(userId, { fullName }) {
  const updated = await User.findByIdAndUpdate(
    userId,
    { $set: { fullName: fullName.trim() } },
    {
      new: true,
      runValidators: true,
      projection: SAFE_PROFILE_PROJECTION,
    }
  )

  if (!updated) {
    throw new ApiError(404, 'User account not found')
  }

  logger.info({ userId: String(userId) }, 'Profile updated')
  return sanitizeUser(updated)
}

export async function updateUserAvatar(userId, { avatarId }) {
  const updated = await User.findByIdAndUpdate(
    userId,
    { $set: { avatarId } },
    {
      new: true,
      runValidators: true,
      projection: SAFE_PROFILE_PROJECTION,
    }
  )

  if (!updated) {
    throw new ApiError(404, 'User account not found')
  }

  logger.info({ userId: String(userId), avatarId }, 'Character avatar changed')
  return sanitizeUser(updated)
}

export async function changeUserPassword(
  userId,
  { currentPassword, newPassword }
) {
  const user = await User.findById(userId).select('+password')
  if (!user) {
    throw new ApiError(404, 'User account not found')
  }

  const isCurrentValid = await verifyPassword(currentPassword, user.password)
  if (!isCurrentValid) {
    logger.warn(
      { userId: String(userId) },
      'Password change failed: incorrect current password'
    )
    throw new ApiError(403, 'Current password is incorrect')
  }

  if (currentPassword === newPassword) {
    throw new ApiError(
      400,
      'New password must be different from your current password'
    )
  }

  const newHash = await hashPassword(newPassword)
  const now = new Date()

  // Atomic check on prior password hash prevents concurrent stale updates
  const updated = await User.findOneAndUpdate(
    { _id: user._id, password: user.password },
    { $set: { password: newHash, passwordChangedAt: now } },
    { new: true }
  )

  if (!updated) {
    throw new ApiError(409, 'Password was updated concurrently; please try again')
  }

  await revokeAllUserSessions(user._id)
  await notificationService.notifyPasswordChanged({
    userId: user._id,
    isReset: false,
  })
  await PasswordResetToken.updateMany(
    { userId: user._id, usedAt: null },
    { $set: { usedAt: now } }
  )

  logger.info(
    { userId: String(user._id) },
    'Password change succeeded; sessions revoked'
  )

  // Notification failure must never undo a successful password change
  await sendPasswordChangedEmail({
    to: user.email,
    fullName: user.fullName,
    changedAt: now,
  }).catch(() => {})
}
