import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { CheckCircle2, XCircle, Mail, Users, ArrowRight, LogOut } from 'lucide-react'
import Logo from '../components/Logo'
import Avatar from '../components/ui/Avatar'
import { useAuth } from '../context/AuthContext'
import * as teamService from '../services/teamService'

const PENDING_TOKEN_KEY = 'planit_pending_invite_token'

export default function TeamInvitePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { currentUser, isAuthenticated, logout } = useAuth()

  const [token] = useState(() => {
    const urlToken = searchParams.get('token')
    if (urlToken) {
      sessionStorage.setItem(PENDING_TOKEN_KEY, urlToken)
      return urlToken
    }
    return sessionStorage.getItem(PENDING_TOKEN_KEY) || ''
  })

  const [loading, setLoading] = useState(true)
  const [inviteInfo, setInviteInfo] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Strip token from browser URL bar immediately once stored in sessionStorage
  useEffect(() => {
    if (searchParams.get('token')) {
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  useEffect(() => {
    if (!token) {
      setError('No invitation token was found in this link.')
      setLoading(false)
      return
    }
    let active = true
    teamService.validateTeamInvitation(token).then((res) => {
      if (!active) return
      if (res.ok && res.data) {
        setInviteInfo(res.data)
      } else {
        setError(res.message || 'This invitation link is invalid.')
      }
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [token])

  const emailMatches =
    isAuthenticated &&
    inviteInfo?.invitedEmail &&
    currentUser?.email?.toLowerCase() === inviteInfo.invitedEmail.toLowerCase()

  const handleAccept = async () => {
    if (!token) return
    setSubmitting(true)
    setError('')
    const res = await teamService.acceptTeamInvitation(token)
    setSubmitting(false)
    if (res.ok && res.data?.projectId) {
      sessionStorage.removeItem(PENDING_TOKEN_KEY)
      navigate(`/projects/${res.data.projectId}`, { replace: true })
    } else {
      setError(res.message || 'Could not accept this invitation.')
    }
  }

  const handleDecline = async () => {
    if (!token) return
    setSubmitting(true)
    setError('')
    const res = await teamService.declineTeamInvitation(token)
    setSubmitting(false)
    if (res.ok) {
      sessionStorage.removeItem(PENDING_TOKEN_KEY)
      navigate('/dashboard', { replace: true })
    } else {
      setError(res.message || 'Could not decline this invitation.')
    }
  }

  const handleSwitchAccount = async () => {
    await logout()
    navigate('/signin')
  }

  return (
    <div className="min-h-screen bg-[#FFFEF5] px-4 py-10 flex flex-col items-center justify-center">
      <div className="mb-6">
        <Logo />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg rounded-[32px] border-2 border-[#171717] bg-white p-7 shadow-[0_8px_0_#171717]"
      >
        {loading ? (
          <div className="py-12 text-center">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-3 border-[#2563EB] border-t-transparent" />
            <p className="mt-4 text-sm font-semibold text-neutral-600">
              Validating your invitation...
            </p>
          </div>
        ) : error && !inviteInfo ? (
          <div className="text-center py-6 space-y-4">
            <XCircle className="mx-auto h-12 w-12 text-red-500" />
            <h1 className="text-2xl font-black text-[#171717]">
              Invitation unavailable
            </h1>
            <p className="text-sm font-medium text-neutral-600">{error}</p>
            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem(PENDING_TOKEN_KEY)
                navigate(isAuthenticated ? '/projects' : '/')
              }}
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-[#FDE047] px-5 py-2.5 text-sm font-extrabold text-[#171717] shadow-[0_3px_0_#171717] cursor-pointer"
            >
              Go back
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#171717] text-white"
                style={{ backgroundColor: inviteInfo.project?.color || '#2563EB' }}
              >
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#2563EB]">
                  Team Collaboration Invite
                </p>
                <h1 className="text-2xl font-black text-[#171717]">
                  {inviteInfo.project?.name}
                </h1>
              </div>
            </div>

            {inviteInfo.project?.description && (
              <p className="rounded-2xl bg-[#F5F5F0] p-4 text-sm font-medium text-neutral-700">
                {inviteInfo.project.description}
              </p>
            )}

            <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 p-3.5">
              <Avatar
                avatarId={inviteInfo.inviter?.avatarId || 'owl'}
                alt={inviteInfo.inviter?.fullName}
                className="h-9 w-9"
              />
              <div className="text-sm">
                <p className="font-bold text-[#171717]">
                  {inviteInfo.inviter?.fullName} invited you
                </p>
                <p className="text-xs text-neutral-500 flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  Sent to {inviteInfo.invitedEmail}
                </p>
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </div>
            )}

            {!inviteInfo.valid ? (
              <div className="rounded-2xl border-2 border-[#171717] bg-amber-50 p-4 text-sm font-semibold text-amber-900">
                This invitation is currently <strong>{inviteInfo.status}</strong> and cannot be accepted.
              </div>
            ) : !isAuthenticated ? (
              <div className="space-y-3">
                <p className="text-sm font-medium text-neutral-600">
                  Sign in or create a PlanIt account using{' '}
                  <strong className="text-[#171717]">{inviteInfo.invitedEmail}</strong> to accept this invitation.
                </p>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => navigate('/signin')}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_3px_0_#171717] cursor-pointer"
                  >
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/signup')}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#171717] bg-[#FDE047] px-5 py-2.5 text-sm font-extrabold text-[#171717] shadow-[0_3px_0_#171717] cursor-pointer"
                  >
                    Create Account
                  </button>
                </div>
              </div>
            ) : !emailMatches ? (
              <div className="space-y-4 rounded-2xl border-2 border-[#171717] bg-amber-50 p-4">
                <p className="text-sm font-semibold text-amber-950">
                  You are signed in as <strong>{currentUser?.email}</strong>, but this invitation was sent to{' '}
                  <strong>{inviteInfo.invitedEmail}</strong>.
                </p>
                <button
                  type="button"
                  onClick={handleSwitchAccount}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-white px-4 py-2 text-xs font-extrabold text-[#171717] shadow-[0_2px_0_#171717] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Switch Account
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleAccept}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#171717] disabled:opacity-60 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {submitting ? 'Joining...' : 'Accept Invitation'}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleDecline}
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#171717] bg-white px-5 py-3 text-sm font-extrabold text-[#171717] hover:bg-neutral-100 disabled:opacity-60 cursor-pointer"
                >
                  Decline
                </button>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  )
}
