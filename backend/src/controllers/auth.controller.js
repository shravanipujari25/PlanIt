import { env } from '../config/env.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import * as authService from '../services/auth.service.js'

const REFRESH_COOKIE_NAME = 'planit_rt'
const REFRESH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

function getRefreshCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'strict',
    path: '/api/auth',
    maxAge: REFRESH_COOKIE_MAX_AGE_MS,
  }
}

export const register = asyncHandler(async (req, res) => {
  const user = await authService.registerUser(req.validatedBody)
  res
    .status(201)
    .json(new ApiResponse(201, { user }, 'Account created successfully'))
})

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(
    req.validatedBody
  )

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions())
  res.setHeader('Cache-Control', 'no-store')

  res
    .status(200)
    .json(new ApiResponse(200, { user, accessToken }, 'Signed in successfully'))
})

export const refresh = asyncHandler(async (req, res) => {
  const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME]
  const { user, accessToken, refreshToken } =
    await authService.refreshUserSession(rawRefreshToken)

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions())
  res.setHeader('Cache-Control', 'no-store')

  res
    .status(200)
    .json(new ApiResponse(200, { user, accessToken }, 'Session refreshed'))
})

export const logout = asyncHandler(async (req, res) => {
  const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME]
  await authService.logoutUserSession(rawRefreshToken)

  res.clearCookie(REFRESH_COOKIE_NAME, {
    ...getRefreshCookieOptions(),
    maxAge: undefined,
  })
  res.setHeader('Cache-Control', 'no-store')

  res
    .status(200)
    .json(new ApiResponse(200, null, 'Signed out successfully'))
})

export const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id)
  res.setHeader('Cache-Control', 'no-store')
  res
    .status(200)
    .json(new ApiResponse(200, { user }, 'Authenticated user retrieved'))
})

export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.requestPasswordReset(req.validatedBody.email)
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        null,
        'If an account exists with this email, password reset instructions will be sent.'
      )
    )
})

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetUserPassword(req.validatedBody)
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        null,
        'Password updated successfully. Please sign in with your new password.'
      )
    )
})
