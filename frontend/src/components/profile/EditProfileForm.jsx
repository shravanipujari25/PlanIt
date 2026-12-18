import { useState } from 'react'
import { motion } from 'motion/react'
import { User, Mail, Pencil, Lock } from 'lucide-react'

export default function EditProfileForm({ user, onSave, onCancel }) {
  const [fullName, setFullName] = useState(user.fullName || '')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const trimmed = fullName.trim()
  const hasChanges = trimmed !== (user.fullName || '')

  const validate = () => {
    if (!trimmed) {
      setError('Full name is required.')
      return false
    }
    if (trimmed.length < 2) {
      setError('Full name must be at least 2 characters.')
      return false
    }
    if (trimmed.length > 80) {
      setError('Full name cannot exceed 80 characters.')
      return false
    }
    setError('')
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!hasChanges || !validate()) return
    setIsSaving(true)
    try {
      await onSave({ fullName: trimmed })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#2563EB]">
        <motion.span
          animate={{ rotate: [-8, 8, -8] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Pencil className="h-3.5 w-3.5" />
        </motion.span>
        <span>Editing your name...</span>
      </div>

      <div>
        <label
          htmlFor="profile-full-name"
          className="block text-[11px] font-extrabold tracking-wider text-[#525252] uppercase"
        >
          Full name
        </label>
        <div className="mt-1.5 flex items-center gap-2 rounded-2xl border-2 border-[#171717] bg-white px-3.5 py-2.5 focus-within:border-[#2563EB]">
          <User className="h-4 w-4 text-[#737373]" />
          <input
            id="profile-full-name"
            type="text"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value)
              if (error) setError('')
            }}
            className="w-full bg-transparent text-sm font-semibold text-[#171717] focus:outline-none"
          />
        </div>
        {error && <p className="mt-1 text-xs font-bold text-rose-600">{error}</p>}
      </div>

      <div>
        <span className="block text-[11px] font-extrabold tracking-wider text-[#525252] uppercase">
          Email address
        </span>
        <div className="mt-1.5 flex items-center justify-between gap-2 rounded-2xl border border-[#E5E7EB] bg-[#F5F5F0] px-3.5 py-2.5 text-[#525252]">
          <div className="flex min-w-0 items-center gap-2">
            <Mail className="h-4 w-4 shrink-0 text-[#737373]" />
            <span className="truncate text-sm font-semibold">
              {user.email || ''}
            </span>
          </div>
          <Lock className="h-3.5 w-3.5 shrink-0 text-[#737373]" />
        </div>
        <p className="mt-1 text-[11px] font-medium text-[#737373]">
          Your registered email address cannot be changed.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <button
          type="submit"
          disabled={!hasChanges || isSaving}
          className="rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border-2 border-[#171717] bg-white px-4 py-2 text-xs font-extrabold text-[#171717] hover:bg-[#F5F5F0] cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </motion.form>
  )
}
