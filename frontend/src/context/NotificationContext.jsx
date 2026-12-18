import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'
import {
  getAccessToken,
  isRefreshBlocked,
  refreshAccessTokenSingleFlight,
} from '../services/apiClient'
import * as notificationService from '../services/notificationService'
import { getFocusStorageKey } from '../hooks/useFocusTimer'

const NotificationContext = createContext(null)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

export function NotificationProvider({ children }) {
  const { currentUser, authStatus, isAuthenticated, invalidateSession } = useAuth()
  const { showToast } = useToast()

  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [preferences, setPreferences] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const seenToastIdsRef = useRef(new Set())
  const channelRef = useRef(null)

  const broadcastSync = useCallback(() => {
    try {
      channelRef.current?.postMessage({ type: 'sync', userId: currentUser?.id })
    } catch {
      // Ignore BroadcastChannel errors
    }
  }, [currentUser?.id])

  const loadNotifications = useCallback(
    async ({ silent = false } = {}) => {
      if (
        authStatus !== 'authenticated' ||
        !isAuthenticated ||
        !currentUser?.id ||
        !getAccessToken()
      ) {
        return
      }
      if (!silent) setLoading(true)
      setError('')
      const res = await notificationService.fetchNotifications({ limit: 50 })
      if (!silent) setLoading(false)
      if (res.ok && res.data) {
        setNotifications(res.data.notifications || [])
        setUnreadCount(res.data.unreadCount ?? 0)
      } else if (!silent) {
        setError(res.message || 'Could not load notifications.')
      }
    },
    [authStatus, isAuthenticated, currentUser?.id]
  )

  const loadPreferences = useCallback(async () => {
    if (
      authStatus !== 'authenticated' ||
      !isAuthenticated ||
      !currentUser?.id ||
      !getAccessToken()
    ) {
      return
    }
    const res = await notificationService.fetchNotificationPreferences()
    if (res.ok && res.data?.preferences) {
      setPreferences(res.data.preferences)
    }
  }, [authStatus, isAuthenticated, currentUser?.id])

  // Clear all notification state on logout or account switch
  useEffect(() => {
    setNotifications([])
    setUnreadCount(0)
    setPreferences(null)
    setError('')
    seenToastIdsRef.current = new Set()

    if (authStatus !== 'authenticated' || !isAuthenticated || !currentUser?.id) {
      return
    }
    loadNotifications()
    loadPreferences()
  }, [authStatus, isAuthenticated, currentUser?.id, loadNotifications, loadPreferences])

  // Cross-tab synchronization
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return undefined
    const bc = new BroadcastChannel('planit_notifications')
    channelRef.current = bc
    bc.onmessage = (event) => {
      if (event.data?.type === 'sync' && event.data?.userId === currentUser?.id) {
        loadNotifications({ silent: true })
      }
    }
    return () => {
      bc.close()
      channelRef.current = null
    }
  }, [currentUser?.id, loadNotifications])

  // Authenticated SSE stream + fallback polling on reconnect / visibility
  useEffect(() => {
    if (authStatus !== 'authenticated' || !isAuthenticated || !currentUser?.id) {
      return undefined
    }

    let aborted = false
    let controller = null
    let reconnectTimer = null

    const isFocusRunning = () => {
      try {
        const raw = localStorage.getItem(getFocusStorageKey(currentUser.id))
        if (!raw) return false
        const parsed = JSON.parse(raw)
        return parsed?.status === 'running'
      } catch {
        return false
      }
    }

    const connectStream = async () => {
      const token = getAccessToken()
      if (!token || aborted || isRefreshBlocked()) return

      controller = new AbortController()
      try {
        const response = await fetch(`${API_BASE_URL}/notifications/stream`, {
          headers: { Authorization: `Bearer ${token}` },
          credentials: 'include',
          signal: controller.signal,
        })
        if (response.status === 401 || response.status === 403) {
          if (isRefreshBlocked()) {
            invalidateSession?.()
            return
          }
          const refreshed = await refreshAccessTokenSingleFlight()
          if (refreshed?.accessToken && !aborted) {
            reconnectTimer = setTimeout(connectStream, 500)
          } else {
            invalidateSession?.()
          }
          return
        }
        if (!response.ok || !response.body) {
          throw new Error('Stream unavailable')
        }

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        while (!aborted) {
          const { value, done } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          const blocks = buffer.split('\n\n')
          buffer = blocks.pop() || ''

          for (const block of blocks) {
            if (!block.includes('event: notification:new')) continue
            const dataLine = block
              .split('\n')
              .find((l) => l.startsWith('data:'))
            if (!dataLine) continue
            try {
              const payload = JSON.parse(dataLine.slice(5).trim())
              await loadNotifications({ silent: true })
              if (
                payload.notificationId &&
                !seenToastIdsRef.current.has(payload.notificationId)
              ) {
                seenToastIdsRef.current.add(payload.notificationId)
                // Avoid interrupting active focus session with non-essential toasts
                if (!isFocusRunning() || payload.priority === 'high') {
                  const res = await notificationService.fetchNotifications({
                    limit: 5,
                  })
                  const item = res.data?.notifications?.find(
                    (n) => n.id === payload.notificationId
                  )
                  if (item) {
                    showToast({
                      title: item.title,
                      description: item.message,
                      type: item.priority === 'high' ? 'info' : 'success',
                    })
                  }
                }
              }
            } catch {
              // Ignore malformed SSE payload
            }
          }
        }
      } catch {
        if (!aborted && !isRefreshBlocked()) {
          reconnectTimer = setTimeout(connectStream, 15000)
        }
      }
    }

    connectStream()

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadNotifications({ silent: true })
      }
    }
    const fallbackPoll = setInterval(() => {
      if (!isRefreshBlocked()) {
        loadNotifications({ silent: true })
      }
    }, 60000)

    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      aborted = true
      controller?.abort()
      clearTimeout(reconnectTimer)
      clearInterval(fallbackPoll)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [
    authStatus,
    isAuthenticated,
    currentUser?.id,
    loadNotifications,
    showToast,
    invalidateSession,
  ])

  const markAsRead = useCallback(
    async (id) => {
      const target = notifications.find((n) => n.id === id)
      if (target && !target.isRead) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
        )
        setUnreadCount((c) => Math.max(0, c - 1))
      }
      const res = await notificationService.markNotificationRead(id)
      if (res.ok) broadcastSync()
      else loadNotifications({ silent: true })
    },
    [notifications, broadcastSync, loadNotifications]
  )

  const markAsUnread = useCallback(
    async (id) => {
      const target = notifications.find((n) => n.id === id)
      if (target && target.isRead) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, isRead: false } : n))
        )
        setUnreadCount((c) => c + 1)
      }
      const res = await notificationService.markNotificationUnread(id)
      if (res.ok) broadcastSync()
      else loadNotifications({ silent: true })
    },
    [notifications, broadcastSync, loadNotifications]
  )

  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
    setUnreadCount(0)
    const res = await notificationService.markAllNotificationsRead()
    if (res.ok) broadcastSync()
    else loadNotifications({ silent: true })
  }, [broadcastSync, loadNotifications])

  const deleteNotification = useCallback(
    async (id) => {
      const target = notifications.find((n) => n.id === id)
      setNotifications((prev) => prev.filter((n) => n.id !== id))
      if (target && !target.isRead) {
        setUnreadCount((c) => Math.max(0, c - 1))
      }
      const res = await notificationService.deleteNotification(id)
      if (res.ok) broadcastSync()
      else loadNotifications({ silent: true })
    },
    [notifications, broadcastSync, loadNotifications]
  )

  const clearNotifications = useCallback(
    async (scope = 'read') => {
      const res = await notificationService.clearNotifications(scope)
      if (res.ok) {
        await loadNotifications({ silent: true })
        broadcastSync()
      }
      return res
    },
    [loadNotifications, broadcastSync]
  )

  const savePreferences = useCallback(async (updates) => {
    const res = await notificationService.updateNotificationPreferences(updates)
    if (res.ok && res.data?.preferences) {
      setPreferences(res.data.preferences)
    }
    return res
  }, [])

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        preferences,
        loading,
        error,
        refresh: loadNotifications,
        markAsRead,
        markAsUnread,
        markAllAsRead,
        deleteNotification,
        clearNotifications,
        savePreferences,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) {
    throw new Error('useNotifications must be used within NotificationProvider')
  }
  return ctx
}
