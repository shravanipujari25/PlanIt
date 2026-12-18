import { apiRequest } from './apiClient'

export async function fetchProjects() {
  return apiRequest('/projects')
}

export async function createProject(projectData) {
  return apiRequest('/projects', {
    method: 'POST',
    body: JSON.stringify(projectData),
  })
}

export async function updateProject(projectId, updates) {
  return apiRequest(`/projects/${projectId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })
}

export async function deleteProject(projectId) {
  return apiRequest(`/projects/${projectId}`, { method: 'DELETE' })
}

export async function updateMemberRole(projectId, userId, role) {
  return apiRequest(`/projects/${projectId}/members/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  })
}

export async function removeMember(projectId, userId) {
  return apiRequest(`/projects/${projectId}/members/${userId}`, {
    method: 'DELETE',
  })
}

export async function assignTask(taskId, assigneeId) {
  return apiRequest(`/tasks/${taskId}/assign`, {
    method: 'PATCH',
    body: JSON.stringify({ assigneeId }),
  })
}
