import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import * as teamProjectService from '../services/teamProject.service.js'

export const createProject = asyncHandler(async (req, res) => {
  const project = await teamProjectService.createProject(
    req.user.id,
    req.validatedBody
  )
  res
    .status(201)
    .json(new ApiResponse(201, { project }, 'Team project created'))
})

export const listProjects = asyncHandler(async (req, res) => {
  const projects = await teamProjectService.listProjectsForUser(req.user.id)
  res
    .status(200)
    .json(new ApiResponse(200, { projects }, 'Team projects retrieved'))
})

export const getProject = asyncHandler(async (req, res) => {
  const project = await teamProjectService.getProjectById(
    req.teamProject,
    req.teamMembership
  )
  res
    .status(200)
    .json(new ApiResponse(200, { project }, 'Team project retrieved'))
})

export const updateProject = asyncHandler(async (req, res) => {
  const project = await teamProjectService.updateProject(
    req.params.projectId,
    req.user.id,
    req.validatedBody
  )
  res
    .status(200)
    .json(new ApiResponse(200, { project }, 'Team project updated'))
})

export const deleteProject = asyncHandler(async (req, res) => {
  await teamProjectService.deleteProject(req.params.projectId)
  res
    .status(200)
    .json(new ApiResponse(200, null, 'Team project deleted'))
})

export const listMembers = asyncHandler(async (req, res) => {
  const members = await teamProjectService.getProjectMembers(
    req.params.projectId
  )
  res
    .status(200)
    .json(new ApiResponse(200, { members }, 'Project members retrieved'))
})

export const removeMember = asyncHandler(async (req, res) => {
  await teamProjectService.removeMember(
    req.params.projectId,
    req.user.id,
    req.params.memberId
  )
  res.status(200).json(new ApiResponse(200, null, 'Member removed from project'))
})

export const leaveProject = asyncHandler(async (req, res) => {
  await teamProjectService.leaveProject(
    req.params.projectId,
    req.user.id,
    req.teamMembership
  )
  res.status(200).json(new ApiResponse(200, null, 'Left team project'))
})

export const transferOwnership = asyncHandler(async (req, res) => {
  const project = await teamProjectService.transferOwnership(
    req.params.projectId,
    req.user.id,
    req.validatedBody.newOwnerId
  )
  res
    .status(200)
    .json(new ApiResponse(200, { project }, 'Project ownership transferred'))
})
