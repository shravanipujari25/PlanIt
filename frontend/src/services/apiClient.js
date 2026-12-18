const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'
const REQUEST_TIMEOUT_MS = 15000

// In-memory access token (never persisted to localStorage or sessionStorage)
let inMemoryAccessToken = null
let singleFlightRefresh = null
let onAuthInvalidatedCallback = null

export function setAccessToken(token) {
  inMemoryAccessToken = token || null
}

export function getAccessToken() {
  return inMemoryAccessToken
}

export function clearAccessToken() {
  inMemoryAccessToken = null
}

export function setAuthInvalidatedHandler(fn) {
  onAuthInvalidatedCallback = fn
}

async function performSingleFlightRefresh() {
  if (!singleFlightRefresh) {
    singleFlightRefresh = (async () => {
      const controller = new AbortController()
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
        if (!res.ok || !json?.data?.accessToken) {
          clearAccessToken()
          return null
        }
        setAccessToken(json.data.accessToken)
        return json.data
      } catch {
        clearAccessToken()
        return null
      } finally {
        clearTimeout(timer)
        singleFlightRefresh = null
      }
    })()
  }
  return singleFlightRefresh
}

export async function refreshAccessTokenSingleFlight() {
  return performSingleFlightRefresh()
}

export async function apiRequest(endpoint, options = {}, _retried = false) {
  const url = `${API_BASE_URL}${endpoint}`
  const isFormData = options.body instanceof FormData
  const skipAuthRefresh = Boolean(options.skipAuthRefresh)

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    'X-Requested-With': 'PlanIt',
    ...(inMemoryAccessToken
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

    // Retry once on 401 for non-auth endpoints after single-flight refresh
    if (
      response.status === 401 &&
      !_retried &&
      !skipAuthRefresh &&
      !endpoint.startsWith('/auth/login') &&
      !endpoint.startsWith('/auth/register') &&
      !endpoint.startsWith('/auth/refresh') &&
      (options.method === undefined || options.method === 'GET')
    ) {
      const refreshed = await performSingleFlightRefresh()
      if (refreshed?.accessToken) {
        return apiRequest(endpoint, options, true)
      }
      onAuthInvalidatedCallback?.()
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
        message: 'Request timed out. Please check your connection and try again.',
      }
    }
    return {
      ok: false,
      status: 0,
      message: 'Unable to reach the server. Please try again.',
    }
  } finally {
    clearTimeout(timer)
  }
}

export { API_BASE_URL }
