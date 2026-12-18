import { apiRequest } from './apiClient'

export async function fetchTasks(params = {}) {
  const query = new URLSearchParams(params).toString()
  return apiRequest(`/tasks${query ? `?${query}` : ''}`)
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
