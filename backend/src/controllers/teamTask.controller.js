import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import * as teamTaskService from '../services/teamTask.service.js'

export const createTask = asyncHandler(async (req, res) => {
  const task = await teamTaskService.createTeamTask(
    req.params.projectId,
    req.user.id,
    req.validatedBody
  )
  res.status(201).json(new ApiResponse(201, { task }, 'Team task created'))
})

export const listTasks = asyncHandler(async (req, res) => {
  const tasks = await teamTaskService.listTeamTasks(
    req.params.projectId,
    req.validatedQuery
  )
  res.status(200).json(new ApiResponse(200, { tasks }, 'Team tasks retrieved'))
})

export const getTask = asyncHandler(async (req, res) => {
  const task = await teamTaskService.getTeamTaskById(
    req.params.projectId,
    req.params.taskId
  )
  res.status(200).json(new ApiResponse(200, { task }, 'Team task retrieved'))
})

export const updateTask = asyncHandler(async (req, res) => {
  const task = await teamTaskService.updateTeamTask(
    req.params.projectId,
    req.params.taskId,
    req.user.id,
    req.teamMembership,
    req.validatedBody
  )
  res.status(200).json(new ApiResponse(200, { task }, 'Team task updated'))
})

export const assignTask = asyncHandler(async (req, res) => {
  const task = await teamTaskService.assignTeamTask(
    req.params.projectId,
    req.params.taskId,
    req.user.id,
    req.teamMembership,
    req.validatedBody.assignedTo
  )
  res.status(200).json(new ApiResponse(200, { task }, 'Team task assigned'))
})

export const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await teamTaskService.updateTeamTaskStatus(
    req.params.projectId,
    req.params.taskId,
    req.user.id,
    req.teamMembership,
    req.validatedBody.status
  )
  res.status(200).json(new ApiResponse(200, { task }, 'Team task status updated'))
})

export const deleteTask = asyncHandler(async (req, res) => {
  await teamTaskService.deleteTeamTask(
    req.params.projectId,
    req.params.taskId,
    req.user.id,
    req.teamMembership
  )
  res.status(200).json(new ApiResponse(200, null, 'Team task deleted'))
})

export const listActivity = asyncHandler(async (req, res) => {
  const activity = await teamTaskService.getProjectActivity(
    req.params.projectId
  )
  res
    .status(200)
    .json(new ApiResponse(200, { activity }, 'Project activity retrieved'))
})

export const getStats = asyncHandler(async (req, res) => {
  const stats = await teamTaskService.getProjectStats(req.params.projectId)
  res
    .status(200)
    .json(new ApiResponse(200, { stats }, 'Project statistics retrieved'))
})
