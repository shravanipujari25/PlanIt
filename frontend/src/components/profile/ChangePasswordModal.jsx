import { useState, useMemo, useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Eye,
  EyeOff,
  Lock,
  LockOpen,
  CheckCircle2,
  AlertCircle,
  X,
  ShieldAlert,
} from 'lucide-react'

import {
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_BYTES,
  getUtf8ByteLength,
  validateNewPassword,
} from '../../utils/passwordPolicy'

function getPasswordStrength(password) {
  if (!password) {
    return { score: 0, label: '', color: 'bg-[#E5E7EB]', textColor: 'text-[#A3A3A3]' }
  }
  const bytes = getUtf8ByteLength(password)
  if (bytes > PASSWORD_MAX_BYTES) {
    return {
      score: 1,
      label: 'Too long (max 72 bytes)',
      color: 'bg-rose-500',
      textColor: 'text-rose-600',
    }
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return {
      score: 1,
      label: 'Too short',
      color: 'bg-rose-500',
      textColor: 'text-rose-600',
    }
  }
  let score = 2
  if (password.length >= 12) score += 1
  if (/[^A-Za-z0-9]/.test(password) || /\s/.test(password)) score += 1
  score = Math.min(4, score)

  const levels = [
    { label: 'Too short', color: 'bg-rose-500', textColor: 'text-rose-600' },
    { label: 'Too short', color: 'bg-rose-500', textColor: 'text-rose-600' },
    { label: 'Good', color: 'bg-[#20C4E8]', textColor: 'text-[#0E9BB8]' },
    { label: 'Strong', color: 'bg-emerald-500', textColor: 'text-emerald-600' },
    { label: 'Very Strong', color: 'bg-emerald-600', textColor: 'text-emerald-700' },
  ]
  return { score, ...levels[score] }
}

export default function ChangePasswordModal({
  isOpen,
  onClose,
  onChangePassword,
}) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const strength = useMemo(() => getPasswordStrength(newPassword), [newPassword])

  useEffect(() => {
    if (!isOpen) return
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const newBytes = getUtf8ByteLength(newPassword)
  const isFormValid =
    Boolean(currentPassword) &&
    newPassword.length >= PASSWORD_MIN_LENGTH &&
    newBytes <= PASSWORD_MAX_BYTES &&
    newPassword !== currentPassword &&
    confirmPassword === newPassword

  const validate = () => {
    const next = {}
    if (!currentPassword) next.currentPassword = 'Current password is required.'
    const pwErr = validateNewPassword(newPassword)
    if (pwErr) {
      next.newPassword = pwErr
    } else if (newPassword === currentPassword) {
      next.newPassword = 'New password must differ from your current one.'
    }

    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your new passphrase.'
    } else if (newPassword !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match.'
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFeedback(null)
    if (!validate()) return

    setIsSubmitting(true)
    try {
      const result = await onChangePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      })
      if (result?.ok) {
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        setFeedback({ type: 'success', text: 'Safe and sound! Redirecting to sign in...' })
      } else {
        setFeedback({
          type: 'error',
          text:
            result?.message ||
            'Unable to update password. Please verify your current password.',
        })
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Unable to update password right now.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const isSuccess = feedback?.type === 'success'

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 14 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md rounded-[32px] border-3 border-[#171717] bg-[#FFFEF5] p-6 shadow-[0_10px_0_#171717]"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close password modal"
            className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#171717] bg-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          <motion.div
            initial={{ rotate: -10, scale: 0.9 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className={`mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#171717] ${
              isSuccess ? 'bg-emerald-100 text-emerald-700' : 'bg-[#FDE047] text-[#171717]'
            }`}
          >
            {isSuccess ? <Lock className="h-5 w-5" /> : <LockOpen className="h-5 w-5" />}
          </motion.div>

          <h2 className="text-xl font-black text-[#171717]">
            Update your password
          </h2>
          <p className="text-xs font-medium text-[#737373]">
            Use a passphrase of at least 15 characters (up to 72 bytes).
          </p>

          <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
            <span>Changing your password will sign you out of all devices.</span>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            {/* Current Password */}
            <div>
              <label className="block text-[11px] font-extrabold tracking-wider text-[#525252] uppercase">
                Current password
              </label>
              <div className="mt-1 flex items-center gap-2 rounded-2xl border-2 border-[#171717] bg-white px-3.5 py-2">
                <input
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                  className="w-full bg-transparent text-sm font-semibold text-[#171717] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((p) => !p)}
                  aria-label="Toggle current password visibility"
                  className="text-[#737373] hover:text-[#171717] cursor-pointer"
                >
                  {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.currentPassword && (
                <p className="mt-1 text-xs font-bold text-rose-600">
                  {errors.currentPassword}
                </p>
              )}
            </div>

            {/* New Password */}
            <div>
              <label className="block text-[11px] font-extrabold tracking-wider text-[#525252] uppercase">
                New passphrase
              </label>
              <div className="mt-1 flex items-center gap-2 rounded-2xl border-2 border-[#171717] bg-white px-3.5 py-2">
                <input
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  className="w-full bg-transparent text-sm font-semibold text-[#171717] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((p) => !p)}
                  aria-label="Toggle new password visibility"
                  className="text-[#737373] hover:text-[#171717] cursor-pointer"
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {newPassword && (
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex flex-1 gap-1">
                    {[1, 2, 3, 4].map((lvl) => (
                      <span
                        key={lvl}
                        className={`h-1.5 flex-1 rounded-full ${
                          strength.score >= lvl ? strength.color : 'bg-[#E5E7EB]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className={`text-[10px] font-black ${strength.textColor}`}>
                    {strength.label}
                  </span>
                </div>
              )}
              {errors.newPassword && (
                <p className="mt-1 text-xs font-bold text-rose-600">
                  {errors.newPassword}
                </p>
              )}
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="block text-[11px] font-extrabold tracking-wider text-[#525252] uppercase">
                Confirm new passphrase
              </label>
              <div className="mt-1 flex items-center gap-2 rounded-2xl border-2 border-[#171717] bg-white px-3.5 py-2">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new passphrase"
                  autoComplete="new-password"
                  className="w-full bg-transparent text-sm font-semibold text-[#171717] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((p) => !p)}
                  aria-label="Toggle confirm password visibility"
                  className="text-[#737373] hover:text-[#171717] cursor-pointer"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs font-bold text-rose-600">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {feedback && (
              <div
                className={`flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-bold ${
                  feedback.type === 'success'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                    : 'border-rose-300 bg-rose-50 text-rose-700'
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

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border-2 border-[#171717] bg-white px-4 py-2 text-xs font-extrabold text-[#171717] cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={!isFormValid || isSubmitting}
                className="rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
