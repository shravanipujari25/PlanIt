import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware.js'
import { getAnalytics } from '../controllers/analytics.controller.js'

const router = Router()

router.use(requireAuth)
router.get('/', getAnalytics)

export default router
