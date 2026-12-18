import { Router } from 'express'
import * as userController from '../controllers/user.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'
import { validateBody } from '../middlewares/validate.middleware.js'
import { verifySameOriginCsrf } from '../middlewares/csrf.middleware.js'
import { changePasswordLimiter } from '../middlewares/rateLimiter.middleware.js'
import {
  updateProfileSchema,
  updateAvatarSchema,
  changePasswordSchema,
} from '../validators/user.validator.js'

const router = Router()

router.use(requireAuth)

router.get('/me', userController.getMe)

router.patch(
  '/me',
  validateBody(updateProfileSchema),
  userController.updateProfile
)

router.patch(
  '/me/avatar',
  validateBody(updateAvatarSchema),
  userController.updateAvatar
)

router.patch(
  '/me/password',
  verifySameOriginCsrf,
  changePasswordLimiter,
  validateBody(changePasswordSchema),
  userController.changePassword
)

export default router
