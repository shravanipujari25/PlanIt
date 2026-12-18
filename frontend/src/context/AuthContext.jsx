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
  clearAccessToken,
  setAuthInvalidatedHandler,
} from '../services/apiClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const channelRef = useRef(null)

  const clearAuthState = useCallback((broadcast = false) => {
    clearAccessToken()
    setCurrentUser(null)
    if (broadcast && channelRef.current) {
      channelRef.current.postMessage({ type: 'LOGOUT' })
    }
  }, [])

  // Restore session on page reload via HttpOnly refresh cookie
  const refreshSession = useCallback(async () => {
    const refreshed = await authService.refreshSession()
    if (refreshed?.accessToken && refreshed?.user) {
      setAccessToken(refreshed.accessToken)
      setCurrentUser(refreshed.user)
      return { ok: true, user: refreshed.user }
    }
    clearAccessToken()
    setCurrentUser(null)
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
    refreshSession().finally(() => {
      if (mounted) setIsLoading(false)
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
      setAccessToken(res.data.accessToken)
      setCurrentUser(res.data.user)
      channelRef.current?.postMessage({ type: 'LOGIN' })
    }
    return res
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    clearAuthState(true)
  }, [clearAuthState])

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
        isAuthenticated: Boolean(currentUser),
        isLoading,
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
