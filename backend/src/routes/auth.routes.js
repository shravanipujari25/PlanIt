import { Router } from 'express'
import * as authController from '../controllers/auth.controller.js'
import { validateBody } from '../middlewares/validate.middleware.js'
import { requireAuth } from '../middlewares/auth.middleware.js'
import { verifySameOriginCsrf } from '../middlewares/csrf.middleware.js'
import {
  registerLimiter,
  loginIpLimiter,
  forgotPasswordLimiter,
  resetPasswordLimiter,
  refreshLimiter,
} from '../middlewares/rateLimiter.middleware.js'
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../validators/auth.validator.js'

const router = Router()

router.post(
  '/register',
  registerLimiter,
  validateBody(registerSchema),
  authController.register
)

router.post(
  '/login',
  loginIpLimiter,
  validateBody(loginSchema),
  authController.login
)

router.post(
  '/refresh',
  refreshLimiter,
  verifySameOriginCsrf,
  authController.refresh
)

router.post('/logout', verifySameOriginCsrf, authController.logout)

router.get('/me', requireAuth, authController.getMe)

router.post(
  '/forgot-password',
  forgotPasswordLimiter,
  validateBody(forgotPasswordSchema),
  authController.forgotPassword
)

router.post(
  '/reset-password',
  resetPasswordLimiter,
  validateBody(resetPasswordSchema),
  authController.resetPassword
)

export default router
