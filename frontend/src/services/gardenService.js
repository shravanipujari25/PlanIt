import { apiRequest } from './apiClient'

export async function fetchGarden(timezone) {
  const tz = timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  return apiRequest(`/garden?timezone=${encodeURIComponent(tz)}`)
}

export async function fetchAchievements() {
  return apiRequest('/achievements')
}

export async function syncGardenProgress() {
  return fetchGarden()
}
