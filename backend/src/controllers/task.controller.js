import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import * as taskService from '../services/task.service.js'
import { evaluateUserAchievements } from '../services/achievement.service.js'

export const create = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.user.id, req.validatedBody)
  res
    .status(201)
    .json(new ApiResponse(201, { task }, 'Task created successfully'))
})

export const list = asyncHandler(async (req, res) => {
  const data = await taskService.listTasks(req.user.id, req.validatedQuery)
  res.status(200).json(new ApiResponse(200, data, 'Tasks retrieved'))
})

export const getOne = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.user.id, req.params.taskId)
  res.status(200).json(new ApiResponse(200, { task }, 'Task retrieved'))
})

export const update = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(
    req.user.id,
    req.params.taskId,
    req.validatedBody
  )
  res
    .status(200)
    .json(new ApiResponse(200, { task }, 'Task updated successfully'))
})

export const remove = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.user.id, req.params.taskId)
  res
    .status(200)
    .json(new ApiResponse(200, null, 'Task deleted successfully'))
})

export const complete = asyncHandler(async (req, res) => {
  const tz = req.query.timezone || 'UTC'
  const result = await taskService.completeTask(
    req.user.id,
    req.params.taskId,
    tz,
    evaluateUserAchievements
  )
  res.status(200).json(new ApiResponse(200, result, 'Task marked completed'))
})

export const reopen = asyncHandler(async (req, res) => {
  const task = await taskService.reopenTask(req.user.id, req.params.taskId)
  res.status(200).json(new ApiResponse(200, { task }, 'Task reopened'))
})
