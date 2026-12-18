import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware.js'
import { getGarden } from '../controllers/garden.controller.js'

const router = Router()

router.use(requireAuth)
router.get('/', getGarden)

export default router
