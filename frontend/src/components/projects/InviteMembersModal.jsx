import { useState } from 'react'
import { Mail, Plus, X, Send } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { usePlanIt } from '../../context/PlanItContext'
import { useToast } from '../../context/ToastContext'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const ROLE_DESCRIPTIONS = {
  Owner: 'Manage the project, members and permissions.',
  Editor: 'Manage project tasks.',
  Member: 'View project tasks, update assigned tasks and participate in discussions.',
}

export default function InviteMembersModal({ isOpen, onClose, project }) {
  const { invitations, sendInvitations } = usePlanIt()
  const { showToast } = useToast()

  const [emailInput, setEmailInput] = useState('')
  const [emails, setEmails] = useState([])
  const [role, setRole] = useState('Member')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSending, setIsSending] = useState(false)

  if (!project) return null

  const existingMemberEmails = new Set(
    (project.members || []).map((m) => m.email.toLowerCase())
  )
  const pendingInviteEmails = new Set(
    invitations
      .filter((i) => i.projectId === project.id && i.status === 'Pending')
      .map((i) => i.email.toLowerCase())
  )

  const addEmailCandidate = (raw) => {
    const clean = raw.trim().toLowerCase()
    if (!clean) return false

    if (!EMAIL_REGEX.test(clean)) {
      setError(`"${clean}" is not a valid email address.`)
      return false
    }
    if (existingMemberEmails.has(clean)) {
      setError(`${clean} is already a member of this project.`)
      return false
    }
    if (pendingInviteEmails.has(clean)) {
      setError(`An invitation is already pending for ${clean}.`)
      return false
    }
    if (emails.includes(clean)) {
      setError(`${clean} is already in your invitation list.`)
      return false
    }

    setError('')
    setEmails((prev) => [...prev, clean])
    return true
  }

  const handleAddClick = () => {
    const parts = emailInput.split(/[\s,]+/).filter(Boolean)
    for (const part of parts) {
      if (!addEmailCandidate(part)) return
    }
    setEmailInput('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    let list = [...emails]
    if (emailInput.trim()) {
      const clean = emailInput.trim().toLowerCase()
      if (!addEmailCandidate(clean)) return
      list = [...list, clean]
      setEmailInput('')
    }

    if (list.length === 0) {
      setError('Please enter at least one email address.')
      return
    }

    setIsSending(true)
    try {
      await sendInvitations({
        projectId: project.id,
        projectName: project.name,
        emails: list,
        role,
        message: message.trim(),
      })
      showToast({
        title: `${list.length} invitation(s) saved in demo mode (awaiting backend Nodemailer)`,
        type: 'info',
      })
      setEmails([])
      setMessage('')
      onClose()
    } finally {
      setIsSending(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Invite your teammates"
      description="Great things happen when we plan together."
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Email Input + Add */}
        <div>
          <label
            htmlFor="invite-email"
            className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200"
          >
            Email Addresses
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A3A3A3]" />
              <input
                id="invite-email"
                type="email"
                value={emailInput}
                onChange={(e) => {
                  setEmailInput(e.target.value)
                  if (error) setError('')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault()
                    handleAddClick()
                  }
                }}
                placeholder="teammate@example.com"
                className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] py-2.5 pr-3 pl-10 text-sm text-[#171717] outline-none focus:border-[#1677EF] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <button
              type="button"
              onClick={handleAddClick}
              aria-label="Add email"
              className="inline-flex items-center gap-1 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-3.5 text-xs font-semibold text-[#171717] hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>

          {emails.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {emails.map((em) => (
                <span
                  key={em}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1677EF]/10 px-3 py-1 text-xs font-semibold text-[#1677EF]"
                >
                  {em}
                  <button
                    type="button"
                    onClick={() =>
                      setEmails((prev) => prev.filter((x) => x !== em))
                    }
                    aria-label={`Remove ${em}`}
                    className="hover:text-rose-600 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {error && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-500">
              {error}
            </p>
          )}
        </div>

        {/* Role Selection */}
        <div>
          <label
            htmlFor="invite-role"
            className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200"
          >
            Role
          </label>
          <select
            id="invite-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2.5 text-xs font-semibold text-[#171717] outline-none focus:border-[#1677EF] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="Owner">Owner</option>
            <option value="Editor">Editor</option>
            <option value="Member">Member</option>
          </select>
          <p className="mt-1.5 text-[11px] text-[#737373] dark:text-slate-400">
            {ROLE_DESCRIPTIONS[role]}
          </p>
        </div>

        {/* Optional Message */}
        <div>
          <label
            htmlFor="invite-msg"
            className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200"
          >
            Invitation Message (optional)
          </label>
          <textarea
            id="invite-msg"
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Add a personal note for your teammates..."
            className="w-full resize-none rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2.5 text-sm text-[#171717] outline-none focus:border-[#1677EF] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        <div className="flex flex-col-reverse justify-end gap-2.5 border-t border-[#E5E7EB] pt-4 sm:flex-row dark:border-slate-800">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={isSending}>
            <Send className="h-3.5 w-3.5" />
            Send Invitations
          </Button>
        </div>
      </form>
    </Modal>
  )
}
