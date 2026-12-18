import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import * as focusService from '../services/focus.service.js'
import { evaluateUserAchievements } from '../services/achievement.service.js'

export const start = asyncHandler(async (req, res) => {
  const session = await focusService.startFocusSession(
    req.user.id,
    req.validatedBody
  )
  res
    .status(201)
    .json(new ApiResponse(201, { session }, 'Focus session started'))
})

export const getActive = asyncHandler(async (req, res) => {
  const timezone = req.query.timezone || 'UTC'
  const data = await focusService.getActiveFocusSession(
    req.user.id,
    timezone,
    evaluateUserAchievements
  )
  res
    .status(200)
    .json(new ApiResponse(200, data, 'Active focus session checked'))
})

export const pause = asyncHandler(async (req, res) => {
  const session = await focusService.pauseFocusSession(
    req.user.id,
    req.params.sessionId
  )
  res.status(200).json(new ApiResponse(200, { session }, 'Focus session paused'))
})

export const resume = asyncHandler(async (req, res) => {
  const session = await focusService.resumeFocusSession(
    req.user.id,
    req.params.sessionId
  )
  res
    .status(200)
    .json(new ApiResponse(200, { session }, 'Focus session resumed'))
})

export const complete = asyncHandler(async (req, res) => {
  const timezone = req.query.timezone || 'UTC'
  const data = await focusService.completeFocusSession(
    req.user.id,
    req.params.sessionId,
    timezone,
    evaluateUserAchievements
  )
  res
    .status(200)
    .json(new ApiResponse(200, data, 'Focus session completed'))
})

export const cancel = asyncHandler(async (req, res) => {
  const session = await focusService.cancelFocusSession(
    req.user.id,
    req.params.sessionId
  )
  res
    .status(200)
    .json(new ApiResponse(200, { session }, 'Focus session cancelled'))
})

export const history = asyncHandler(async (req, res) => {
  const data = await focusService.listFocusHistory(
    req.user.id,
    req.validatedQuery
  )
  res.status(200).json(new ApiResponse(200, data, 'Focus history retrieved'))
})

export const collection = asyncHandler(async (req, res) => {
  const data = await focusService.getCoffeeCollection(req.user.id)
  res
    .status(200)
    .json(new ApiResponse(200, data, 'Coffee collection retrieved'))
})
