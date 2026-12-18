const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'
const REQUEST_TIMEOUT_MS = 15000
const DEFAULT_RATE_LIMIT_COOLDOWN_MS = 60 * 1000

// In-memory access token (never persisted to localStorage or sessionStorage)
let inMemoryAccessToken = null
let singleFlightRefresh = null
let onAuthInvalidatedCallback = null
let authEpoch = 0
let isLoggingOut = false
let refreshTerminalFailed = false
let refreshBlockedUntil = 0
const inFlightControllers = new Set()

export function setAccessToken(token) {
  inMemoryAccessToken = token || null
}

export function getAccessToken() {
  return inMemoryAccessToken
}

export function getAuthEpoch() {
  return authEpoch
}

export function clearAccessToken() {
  inMemoryAccessToken = null
}

export function isRefreshBlocked() {
  return isLoggingOut || refreshTerminalFailed || Date.now() < refreshBlockedUntil
}

export function markAuthActive() {
  authEpoch += 1
  isLoggingOut = false
  refreshTerminalFailed = false
  refreshBlockedUntil = 0
}

export function beginAuthLogout() {
  authEpoch += 1
  isLoggingOut = true
  refreshTerminalFailed = true
  inMemoryAccessToken = null
  singleFlightRefresh = null
  for (const controller of inFlightControllers) {
    try {
      controller.abort()
    } catch {
      // Ignore abort errors
    }
  }
  inFlightControllers.clear()
}

export function markAuthUnauthenticated() {
  authEpoch += 1
  isLoggingOut = false
  inMemoryAccessToken = null
  singleFlightRefresh = null
}

export function setAuthInvalidatedHandler(fn) {
  onAuthInvalidatedCallback = fn
}

function parseRetryAfterMs(headerVal) {
  if (!headerVal) return DEFAULT_RATE_LIMIT_COOLDOWN_MS
  const seconds = Number(headerVal)
  if (!Number.isNaN(seconds) && seconds > 0) {
    return Math.min(15 * 60 * 1000, Math.max(5000, seconds * 1000))
  }
  const dateMs = Date.parse(headerVal)
  if (!Number.isNaN(dateMs)) {
    const diff = dateMs - Date.now()
    return Math.min(15 * 60 * 1000, Math.max(5000, diff))
  }
  return DEFAULT_RATE_LIMIT_COOLDOWN_MS
}

async function executeRefreshFetch(startEpoch) {
  const controller = new AbortController()
  inFlightControllers.add(controller)
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'PlanIt',
      },
      signal: controller.signal,
    })
    const json = await res.json().catch(() => null)

    // Discard stale refresh if login/logout occurred while request was in flight
    if (authEpoch !== startEpoch || isLoggingOut) {
      return null
    }

    if (res.status === 429) {
      const waitMs = parseRetryAfterMs(res.headers.get('Retry-After'))
      refreshBlockedUntil = Date.now() + waitMs
      clearAccessToken()
      return {
        rateLimited: true,
        message:
          json?.message ||
          'Too many session refresh requests. Please wait a moment and sign in again.',
      }
    }

    if (res.status === 401 || res.status === 403) {
      refreshTerminalFailed = true
      clearAccessToken()
      return null
    }

    if (!res.ok || !json?.data?.accessToken) {
      clearAccessToken()
      return null
    }

    refreshTerminalFailed = false
    refreshBlockedUntil = 0
    setAccessToken(json.data.accessToken)
    return json.data
  } catch {
    if (authEpoch === startEpoch) {
      clearAccessToken()
    }
    return null
  } finally {
    clearTimeout(timer)
    inFlightControllers.delete(controller)
  }
}

async function performSingleFlightRefresh() {
  if (isLoggingOut || refreshTerminalFailed || Date.now() < refreshBlockedUntil) {
    return null
  }

  if (!singleFlightRefresh) {
    const startEpoch = authEpoch
    const run = async () => {
      if (typeof navigator !== 'undefined' && navigator.locks?.request) {
        return navigator.locks.request('planit_refresh_lock', () =>
          executeRefreshFetch(startEpoch)
        )
      }
      return executeRefreshFetch(startEpoch)
    }
    singleFlightRefresh = run().finally(() => {
      singleFlightRefresh = null
    })
  }
  return singleFlightRefresh
}

export async function refreshAccessTokenSingleFlight() {
  const res = await performSingleFlightRefresh()
  if (res?.rateLimited) return null
  return res
}

export async function apiRequest(endpoint, options = {}, _retried = false) {
  const isAuthEndpoint = endpoint.startsWith('/auth/')
  const isLogoutEndpoint = endpoint.startsWith('/auth/logout')

  if (isLoggingOut && !isLogoutEndpoint) {
    return { ok: false, status: 401, message: 'Session ended.' }
  }

  const requestEpoch = authEpoch
  const tokenUsed = inMemoryAccessToken
  const url = `${API_BASE_URL}${endpoint}`
  const isFormData = options.body instanceof FormData
  const skipAuthRefresh = Boolean(options.skipAuthRefresh)

  const controller = new AbortController()
  if (!isLogoutEndpoint) {
    inFlightControllers.add(controller)
  }
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    'X-Requested-With': 'PlanIt',
    ...(inMemoryAccessToken && !isLogoutEndpoint
      ? { Authorization: `Bearer ${inMemoryAccessToken}` }
      : {}),
    ...(options.headers || {}),
  }

  try {
    const response = await fetch(url, {
      credentials: 'include',
      ...options,
      headers,
      signal: controller.signal,
    })

    const payload = await response.json().catch(() => null)

    if (authEpoch !== requestEpoch && !isAuthEndpoint) {
      return { ok: false, status: 401, message: 'Session changed.' }
    }

    // Retry once on 401 for non-auth endpoints
    if (
      response.status === 401 &&
      !_retried &&
      !skipAuthRefresh &&
      !isAuthEndpoint &&
      !isLoggingOut
    ) {
      // If another request/login already updated the access token, retry with it without rotating
      if (
        inMemoryAccessToken &&
        inMemoryAccessToken !== tokenUsed &&
        authEpoch === requestEpoch
      ) {
        return apiRequest(endpoint, options, true)
      }

      if (!refreshTerminalFailed && Date.now() >= refreshBlockedUntil) {
        const refreshed = await performSingleFlightRefresh()
        if (refreshed?.rateLimited) {
          if (authEpoch === requestEpoch && !isLoggingOut) {
            onAuthInvalidatedCallback?.()
          }
          return {
            ok: false,
            status: 429,
            message: refreshed.message,
          }
        }
        if (refreshed?.accessToken && authEpoch === requestEpoch && !isLoggingOut) {
          return apiRequest(endpoint, options, true)
        }
        if (authEpoch === requestEpoch && !isLoggingOut) {
          onAuthInvalidatedCallback?.()
        }
      }
    }

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        message:
          payload?.message ||
          (response.status === 429
            ? 'Too many attempts. Please wait a moment and try again.'
            : 'Request failed. Please try again.'),
        errors: payload?.errors || [],
        requestId: payload?.requestId || null,
      }
    }

    return {
      ok: true,
      status: response.status,
      data: payload?.data ?? null,
      message: payload?.message || 'Success',
    }
  } catch (err) {
    if (err.name === 'AbortError') {
      return {
        ok: false,
        status: 408,
        message: 'Request cancelled or timed out.',
      }
    }
    return {
      ok: false,
      status: 0,
      message: 'Unable to reach the server. Please try again.',
    }
  } finally {
    clearTimeout(timer)
    inFlightControllers.delete(controller)
  }
}

export { API_BASE_URL }
