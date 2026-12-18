import { Router } from 'express'
import { getDBStatus } from '../config/db.js'
import { ApiResponse } from '../utils/ApiResponse.js'

const router = Router()

router.get('/', (_req, res) => {
  const db = getDBStatus()
  const ready = db.readyState === 1
  const statusCode = ready ? 200 : 503

  res.status(statusCode).json(
    new ApiResponse(
      statusCode,
      {
        status: ready ? 'ok' : 'degraded',
        database: db.state,
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
      },
      ready ? 'PlanIt API is healthy' : 'Database connection unavailable'
    )
  )
})

export default router
