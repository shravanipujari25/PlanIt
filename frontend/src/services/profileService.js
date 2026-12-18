// Centralized mock user object for frontend development
export const MOCK_USER = {
  id: 'usr_planit_01',
  fullName: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  avatarId: 'owl',
  customAvatarUrl: null,
}

// Prepared service functions for future backend API integration.
// These do not simulate server success or store sensitive tokens/passwords.

export async function fetchUserProfile() {
  // Future: return apiClient.get('/users/me')
  return { ok: false, data: MOCK_USER }
}

export async function updateProfileInfo({ fullName, email }) {
  // Future: return apiClient.patch('/users/me', { fullName, email })
  void fullName
  void email
  return { ok: false, message: 'Connect backend API to save profile changes.' }
}

export async function updateSelectedAvatar({ avatarId }) {
  // Future: return apiClient.patch('/users/me/avatar', { avatarId })
  void avatarId
  return { ok: false }
}

export async function uploadCustomAvatar(file) {
  // Future: Multer + Cloudinary multipart/form-data upload
  // const formData = new FormData()
  // formData.append('avatar', file)
  // return apiClient.post('/users/me/avatar/upload', formData)
  void file
  return { ok: false, message: 'Connect backend upload endpoint to persist photo.' }
}

export async function removeCustomAvatar() {
  // Future: return apiClient.delete('/users/me/avatar')
  return { ok: false }
}

export async function changePassword({ currentPassword, newPassword }) {
  // Future: backend verifies currentPassword before hashing and saving newPassword
  void currentPassword
  void newPassword
  return { ok: false, message: 'Connect backend API to update password.' }
}

export async function updateThemePreference({ theme }) {
  // Future: return apiClient.patch('/users/me/preferences', { theme })
  void theme
  return { ok: false }
}

export async function logoutUser() {
  // Future: return apiClient.post('/auth/logout')
  return { ok: false }
}
