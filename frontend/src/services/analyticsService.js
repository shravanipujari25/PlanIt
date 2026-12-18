import { apiRequest } from './apiClient'

export async function fetchAnalytics({ range = 'week', start, end, timezone } = {}) {
  const tz = timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  const params = new URLSearchParams({ range, timezone: tz })
  if (start) params.set('start', start)
  if (end) params.set('end', end)
  return apiRequest(`/analytics?${params.toString()}`)
}
