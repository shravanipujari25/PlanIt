import { apiRequest } from './apiClient'

export async function fetchNotifications() {
  return apiRequest('/notifications')
}

export async function markNotificationRead(id) {
  return apiRequest(`/notifications/${id}/read`, { method: 'PATCH' })
}

export async function markAllNotificationsRead() {
  return apiRequest('/notifications/read-all', { method: 'PATCH' })
}

export async function snoozeNotification(id, minutes = 30) {
  return apiRequest(`/notifications/${id}/snooze`, {
    method: 'PATCH',
    body: JSON.stringify({ minutes }),
  })
}

export async function dismissNotification(id) {
  return apiRequest(`/notifications/${id}`, { method: 'DELETE' })
}
