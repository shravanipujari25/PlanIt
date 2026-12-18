import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import {
  getGardenState,
  getAchievementHistory,
} from '../services/achievement.service.js'

export const getGarden = asyncHandler(async (req, res) => {
  const timezone = req.query.timezone || 'UTC'
  const data = await getGardenState(req.user.id, timezone)
  res.status(200).json(new ApiResponse(200, data, 'Productivity garden retrieved'))
})

export const getAchievements = asyncHandler(async (req, res) => {
  const achievements = await getAchievementHistory(req.user.id)
  res
    .status(200)
    .json(new ApiResponse(200, { achievements }, 'Achievements retrieved'))
})
