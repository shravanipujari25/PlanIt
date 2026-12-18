import { connectDB, closeDB } from '../config/db.js'
import { logger } from '../config/logger.js'
import { User } from '../models/user.model.js'
import { ALLOWED_AVATAR_IDS, DEFAULT_AVATAR_ID } from '../constants/avatars.js'

const isDryRun = process.argv.includes('--dry-run')

/**
 * Non-destructive, idempotent migration to remove obsolete custom photo fields
 * (`profilePicture`, `customAvatarUrl`) from existing User documents while
 * preserving valid `avatarId` values and defaulting missing/invalid ones to 'owl'.
 *
 * Usage:
 *   node backend/src/scripts/removeCustomProfilePictures.js --dry-run
 *   node backend/src/scripts/removeCustomProfilePictures.js
 */
async function run() {
  try {
    await connectDB()

    const query = {
      $or: [
        { profilePicture: { $exists: true } },
        { customAvatarUrl: { $exists: true } },
        { avatarId: { $nin: ALLOWED_AVATAR_IDS } },
        { avatarId: { $exists: false } },
      ],
    }

    const matchedCount = await User.countDocuments(query)

    if (isDryRun) {
      logger.info(
        { dryRun: true, matchedCount },
        'Dry-run complete: user documents eligible for custom photo cleanup'
      )
      return
    }

    // 1. Ensure missing or invalid avatarId values fall back to default 'owl'
    const avatarFixResult = await User.updateMany(
      {
        $or: [
          { avatarId: { $nin: ALLOWED_AVATAR_IDS } },
          { avatarId: { $exists: false } },
        ],
      },
      { $set: { avatarId: DEFAULT_AVATAR_ID } }
    )

    // 2. Unset obsolete custom profile picture fields without touching other data
    const unsetResult = await User.updateMany(
      {
        $or: [
          { profilePicture: { $exists: true } },
          { customAvatarUrl: { $exists: true } },
        ],
      },
      { $unset: { profilePicture: '', customAvatarUrl: '' } }
    )

    logger.info(
      {
        dryRun: false,
        matchedCount,
        avatarFixedCount: avatarFixResult.modifiedCount,
        photoFieldsRemovedCount: unsetResult.modifiedCount,
      },
      'Custom profile picture cleanup migration completed'
    )
  } catch (err) {
    logger.error({ err: err.message }, 'Custom profile picture migration failed')
    process.exitCode = 1
  } finally {
    await closeDB()
  }
}

run()
