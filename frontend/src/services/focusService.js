import { apiRequest } from './apiClient'

export async function fetchFocusSessions() {
  return apiRequest('/focus-sessions')
}

export async function createFocusSession(sessionData) {
  return apiRequest('/focus-sessions', {
    method: 'POST',
    body: JSON.stringify(sessionData),
  })
}
