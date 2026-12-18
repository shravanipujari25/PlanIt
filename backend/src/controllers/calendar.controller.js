import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import * as calendarService from '../services/calendar.service.js'

export const getCalendar = asyncHandler(async (req, res) => {
  const data = await calendarService.getCalendarRange(
    req.user.id,
    req.validatedQuery
  )
  res.status(200).json(new ApiResponse(200, data, 'Calendar data retrieved'))
})

export const createEvent = asyncHandler(async (req, res) => {
  const event = await calendarService.createCalendarEvent(
    req.user.id,
    req.validatedBody
  )
  res
    .status(201)
    .json(new ApiResponse(201, { event }, 'Calendar event created'))
})

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await calendarService.updateCalendarEvent(
    req.user.id,
    req.params.eventId,
    req.validatedBody
  )
  res
    .status(200)
    .json(new ApiResponse(200, { event }, 'Calendar event updated'))
})

export const deleteEvent = asyncHandler(async (req, res) => {
  await calendarService.deleteCalendarEvent(req.user.id, req.params.eventId)
  res
    .status(200)
    .json(new ApiResponse(200, null, 'Calendar event deleted'))
})
