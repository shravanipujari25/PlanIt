import { connectDB, closeDB } from '../config/db.js'
import { logger } from '../config/logger.js'
import { User } from '../models/user.model.js'
import { RefreshSession } from '../models/refreshSession.model.js'
import { PasswordResetToken } from '../models/passwordResetToken.model.js'

async function run() {
  try {
    await connectDB()
    await Promise.all([
      User.createIndexes(),
      RefreshSession.createIndexes(),
      PasswordResetToken.createIndexes(),
    ])
    logger.info('Database indexes created/verified successfully')
  } catch (err) {
    logger.error({ err: err.message }, 'Failed to synchronize database indexes')
    process.exitCode = 1
  } finally {
    await closeDB()
  }
}

run()
