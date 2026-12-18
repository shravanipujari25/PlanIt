import { apiRequest } from './apiClient'

export async function fetchNotifications(params = {}) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  )
  const query = new URLSearchParams(clean).toString()
  return apiRequest(`/notifications${query ? `?${query}` : ''}`)
}

export async function fetchUnreadCount() {
  return apiRequest('/notifications/unread-count')
}

export async function markNotificationRead(id) {
  return apiRequest(`/notifications/${id}/read`, { method: 'PATCH' })
}

export async function markNotificationUnread(id) {
  return apiRequest(`/notifications/${id}/unread`, { method: 'PATCH' })
}

export async function markAllNotificationsRead() {
  return apiRequest('/notifications/read-all', { method: 'PATCH' })
}

export async function deleteNotification(id) {
  return apiRequest(`/notifications/${id}`, { method: 'DELETE' })
}

export async function clearNotifications(scope = 'read') {
  return apiRequest('/notifications', {
    method: 'DELETE',
    body: JSON.stringify({ scope }),
  })
}

export async function fetchNotificationPreferences() {
  return apiRequest('/notifications/preferences')
}

export async function updateNotificationPreferences(updates) {
  return apiRequest('/notifications/preferences', {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })
}
