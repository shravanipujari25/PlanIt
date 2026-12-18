import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFEF5]">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-[#2563EB] border-t-transparent" />
      </div>
    )
  }

  if (isAuthenticated) {
    const hasPendingInvite =
      typeof window !== 'undefined' &&
      Boolean(sessionStorage.getItem('planit_pending_invite_token'))
    return <Navigate to={hasPendingInvite ? '/team/invite' : '/dashboard'} replace />
  }

  return children
}
