import { apiRequest, refreshAccessTokenSingleFlight } from './apiClient'

export async function login(credentials) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
    skipAuthRefresh: true,
  })
}

export async function register(payload) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuthRefresh: true,
  })
}

export async function refreshSession() {
  return refreshAccessTokenSingleFlight()
}

export async function getCurrentUser() {
  return apiRequest('/auth/me', { method: 'GET' })
}

export async function requestPasswordReset(email) {
  return apiRequest('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
    skipAuthRefresh: true,
  })
}

export async function resetPassword({ token, password, confirmPassword }) {
  return apiRequest('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, password, confirmPassword }),
    skipAuthRefresh: true,
  })
}

export async function logout() {
  return apiRequest('/auth/logout', {
    method: 'POST',
    skipAuthRefresh: true,
  })
}
