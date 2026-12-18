import { apiRequest } from './apiClient'

export async function fetchDashboard(timezone) {
  const tz = timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  return apiRequest(`/dashboard?timezone=${encodeURIComponent(tz)}`)
}
