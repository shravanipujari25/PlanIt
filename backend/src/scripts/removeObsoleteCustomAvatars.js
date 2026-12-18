import { connectDB, closeDB } from '../config/db.js'
import { logger } from '../config/logger.js'
import { User } from '../models/user.model.js'

/**
 * Explicit, non-destructive migration to remove obsolete custom photo fields
 * (profilePicture / customAvatarUrl) from existing User documents without
 * modifying any other user data.
 */
async function run() {
  try {
    await connectDB()
    const result = await User.updateMany(
      {
        $or: [
          { profilePicture: { $exists: true } },
          { customAvatarUrl: { $exists: true } },
        ],
      },
      {
        $unset: { profilePicture: '', customAvatarUrl: '' },
      }
    )
    logger.info(
      { matchedCount: result.matchedCount, modifiedCount: result.modifiedCount },
      'Removed obsolete custom photo fields from user documents'
    )
  } catch (err) {
    logger.error({ err: err.message }, 'Migration failed')
    process.exitCode = 1
  } finally {
    await closeDB()
  }
}

run()
