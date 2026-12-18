import { env } from '../config/env.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import * as userService from '../services/user.service.js'

const REFRESH_COOKIE_NAME = 'planit_rt'

export const getMe = asyncHandler(async (req, res) => {
  const user = await userService.getUserProfile(req.user.id)
  res.setHeader('Cache-Control', 'no-store')
  res
    .status(200)
    .json(new ApiResponse(200, { user }, 'User profile retrieved'))
})

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateUserProfile(req.user.id, req.validatedBody)
  res
    .status(200)
    .json(new ApiResponse(200, { user }, 'Profile updated successfully'))
})

export const updateAvatar = asyncHandler(async (req, res) => {
  const user = await userService.updateUserAvatar(req.user.id, req.validatedBody)
  res
    .status(200)
    .json(new ApiResponse(200, { user }, 'Character avatar updated'))
})

export const changePassword = asyncHandler(async (req, res) => {
  await userService.changeUserPassword(req.user.id, req.validatedBody)

  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'strict',
    path: '/api/auth',
  })
  res.setHeader('Cache-Control', 'no-store')

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        null,
        'Password updated. You have been signed out of all devices; please sign in again.'
      )
    )
})
