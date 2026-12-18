import { apiRequest } from './apiClient'

export async function fetchCalendarRange({ start, end, timezone }) {
  const tz = timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  const query = new URLSearchParams({ start, end, timezone: tz }).toString()
  return apiRequest(`/calendar?${query}`)
}

export async function createCalendarEvent(eventData) {
  return apiRequest('/calendar/events', {
    method: 'POST',
    body: JSON.stringify(eventData),
  })
}

export async function updateCalendarEvent(eventId, updates) {
  return apiRequest(`/calendar/events/${eventId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })
}

export async function deleteCalendarEvent(eventId) {
  return apiRequest(`/calendar/events/${eventId}`, { method: 'DELETE' })
}
