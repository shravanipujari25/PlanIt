import { apiRequest } from './apiClient'

export async function fetchTasks(params = {}) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  )
  const query = new URLSearchParams(clean).toString()
  return apiRequest(`/tasks${query ? `?${query}` : ''}`)
}

export async function fetchTaskById(taskId) {
  return apiRequest(`/tasks/${taskId}`)
}

export async function createTask(taskData) {
  return apiRequest('/tasks', {
    method: 'POST',
    body: JSON.stringify(taskData),
  })
}

export async function updateTask(taskId, updates) {
  return apiRequest(`/tasks/${taskId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })
}

export async function deleteTask(taskId) {
  return apiRequest(`/tasks/${taskId}`, { method: 'DELETE' })
}

export async function completeTask(taskId, timezone) {
  const q = timezone ? `?timezone=${encodeURIComponent(timezone)}` : ''
  return apiRequest(`/tasks/${taskId}/complete${q}`, { method: 'PATCH' })
}

export async function reopenTask(taskId) {
  return apiRequest(`/tasks/${taskId}/reopen`, { method: 'PATCH' })
}
