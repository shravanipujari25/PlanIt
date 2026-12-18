import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { X, Mail, Send, RefreshCw, Trash2, Clock, CheckCircle2, AlertCircle } from 'lucide-react'
import * as teamService from '../../services/teamService'

export default function InviteMembersModal({ open, onClose, project, onUpdated }) {
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [invitations, setInvitations] = useState([])
  const [loadingList, setLoadingList] = useState(false)
  const [feedback, setFeedback] = useState(null) // { type: 'success' | 'error' | 'warning', text: string }

  const loadInvitations = useCallback(async () => {
    if (!project?.id) return
    setLoadingList(true)
    const res = await teamService.fetchProjectInvitations(project.id)
    setLoadingList(false)
    if (res.ok && res.data?.invitations) {
      setInvitations(res.data.invitations)
    }
  }, [project?.id])

  useEffect(() => {
    if (open && project?.id) {
      setFeedback(null)
      setEmail('')
      loadInvitations()
    }
  }, [open, project?.id, loadInvitations])

  const handleSend = async (e) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed || sending) return

    setSending(true)
    setFeedback(null)
    const res = await teamService.createProjectInvitation(project.id, trimmed)
    setSending(false)

    if (!res.ok) {
      setFeedback({
        type: 'error',
        text: res.message || 'Could not send invitation.',
      })
      return
    }

    setEmail('')
    await loadInvitations()
    onUpdated?.()

    if (res.data?.emailDelivered) {
      setFeedback({
        type: 'success',
        text: `Invitation sent to ${trimmed}.`,
      })
    } else {
      setFeedback({
        type: 'warning',
        text: 'Invitation saved, but email delivery failed. You can retry with Resend below.',
      })
    }
  }

  const handleResend = async (invitationId) => {
    setFeedback(null)
    const res = await teamService.resendProjectInvitation(project.id, invitationId)
    await loadInvitations()
    if (res.ok && res.data?.emailDelivered) {
      setFeedback({ type: 'success', text: 'Invitation email resent.' })
    } else {
      setFeedback({
        type: 'error',
        text: res.message || 'Email delivery failed. Please check SMTP configuration.',
      })
    }
  }

  const handleRevoke = async (invitationId) => {
    setFeedback(null)
    const res = await teamService.revokeProjectInvitation(project.id, invitationId)
    if (res.ok) {
      await loadInvitations()
      onUpdated?.()
      setFeedback({ type: 'success', text: 'Invitation revoked.' })
    } else {
      setFeedback({ type: 'error', text: res.message || 'Could not revoke invitation.' })
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-[28px] border-2 border-[#171717] bg-[#FFFEF5] p-5 sm:p-6 shadow-[0_8px_0_#171717]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#2563EB]">
                  Invite Teammates
                </p>
                <h2 className="text-xl font-black text-[#171717]">
                  {project?.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border-2 border-[#171717] bg-white p-1.5 hover:bg-neutral-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSend} className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="teammate@example.com"
                  className="w-full rounded-full border-2 border-[#171717] bg-white py-2.5 pl-10 pr-4 text-sm font-medium text-[#171717] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={sending || !email.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_3px_0_#171717] disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                {sending ? 'Sending...' : 'Send Invite'}
              </button>
            </form>

            {feedback && (
              <div
                className={`mt-4 flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-bold ${
                  feedback.type === 'success'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : feedback.type === 'warning'
                    ? 'border-amber-300 bg-amber-50 text-amber-900'
                    : 'border-red-300 bg-red-50 text-red-700'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <div className="mt-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">
                  Invitations ({invitations.length})
                </h3>
                {loadingList && (
                  <span className="text-xs font-semibold text-neutral-400">
                    Loading...
                  </span>
                )}
              </div>

              <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
                {invitations.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-neutral-300 bg-white p-4 text-center text-xs font-semibold text-neutral-500">
                    No invitations sent yet.
                  </p>
                ) : (
                  invitations.map((inv) => (
                    <div
                      key={inv.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-neutral-200 bg-white px-3.5 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="break-all text-sm font-bold text-[#171717]">
                          {inv.invitedEmail}
                        </p>
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-500">
                          <span className="uppercase">{inv.status}</span>
                          {inv.expiresAt && (
                            <>
                              <span>·</span>
                              <Clock className="h-3 w-3" />
                              <span>
                                Expires {new Date(inv.expiresAt).toLocaleDateString()}
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                      {inv.status === 'pending' && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleResend(inv.id)}
                            title="Resend invitation"
                            className="rounded-full border border-neutral-300 p-1.5 text-neutral-700 hover:bg-neutral-100 cursor-pointer"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRevoke(inv.id)}
                            title="Revoke invitation"
                            className="rounded-full border border-red-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
