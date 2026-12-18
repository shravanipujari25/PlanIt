import { connectDB, closeDB } from '../config/db.js'
import { logger } from '../config/logger.js'
import { User } from '../models/user.model.js'
import { RefreshSession } from '../models/refreshSession.model.js'
import { PasswordResetToken } from '../models/passwordResetToken.model.js'
import { Task } from '../models/task.model.js'
import { Activity } from '../models/activity.model.js'
import { CalendarEvent } from '../models/calendarEvent.model.js'
import { DiaryEntry } from '../models/diaryEntry.model.js'
import { FocusSession } from '../models/focusSession.model.js'
import { UserAchievement } from '../models/userAchievement.model.js'
import { TeamProject } from '../models/teamProject.model.js'
import { TeamMember } from '../models/teamMember.model.js'
import { TeamInvitation } from '../models/teamInvitation.model.js'
import { TeamTask } from '../models/teamTask.model.js'
import { TeamActivity } from '../models/teamActivity.model.js'
import { Notification } from '../models/notification.model.js'
import { NotificationPreference } from '../models/notificationPreference.model.js'

async function run() {
  try {
    await connectDB()
    await Promise.all([
      User.createIndexes(),
      RefreshSession.createIndexes(),
      PasswordResetToken.createIndexes(),
      Task.createIndexes(),
      Activity.createIndexes(),
      CalendarEvent.createIndexes(),
      DiaryEntry.createIndexes(),
      FocusSession.createIndexes(),
      UserAchievement.createIndexes(),
      TeamProject.createIndexes(),
      TeamMember.createIndexes(),
      TeamInvitation.createIndexes(),
      TeamTask.createIndexes(),
      TeamActivity.createIndexes(),
      Notification.createIndexes(),
      NotificationPreference.createIndexes(),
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
