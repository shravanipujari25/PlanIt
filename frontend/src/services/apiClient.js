const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

/**
 * Modular HTTP client prepared for future Node.js / Express backend integration.
 * Uses credentials: 'include' for secure cookie-based auth rather than localStorage tokens.
 */
export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`
  const isFormData = options.body instanceof FormData

  const config = {
    credentials: 'include',
    ...options,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {}),
    },
  }

  // Prepared stub: returns { ok: false, pendingBackend: true } until backend is connected
  void url
  void config
  return {
    ok: false,
    pendingBackend: true,
    message: 'Demo mode active — connect backend API to persist changes.',
  }
}

export { API_BASE_URL }
