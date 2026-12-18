import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { getDashboardData } from '../services/dashboard.service.js'

export const getDashboard = asyncHandler(async (req, res) => {
  const timezone = req.query.timezone || 'UTC'
  const data = await getDashboardData(req.user.id, timezone)
  res.status(200).json(new ApiResponse(200, data, 'Dashboard data retrieved'))
})
