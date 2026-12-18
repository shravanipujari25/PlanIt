import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  MailOpen,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowLeft,
  Shield,
} from 'lucide-react'
import Logo from '../components/Logo'
import Button from '../components/ui/Button'
import { usePlanIt } from '../context/PlanItContext'
import { useToast } from '../context/ToastContext'

export default function InviteAcceptPage() {
  const { token } = useParams()
  const navigate = useNavigate()
  const {
    user,
    invitations,
    acceptInvitationByToken,
    declineInvitationByToken,
  } = usePlanIt()
  const { showToast } = useToast()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [actionResult, setActionResult] = useState(null)

  const invitation = invitations.find((inv) => inv.token === token)
  const emailMatches =
    invitation &&
    user?.email?.toLowerCase() === invitation.email.toLowerCase()

  const handleAccept = async () => {
    setIsSubmitting(true)
    try {
      const res = await acceptInvitationByToken(token)
      if (res?.ok) {
        showToast({
          title: `Joined ${invitation.projectName}`,
          type: 'success',
        })
        navigate(`/projects/${res.projectId}`)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDecline = async () => {
    setIsSubmitting(true)
    try {
      const res = await declineInvitationByToken(token)
      if (res?.ok) {
        setActionResult('declined')
        showToast({ title: 'Invitation declined', type: 'info' })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderStatusCard = (icon, title, message) => (
    <div className="text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] dark:border-slate-700 dark:bg-slate-800">
        {icon}
      </div>
      <h1 className="text-2xl font-extrabold text-[#171717] dark:text-slate-100">
        {title}
      </h1>
      <p className="mt-2 text-sm text-[#737373] dark:text-slate-400">
        {message}
      </p>
      <div className="mt-6">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 rounded-2xl bg-[#1677EF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1266D4]"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  )

  return (
    <div className="bg-dots-subtle flex min-h-screen flex-col items-center justify-center px-4 py-12 dark:bg-slate-950 dark:bg-none">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-lg rounded-[32px] border border-[#E5E7EB] bg-white p-8 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.12)] dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mb-6 flex items-center justify-between">
          <Link to="/">
            <Logo
              size="md"
              textClassName="text-xl font-bold text-[#171717] dark:text-slate-100"
            />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#525252] hover:text-[#171717] dark:text-slate-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
        </div>

        {!invitation ? (
          renderStatusCard(
            <XCircle className="h-7 w-7 text-rose-500" />,
            'Invalid invitation link',
            'This invitation token could not be found or is no longer valid.'
          )
        ) : actionResult === 'declined' || invitation.status === 'Declined' ? (
          renderStatusCard(
            <XCircle className="h-7 w-7 text-[#737373]" />,
            'Invitation declined',
            `You have declined the invitation to join ${invitation.projectName}.`
          )
        ) : invitation.status === 'Revoked' ? (
          renderStatusCard(
            <AlertTriangle className="h-7 w-7 text-rose-500" />,
            'Invitation revoked',
            'The project owner has revoked this invitation.'
          )
        ) : invitation.status === 'Expired' ? (
          renderStatusCard(
            <AlertTriangle className="h-7 w-7 text-amber-500" />,
            'Invitation expired',
            'This invitation link has expired (48-hour limit). Ask the project owner for a new invite.'
          )
        ) : invitation.status === 'Accepted' ? (
          renderStatusCard(
            <CheckCircle2 className="h-7 w-7 text-emerald-500" />,
            'Already accepted',
            `You are already a member of ${invitation.projectName}.`
          )
        ) : (
          <div>
            {/* Envelope Collaboration Illustration */}
            <div className="mb-6 flex justify-center">
              <div className="shadow-soft-3d flex h-20 w-20 items-center justify-center rounded-3xl border border-[#E5E7EB] bg-gradient-to-br from-[#1677EF]/10 to-[#20C4E8]/15 text-[#1677EF] dark:border-slate-700">
                <MailOpen className="h-9 w-9" />
              </div>
            </div>

            <div className="text-center">
              <span className="inline-block rounded-full bg-[#1677EF]/10 px-3 py-1 text-[11px] font-bold text-[#1677EF]">
                Project Invitation
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#171717] dark:text-slate-100">
                Join {invitation.projectName}
              </h1>
              <p className="mt-1.5 text-sm text-[#737373] dark:text-slate-400">
                <strong>{invitation.inviterName}</strong> invited you to
                collaborate on PlanIt.
              </p>
            </div>

            {/* Invitation Details Card */}
            <div className="mt-6 space-y-2.5 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-4 text-xs dark:border-slate-800 dark:bg-slate-800/50">
              <div className="flex items-center justify-between">
                <span className="text-[#737373]">Invited Email</span>
                <span className="font-bold text-[#171717] dark:text-slate-100">
                  {invitation.email}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#737373]">Assigned Role</span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#1677EF]/10 px-2.5 py-0.5 font-bold text-[#1677EF]">
                  <Shield className="h-3 w-3" />
                  {invitation.role}
                </span>
              </div>
              {invitation.message && (
                <div className="border-t border-[#E5E7EB] pt-2.5 italic text-[#525252] dark:border-slate-700 dark:text-slate-300">
                  &ldquo;{invitation.message}&rdquo;
                </div>
              )}
            </div>

            {!emailMatches && (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                This invitation was sent to <strong>{invitation.email}</strong>,
                but you are currently previewing as <strong>{user.email}</strong>.
                <div className="mt-2 flex flex-wrap gap-3 font-semibold text-[#1677EF]">
                  <Link to={`/login?redirect=/invite/${token}`}>
                    Sign in with matching email
                  </Link>
                  <Link to={`/register?redirect=/invite/${token}`}>
                    Create account
                  </Link>
                </div>
              </div>
            )}

            {/* Explicit Accept / Decline Actions */}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <Button
                type="button"
                variant="secondary"
                fullWidth
                disabled={isSubmitting}
                onClick={handleDecline}
              >
                Decline Invitation
              </Button>
              <Button
                type="button"
                variant="primary"
                fullWidth
                loading={isSubmitting}
                disabled={!emailMatches}
                onClick={handleAccept}
              >
                Accept Invitation
              </Button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
