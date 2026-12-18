import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { registerUserStream } from '../config/realtime.js'
import * as notificationService from '../services/notification.service.js'

export const streamNotifications = (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders?.()

  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`)
  const unregister = registerUserStream(req.user.id, res)
  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n')
    } catch {
      // Ignore closed stream
    }
  }, 25000)

  req.on('close', () => {
    clearInterval(heartbeat)
    unregister()
  })
}

export const list = asyncHandler(async (req, res) => {
  const data = await notificationService.getNotifications(
    req.user.id,
    req.validatedQuery
  )
  res.status(200).json(new ApiResponse(200, data, 'Notifications retrieved'))
})

export const unreadCount = asyncHandler(async (req, res) => {
  const data = await notificationService.getUnreadCount(req.user.id)
  res.status(200).json(new ApiResponse(200, data, 'Unread count retrieved'))
})

export const markRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markAsRead(
    req.user.id,
    req.params.notificationId
  )
  res
    .status(200)
    .json(new ApiResponse(200, { notification }, 'Notification marked as read'))
})

export const markUnread = asyncHandler(async (req, res) => {
  const notification = await notificationService.markAsUnread(
    req.user.id,
    req.params.notificationId
  )
  res
    .status(200)
    .json(
      new ApiResponse(200, { notification }, 'Notification marked as unread')
    )
})

export const markAllRead = asyncHandler(async (req, res) => {
  const data = await notificationService.markAllAsRead(req.user.id)
  res
    .status(200)
    .json(new ApiResponse(200, data, 'All notifications marked as read'))
})

export const remove = asyncHandler(async (req, res) => {
  await notificationService.deleteNotification(
    req.user.id,
    req.params.notificationId
  )
  res.status(200).json(new ApiResponse(200, null, 'Notification deleted'))
})

export const clear = asyncHandler(async (req, res) => {
  const data = await notificationService.clearNotifications(
    req.user.id,
    req.validatedBody.scope
  )
  res.status(200).json(new ApiResponse(200, data, 'Notifications cleared'))
})

export const getPreferences = asyncHandler(async (req, res) => {
  const preferences = await notificationService.getPreferences(req.user.id)
  res
    .status(200)
    .json(new ApiResponse(200, { preferences }, 'Preferences retrieved'))
})

export const updatePreferences = asyncHandler(async (req, res) => {
  const preferences = await notificationService.updatePreferences(
    req.user.id,
    req.validatedBody
  )
  res
    .status(200)
    .json(new ApiResponse(200, { preferences }, 'Preferences updated'))
})
