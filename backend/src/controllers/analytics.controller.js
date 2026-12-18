import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { getAnalyticsData } from '../services/analytics.service.js'

export const getAnalytics = asyncHandler(async (req, res) => {
  const data = await getAnalyticsData(req.user.id, req.query)
  res.status(200).json(new ApiResponse(200, data, 'Analytics retrieved'))
})
