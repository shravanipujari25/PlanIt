import { apiRequest } from './apiClient'

export async function startFocusSession(payload) {
  return apiRequest('/focus/sessions', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function getActiveFocusSession(timezone) {
  const tz = timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  return apiRequest(`/focus/sessions/active?timezone=${encodeURIComponent(tz)}`)
}

export async function pauseFocusSession(sessionId) {
  return apiRequest(`/focus/sessions/${sessionId}/pause`, { method: 'PATCH' })
}

export async function resumeFocusSession(sessionId) {
  return apiRequest(`/focus/sessions/${sessionId}/resume`, { method: 'PATCH' })
}

export async function completeFocusSession(sessionId, timezone) {
  const tz = timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  return apiRequest(
    `/focus/sessions/${sessionId}/complete?timezone=${encodeURIComponent(tz)}`,
    { method: 'PATCH' }
  )
}

export async function cancelFocusSession(sessionId) {
  return apiRequest(`/focus/sessions/${sessionId}/cancel`, { method: 'PATCH' })
}

export async function fetchFocusSessions({ page = 1, limit = 50 } = {}) {
  return apiRequest(`/focus/sessions?page=${page}&limit=${limit}`)
}

export async function fetchCoffeeCollection() {
  return apiRequest('/focus/collection')
}
