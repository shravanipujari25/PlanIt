import http from 'node:http'
import { env } from './config/env.js'
import { logger } from './config/logger.js'
import { connectDB, closeDB } from './config/db.js'
import { verifyMailerConnection } from './config/mailer.js'
import { createApp } from './app.js'
import {
  startReminderScheduler,
  stopReminderScheduler,
} from './jobs/reminder.job.js'
import { closeAllNotificationStreams } from './config/realtime.js'

let httpServer = null
let viteInstance = null
let shuttingDown = false

async function shutdown(signal, exitCode = 0) {
  if (shuttingDown) return
  shuttingDown = true
  logger.info({ signal }, 'Shutting down PlanIt server gracefully...')

  try {
    stopReminderScheduler()
    closeAllNotificationStreams()

    if (viteInstance) {
      await viteInstance.close()
      logger.info('Vite development middleware closed')
    }

    if (httpServer) {
      await new Promise((resolve) => {
        httpServer.close(() => resolve())
      })
      logger.info('HTTP server closed')
    }

    await closeDB()
  } catch (err) {
    logger.error({ err: err.message }, 'Error during graceful shutdown')
    exitCode = 1
  } finally {
    process.exit(exitCode)
  }
}

process.on('SIGINT', () => shutdown('SIGINT', 0))
process.on('SIGTERM', () => shutdown('SIGTERM', 0))
process.on('unhandledRejection', (reason) => {
  logger.error({ reason }, 'Unhandled promise rejection')
  shutdown('unhandledRejection', 1)
})
process.on('uncaughtException', (err) => {
  logger.error({ err: err.message }, 'Uncaught exception')
  shutdown('uncaughtException', 1)
})

async function startServer() {
  try {
    // Connect to MongoDB before accepting any HTTP traffic
    await connectDB()
    await verifyMailerConnection()
    startReminderScheduler()

    httpServer = http.createServer()
    const { app, viteServer } = await createApp({ httpServer })
    viteInstance = viteServer

    httpServer.on('request', app)

    await new Promise((resolve, reject) => {
      httpServer.once('error', reject)
      httpServer.listen(env.PORT, () => {
        logger.info(
          { port: env.PORT, env: env.NODE_ENV, url: env.APP_URL },
          `PlanIt single-server listening at http://localhost:${env.PORT}`
        )
        resolve()
      })
    })
  } catch (err) {
    logger.fatal({ err: err.message }, 'Failed to start PlanIt server')
    await closeDB().catch(() => {})
    process.exit(1)
  }
}

startServer()
