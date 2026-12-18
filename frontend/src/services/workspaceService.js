import { apiRequest } from './apiClient'

export async function fetchWorkspaces() {
  return apiRequest('/workspaces')
}

export async function createWorkspace(data) {
  return apiRequest('/workspaces', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function updateWorkspace(workspaceId, updates) {
  return apiRequest(`/workspaces/${workspaceId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })
}

export async function deleteWorkspace(workspaceId, { targetWorkspaceId } = {}) {
  return apiRequest(`/workspaces/${workspaceId}`, {
    method: 'DELETE',
    body: JSON.stringify({ targetWorkspaceId }),
  })
}
