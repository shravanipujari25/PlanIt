import { apiRequest } from './apiClient'

export async function inviteMembers(projectId, invitations) {
  // Future: Node.js + Express + MongoDB + Nodemailer (cryptographically random 48h single-use tokens)
  return apiRequest(`/projects/${projectId}/invitations`, {
    method: 'POST',
    body: JSON.stringify({ invitations }),
  })
}

export async function fetchInvitationByToken(token) {
  return apiRequest(`/invitations/${token}`)
}

export async function acceptInvitation(token) {
  return apiRequest(`/invitations/${token}/accept`, { method: 'POST' })
}

export async function declineInvitation(token) {
  return apiRequest(`/invitations/${token}/decline`, { method: 'POST' })
}

export async function resendInvitation(invitationId) {
  return apiRequest(`/invitations/${invitationId}/resend`, { method: 'POST' })
}

export async function revokeInvitation(invitationId) {
  return apiRequest(`/invitations/${invitationId}/revoke`, { method: 'POST' })
}
