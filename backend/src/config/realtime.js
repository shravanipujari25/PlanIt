import { logger } from './logger.js'

// Private per-user SSE connections: Map<userId, Set<ServerResponse>>
const userStreams = new Map()

export function registerUserStream(userId, res) {
  const key = String(userId)
  if (!userStreams.has(key)) {
    userStreams.set(key, new Set())
  }
  userStreams.get(key).add(res)

  return () => {
    const set = userStreams.get(key)
    if (!set) return
    set.delete(res)
    if (set.size === 0) {
      userStreams.delete(key)
    }
  }
}

export function emitNotificationEvent(userId, eventName, payload = {}) {
  const key = String(userId)
  const set = userStreams.get(key)
  if (!set || set.size === 0) return

  const serialized = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`
  for (const res of set) {
    try {
      res.write(serialized)
    } catch (err) {
      logger.debug({ err: err.message }, 'Failed writing SSE notification event')
    }
  }
}

export function closeAllNotificationStreams() {
  for (const set of userStreams.values()) {
    for (const res of set) {
      try {
        res.end()
      } catch {
        // Ignore close errors during shutdown
      }
    }
  }
  userStreams.clear()
}
