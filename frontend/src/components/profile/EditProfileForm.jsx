import { useState } from 'react'
import { motion } from 'motion/react'
import { User, Mail, Pencil } from 'lucide-react'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function EditProfileForm({
  user,
  onSave,
  onCancel,
}) {
  const [fullName, setFullName] = useState(user.fullName)
  const [email, setEmail] = useState(user.email)
  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)

  const validate = () => {
    const next = {}
    if (!fullName.trim()) {
      next.fullName = 'Full name is required.'
    } else if (fullName.trim().length < 2) {
      next.fullName = 'Full name must be at least 2 characters.'
    }

    if (!email.trim()) {
      next.email = 'Email address is required.'
    } else if (!EMAIL_REGEX.test(email.trim())) {
      next.email = 'Please enter a valid email address.'
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setIsSaving(true)
    try {
      await onSave({
        fullName: fullName.trim(),
        email: email.trim(),
      })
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
        <span>Editing your details...</span>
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
            onChange={(e) => setFullName(e.target.value)}
            className="w-full bg-transparent text-sm font-semibold text-[#171717] focus:outline-none"
          />
        </div>
        {errors.fullName && (
          <p className="mt-1 text-xs font-bold text-rose-600">{errors.fullName}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="profile-email"
          className="block text-[11px] font-extrabold tracking-wider text-[#525252] uppercase"
        >
          Email address
        </label>
        <div className="mt-1.5 flex items-center gap-2 rounded-2xl border-2 border-[#171717] bg-white px-3.5 py-2.5 focus-within:border-[#2563EB]">
          <Mail className="h-4 w-4 text-[#737373]" />
          <input
            id="profile-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-transparent text-sm font-semibold text-[#171717] focus:outline-none"
          />
        </div>
        {errors.email && (
          <p className="mt-1 text-xs font-bold text-rose-600">{errors.email}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] hover:bg-[#1D4ED8] disabled:opacity-50 cursor-pointer"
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
