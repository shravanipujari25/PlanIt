import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware.js'
import { getAchievements } from '../controllers/garden.controller.js'

const router = Router()

router.use(requireAuth)
router.get('/', getAchievements)

export default router
