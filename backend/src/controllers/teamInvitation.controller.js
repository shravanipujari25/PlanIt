import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import * as teamInvitationService from '../services/teamInvitation.service.js'

export const createInvitation = asyncHandler(async (req, res) => {
  const result = await teamInvitationService.createInvitation(
    req.teamProject,
    req.user,
    req.validatedBody.email
  )
  const statusCode = result.emailDelivered ? 201 : 202
  const message = result.emailDelivered
    ? 'Invitation sent successfully'
    : 'Invitation created, but email delivery failed. You can retry sending.'
  res.status(statusCode).json(new ApiResponse(statusCode, result, message))
})

export const listInvitations = asyncHandler(async (req, res) => {
  const invitations = await teamInvitationService.listProjectInvitations(
    req.params.projectId
  )
  res
    .status(200)
    .json(new ApiResponse(200, { invitations }, 'Invitations retrieved'))
})

export const resendInvitation = asyncHandler(async (req, res) => {
  const result = await teamInvitationService.resendInvitation(
    req.teamProject,
    req.user,
    req.params.invitationId
  )
  const message = result.emailDelivered
    ? 'Invitation resent successfully'
    : 'Could not deliver invitation email. Please try again.'
  res.status(200).json(new ApiResponse(200, result, message))
})

export const revokeInvitation = asyncHandler(async (req, res) => {
  const invitation = await teamInvitationService.revokeInvitation(
    req.params.projectId,
    req.params.invitationId
  )
  res
    .status(200)
    .json(new ApiResponse(200, { invitation }, 'Invitation revoked'))
})

export const validateInvitation = asyncHandler(async (req, res) => {
  const data = await teamInvitationService.validateInvitationToken(
    req.validatedBody.token
  )
  res.status(200).json(new ApiResponse(200, data, 'Invitation validated'))
})

export const acceptInvitation = asyncHandler(async (req, res) => {
  const data = await teamInvitationService.acceptInvitation(
    req.validatedBody.token,
    req.user
  )
  res.status(200).json(new ApiResponse(200, data, 'Invitation accepted'))
})

export const declineInvitation = asyncHandler(async (req, res) => {
  await teamInvitationService.declineInvitation(
    req.validatedBody.token,
    req.user
  )
  res.status(200).json(new ApiResponse(200, null, 'Invitation declined'))
})
