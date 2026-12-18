import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react'
import * as authService from '../services/authService'
import {
  setAccessToken,
  getAccessToken,
  getAuthEpoch,
  clearAccessToken,
  setAuthInvalidatedHandler,
  markAuthActive,
  beginAuthLogout,
  markAuthUnauthenticated,
} from '../services/apiClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [authStatus, setAuthStatus] = useState('initializing') // 'initializing' | 'authenticated' | 'unauthenticated' | 'logging_out'
  const channelRef = useRef(null)
  const statusRef = useRef('initializing')

  useEffect(() => {
    statusRef.current = authStatus
  }, [authStatus])

  const clearAuthState = useCallback((broadcast = false) => {
    markAuthUnauthenticated()
    setCurrentUser(null)
    setAuthStatus('unauthenticated')
    if (broadcast && channelRef.current) {
      channelRef.current.postMessage({ type: 'LOGOUT' })
    }
  }, [])

  // Restore session on page reload via HttpOnly refresh cookie
  const refreshSession = useCallback(async () => {
    if (statusRef.current === 'logging_out') {
      return { ok: false }
    }
    const startEpoch = getAuthEpoch()
    const refreshed = await authService.refreshSession()

    // Never allow a stale refresh response to overwrite a newer login or logout
    if (
      getAuthEpoch() !== startEpoch ||
      statusRef.current === 'logging_out'
    ) {
      return { ok: false, stale: true }
    }

    if (refreshed?.accessToken && refreshed?.user) {
      markAuthActive()
      setAccessToken(refreshed.accessToken)
      setCurrentUser(refreshed.user)
      setAuthStatus('authenticated')
      return { ok: true, user: refreshed.user }
    }

    // Only transition to unauthenticated if no newer session was established
    if (statusRef.current !== 'authenticated' || !getAccessToken()) {
      markAuthUnauthenticated()
      setCurrentUser(null)
      setAuthStatus('unauthenticated')
    }
    return { ok: false }
  }, [])

  useEffect(() => {
    setAuthInvalidatedHandler(() => clearAuthState(false))

    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('planit_auth_sync')
      channelRef.current = ch
      ch.onmessage = (event) => {
        if (event.data?.type === 'LOGOUT') {
          clearAuthState(false)
        } else if (event.data?.type === 'LOGIN') {
          refreshSession()
        }
      }
    }

    let mounted = true
    refreshSession().then((res) => {
      if (!mounted) return
      if (!res?.ok && !res?.stale && statusRef.current === 'initializing') {
        setAuthStatus('unauthenticated')
      }
    })

    return () => {
      mounted = false
      channelRef.current?.close()
    }
  }, [clearAuthState, refreshSession])

  const register = useCallback(async ({ fullName, email, password }) => {
    return authService.register({ fullName, email, password })
  }, [])

  const login = useCallback(async ({ email, password }) => {
    const res = await authService.login({ email, password })
    if (res.ok && res.data?.accessToken && res.data?.user) {
      markAuthActive()
      setAccessToken(res.data.accessToken)
      setCurrentUser(res.data.user)
      setAuthStatus('authenticated')
      channelRef.current?.postMessage({ type: 'LOGIN' })
    }
    return res
  }, [])

  const logout = useCallback(async () => {
    setAuthStatus('logging_out')
    beginAuthLogout()
    setCurrentUser(null)
    try {
      await authService.logout()
    } finally {
      markAuthUnauthenticated()
      setAuthStatus('unauthenticated')
      channelRef.current?.postMessage({ type: 'LOGOUT' })
    }
  }, [])

  const getCurrentUser = useCallback(async () => {
    const res = await authService.getCurrentUser()
    if (res.ok && res.data?.user) {
      setCurrentUser(res.data.user)
    }
    return res
  }, [])

  const forgotPassword = useCallback(async (email) => {
    return authService.requestPasswordReset(email)
  }, [])

  const resetPassword = useCallback(
    async ({ token, password, confirmPassword }) => {
      return authService.resetPassword({ token, password, confirmPassword })
    },
    []
  )

  const updateAuthUser = useCallback((nextUser) => {
    setCurrentUser((prev) => (prev ? { ...prev, ...nextUser } : nextUser))
  }, [])

  const invalidateSession = useCallback(() => {
    clearAuthState(true)
  }, [clearAuthState])

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authStatus,
        isAuthenticated: authStatus === 'authenticated' && Boolean(currentUser),
        isLoading: authStatus === 'initializing',
        register,
        login,
        logout,
        refreshSession,
        getCurrentUser,
        forgotPassword,
        resetPassword,
        updateAuthUser,
        invalidateSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
