import { apiRequest } from './apiClient'

export async function fetchUserProfile() {
  return apiRequest('/users/me', { method: 'GET' })
}

export async function updateProfileInfo({ fullName }) {
  return apiRequest('/users/me', {
    method: 'PATCH',
    body: JSON.stringify({ fullName }),
  })
}

export async function updateSelectedAvatar({ avatarId }) {
  return apiRequest('/users/me/avatar', {
    method: 'PATCH',
    body: JSON.stringify({ avatarId }),
  })
}

export async function changePassword({
  currentPassword,
  newPassword,
  confirmPassword,
}) {
  return apiRequest('/users/me/password', {
    method: 'PATCH',
    body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
  })
}
