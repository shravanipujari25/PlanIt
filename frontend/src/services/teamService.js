import { apiRequest } from './apiClient'

export async function fetchTeamProjects() {
  return apiRequest('/teams/projects')
}

export async function createTeamProject(data) {
  return apiRequest('/teams/projects', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function fetchTeamProject(projectId) {
  return apiRequest(`/teams/projects/${projectId}`)
}

export async function updateTeamProject(projectId, updates) {
  return apiRequest(`/teams/projects/${projectId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })
}

export async function deleteTeamProject(projectId) {
  return apiRequest(`/teams/projects/${projectId}`, {
    method: 'DELETE',
  })
}

export async function fetchProjectMembers(projectId) {
  return apiRequest(`/teams/projects/${projectId}/members`)
}

export async function removeProjectMember(projectId, memberId) {
  return apiRequest(`/teams/projects/${projectId}/members/${memberId}`, {
    method: 'DELETE',
  })
}

export async function leaveTeamProject(projectId) {
  return apiRequest(`/teams/projects/${projectId}/leave`, {
    method: 'POST',
  })
}

export async function transferProjectOwnership(projectId, newOwnerId) {
  return apiRequest(`/teams/projects/${projectId}/transfer-ownership`, {
    method: 'PATCH',
    body: JSON.stringify({ newOwnerId }),
  })
}

export async function createProjectInvitation(projectId, email) {
  return apiRequest(`/teams/projects/${projectId}/invitations`, {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
}

export async function fetchProjectInvitations(projectId) {
  return apiRequest(`/teams/projects/${projectId}/invitations`)
}

export async function resendProjectInvitation(projectId, invitationId) {
  return apiRequest(
    `/teams/projects/${projectId}/invitations/${invitationId}/resend`,
    { method: 'POST' }
  )
}

export async function revokeProjectInvitation(projectId, invitationId) {
  return apiRequest(
    `/teams/projects/${projectId}/invitations/${invitationId}`,
    { method: 'DELETE' }
  )
}

export async function validateTeamInvitation(token) {
  return apiRequest('/teams/invitations/validate', {
    method: 'POST',
    body: JSON.stringify({ token }),
  })
}

export async function acceptTeamInvitation(token) {
  return apiRequest('/teams/invitations/accept', {
    method: 'POST',
    body: JSON.stringify({ token }),
  })
}

export async function declineTeamInvitation(token) {
  return apiRequest('/teams/invitations/decline', {
    method: 'POST',
    body: JSON.stringify({ token }),
  })
}

export async function fetchTeamTasks(projectId, params = {}) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  )
  const query = new URLSearchParams(clean).toString()
  return apiRequest(`/teams/projects/${projectId}/tasks${query ? `?${query}` : ''}`)
}

export async function createTeamTask(projectId, data) {
  return apiRequest(`/teams/projects/${projectId}/tasks`, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function updateTeamTask(projectId, taskId, updates) {
  return apiRequest(`/teams/projects/${projectId}/tasks/${taskId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })
}

export async function assignTeamTask(projectId, taskId, assignedTo) {
  return apiRequest(`/teams/projects/${projectId}/tasks/${taskId}/assign`, {
    method: 'PATCH',
    body: JSON.stringify({ assignedTo }),
  })
}

export async function updateTeamTaskStatus(projectId, taskId, status) {
  return apiRequest(`/teams/projects/${projectId}/tasks/${taskId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export async function deleteTeamTask(projectId, taskId) {
  return apiRequest(`/teams/projects/${projectId}/tasks/${taskId}`, {
    method: 'DELETE',
  })
}

export async function fetchProjectActivity(projectId) {
  return apiRequest(`/teams/projects/${projectId}/activity`)
}

export async function fetchProjectStats(projectId) {
  return apiRequest(`/teams/projects/${projectId}/stats`)
}
