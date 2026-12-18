import { Task } from '../models/task.model.js'
import { CalendarEvent } from '../models/calendarEvent.model.js'
import { TeamTask } from '../models/teamTask.model.js'
import { TeamProject } from '../models/teamProject.model.js'
import { logger } from '../config/logger.js'
import * as notificationService from '../services/notification.service.js'

const BATCH_LIMIT = 200
const SCHEDULER_INTERVAL_MS = 60 * 1000

let timerId = null
let cycleInProgress = false

/**
 * Runs one bounded, concurrency-safe reminder cycle.
 * Accepts an explicit `now` Date for deterministic automated testing.
 */
export async function runReminderCycle(now = new Date()) {
  if (cycleInProgress) {
    return { skipped: true }
  }
  cycleInProgress = true

  const stats = {
    tasksChecked: 0,
    eventsChecked: 0,
    teamTasksChecked: 0,
    notificationsCreated: 0,
  }

  try {
    const in1h = new Date(now.getTime() + 60 * 60 * 1000)
    const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000)
    const in35m = new Date(now.getTime() + 35 * 60 * 1000)

    // 1. Eligible pending personal tasks (non-archived, with deadline <= 24h)
    const tasks = await Task.find({
      status: 'pending',
      archived: false,
      dueDate: { $ne: null, $lte: in24h },
    })
      .select('_id userId title dueDate')
      .limit(BATCH_LIMIT)
      .lean()

    stats.tasksChecked = tasks.length
    for (const task of tasks) {
      const due = new Date(task.dueDate)
      let created = null
      if (due <= now) {
        // Only send overdue alert (avoids spamming 24h + 1h + overdue after downtime)
        created = await notificationService.notifyOverdueTask({
          userId: task.userId,
          task,
        })
      } else if (due <= in1h) {
        created = await notificationService.notifyTaskDeadline({
          userId: task.userId,
          task,
          windowType: '1h',
        })
      } else {
        created = await notificationService.notifyTaskDeadline({
          userId: task.userId,
          task,
          windowType: '24h',
        })
      }
      if (created) stats.notificationsCreated += 1
    }

    // 2. Upcoming personal calendar events (~30m window)
    const events = await CalendarEvent.find({
      startTime: { $ne: null, $gte: now, $lte: in35m },
    })
      .select('_id userId title date startTime')
      .limit(BATCH_LIMIT)
      .lean()

    stats.eventsChecked = events.length
    for (const event of events) {
      const created = await notificationService.notifyCalendarEvent({
        userId: event.userId,
        event,
      })
      if (created) stats.notificationsCreated += 1
    }

    // 3. Assigned team tasks entering 24h deadline window
    const teamTasks = await TeamTask.find({
      status: { $ne: 'completed' },
      assignedTo: { $ne: null },
      dueDate: { $gte: now, $lte: in24h },
    })
      .select('_id projectId assignedTo title dueDate')
      .limit(BATCH_LIMIT)
      .lean()

    stats.teamTasksChecked = teamTasks.length
    if (teamTasks.length > 0) {
      const projectIds = [...new Set(teamTasks.map((t) => t.projectId))]
      const projects = await TeamProject.find({
        _id: { $in: projectIds },
        status: 'active',
      })
        .select('_id name')
        .lean()
      const projectMap = new Map(projects.map((p) => [String(p._id), p.name]))

      for (const tt of teamTasks) {
        const projectName = projectMap.get(String(tt.projectId))
        if (!projectName) continue
        const created = await notificationService.notifyTeamTaskDeadline({
          assigneeId: tt.assignedTo,
          projectId: tt.projectId,
          projectName,
          task: tt,
        })
        if (created) stats.notificationsCreated += 1
      }
    }

    logger.debug(stats, 'Reminder scheduler cycle completed')
    return stats
  } catch (err) {
    logger.error({ err: err.message }, 'Reminder scheduler cycle failed')
    return { ...stats, error: err.message }
  } finally {
    cycleInProgress = false
  }
}

export function startReminderScheduler() {
  if (timerId) return
  // Run startup reconciliation for reminders missed during downtime
  void runReminderCycle(new Date())
  timerId = setInterval(() => {
    void runReminderCycle(new Date())
  }, SCHEDULER_INTERVAL_MS)
  timerId.unref?.()
  logger.info('Reminder scheduler started (60s interval)')
}

export function stopReminderScheduler() {
  if (timerId) {
    clearInterval(timerId)
    timerId = null
    logger.info('Reminder scheduler stopped')
  }
}
