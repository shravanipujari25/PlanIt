import { apiRequest } from './apiClient'

export async function fetchAnalyticsSummary(range = 'week') {
  return apiRequest(`/analytics/summary?range=${range}`)
}
