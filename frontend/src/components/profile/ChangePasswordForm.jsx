import { useState, useMemo } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react'
import Input from '../ui/Input'
import Button from '../ui/Button'

function getPasswordStrength(password) {
  if (!password) {
    return { score: 0, label: '', color: 'bg-[#E5E7EB]', textColor: 'text-[#A3A3A3]' }
  }
  let score = 0
  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password)) score += 1
  if (/[0-9]/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  const levels = [
    { label: 'Weak', color: 'bg-rose-500', textColor: 'text-rose-600' },
    { label: 'Weak', color: 'bg-rose-500', textColor: 'text-rose-600' },
    { label: 'Fair', color: 'bg-amber-500', textColor: 'text-amber-600' },
    { label: 'Good', color: 'bg-[#20C4E8]', textColor: 'text-[#0E9BB8]' },
    { label: 'Strong', color: 'bg-emerald-500', textColor: 'text-emerald-600' },
  ]
  return { score, ...levels[score] }
}

function VisibilityToggle({ visible, onToggle, label }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      className="flex h-8 w-8 items-center justify-center rounded-xl text-[#A3A3A3] transition-colors hover:bg-[#F5F5F5] hover:text-[#171717] dark:hover:bg-slate-700 dark:hover:text-white cursor-pointer"
    >
      {visible ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
    </button>
  )
}

export default function ChangePasswordForm({ onChangePassword }) {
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

  const hasInput = Boolean(currentPassword || newPassword || confirmPassword)

  const validate = () => {
    const nextErrors = {}

    if (!currentPassword) {
      nextErrors.currentPassword = 'Current password is required.'
    }

    if (!newPassword) {
      nextErrors.newPassword = 'New password is required.'
    } else if (newPassword.length < 8) {
      nextErrors.newPassword = 'New password must be at least 8 characters.'
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password.'
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleReset = () => {
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setErrors({})
    setFeedback(null)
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
      })

      if (result?.ok) {
        handleReset()
        setFeedback({ type: 'success', text: 'Password updated successfully.' })
      } else {
        setFeedback({
          type: 'info',
          text:
            result?.message ||
            'Validation passed. Connect backend API to verify and update password.',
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#171717] dark:text-slate-100">
          Password &amp; Security
        </h1>
        <p className="mt-1 text-sm text-[#737373] dark:text-slate-400">
          Keep your PlanIt account safe.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="max-w-md space-y-5">
          <Input
            id="current-password"
            label="Current Password"
            type={showCurrent ? 'text' : 'password'}
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value)
              if (errors.currentPassword) {
                setErrors((p) => ({ ...p, currentPassword: '' }))
              }
              if (feedback) setFeedback(null)
            }}
            placeholder="Enter current password"
            icon={Lock}
            autoComplete="current-password"
            disabled={isSubmitting}
            error={errors.currentPassword}
            rightElement={
              <VisibilityToggle
                visible={showCurrent}
                onToggle={() => setShowCurrent((p) => !p)}
                label={showCurrent ? 'Hide current password' : 'Show current password'}
              />
            }
          />

          <div>
            <Input
              id="security-new-password"
              label="New Password"
              type={showNew ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value)
                if (errors.newPassword) {
                  setErrors((p) => ({ ...p, newPassword: '' }))
                }
                if (feedback) setFeedback(null)
              }}
              placeholder="Enter new password (min. 8 characters)"
              icon={Lock}
              autoComplete="new-password"
              disabled={isSubmitting}
              error={errors.newPassword}
              rightElement={
                <VisibilityToggle
                  visible={showNew}
                  onToggle={() => setShowNew((p) => !p)}
                  label={showNew ? 'Hide new password' : 'Show new password'}
                />
              }
            />

            {newPassword && (
              <div className="mt-2.5 px-1">
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-[#737373] dark:text-slate-400">
                    Password strength
                  </span>
                  <span className={strength.textColor}>{strength.label}</span>
                </div>
                <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 rounded-full transition-colors duration-200 ${
                        strength.score >= step
                          ? strength.color
                          : 'bg-[#E5E7EB] dark:bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <Input
            id="security-confirm-password"
            label="Confirm New Password"
            type={showConfirm ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value)
              if (errors.confirmPassword) {
                setErrors((p) => ({ ...p, confirmPassword: '' }))
              }
              if (feedback) setFeedback(null)
            }}
            placeholder="Confirm new password"
            icon={Lock}
            autoComplete="new-password"
            disabled={isSubmitting}
            error={errors.confirmPassword}
            rightElement={
              <VisibilityToggle
                visible={showConfirm}
                onToggle={() => setShowConfirm((p) => !p)}
                label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              />
            }
          />
        </div>

        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={`mt-5 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium ${
                feedback.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : feedback.type === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300'
                  : 'border-[#1677EF]/20 bg-[#1677EF]/5 text-[#1677EF] dark:border-[#1677EF]/30 dark:bg-[#1677EF]/15 dark:text-sky-300'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#E5E7EB] pt-5 dark:border-slate-800">
          <Button
            type="button"
            variant="secondary"
            disabled={!hasInput || isSubmitting}
            onClick={handleReset}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={isSubmitting}>
            Update Password
          </Button>
        </div>
      </form>
    </motion.div>
  )
}
