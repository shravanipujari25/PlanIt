import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, AlertCircle } from 'lucide-react'
import PasswordInput from './PasswordInput'
import PasswordStrength from './PasswordStrength'
import AuthButton from './AuthButton'

export default function ResetPasswordForm({ token = '', onSubmit }) {
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverNote, setServerNote] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const validate = () => {
    const nextErrors = {}
    if (!newPassword) {
      nextErrors.newPassword = 'New password is required.'
    } else if (newPassword.length < 15) {
      nextErrors.newPassword = 'Passphrase must be at least 15 characters.'
    } else if (new TextEncoder().encode(newPassword).length > 72) {
      nextErrors.newPassword = 'Passphrase must not exceed 72 bytes.'
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password.'
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerNote('')
    if (!validate()) return

    setIsLoading(true)
    try {
      const res = await onSubmit?.({
        token,
        password: newPassword,
        confirmPassword,
      })
      if (!res?.ok) {
        setServerNote(
          res?.message ||
            'Unable to reset password. Please check your link and try again.'
        )
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <span className="inline-block rounded-full border-2 border-[#171717] bg-[#FDE047] px-3.5 py-1 text-[11px] font-extrabold tracking-wider text-[#171717] uppercase">
          Fresh Start
        </span>
        <h1 className="mt-4 text-3xl font-black tracking-tight text-[#171717] sm:text-4xl">
          Reset your password
        </h1>
        <p className="mt-1.5 text-sm font-medium text-[#525252] sm:text-base">
          Create a new password for your PlanIt account.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
        <div>
          <PasswordInput
            id="new-password"
            label="New Password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value)
              if (errors.newPassword) setErrors((p) => ({ ...p, newPassword: '' }))
              if (serverNote) setServerNote('')
            }}
            placeholder="Enter new password"
            autoComplete="new-password"
            disabled={isLoading}
            error={errors.newPassword}
          />
          <PasswordStrength password={newPassword} />
        </div>

        <PasswordInput
          id="confirm-password"
          label="Confirm Password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value)
            if (errors.confirmPassword) {
              setErrors((p) => ({ ...p, confirmPassword: '' }))
            }
            if (serverNote) setServerNote('')
          }}
          placeholder="Confirm new password"
          autoComplete="new-password"
          disabled={isLoading}
          error={errors.confirmPassword}
        />

        <AnimatePresence>
          {serverNote && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              role="status"
              className="flex items-center gap-2 rounded-2xl border-2 border-[#171717] bg-[#FDE047]/45 px-3.5 py-2.5 text-xs font-bold text-[#171717]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-[#2563EB]" />
              <span>{serverNote}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AuthButton type="submit" loading={isLoading}>
          Reset Password
        </AuthButton>
      </form>

      <div className="mt-7 flex justify-center">
        <Link
          to="/signin"
          className="group inline-flex items-center gap-2 text-sm font-extrabold text-[#171717] hover:text-[#2563EB]"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </div>
  )
}
