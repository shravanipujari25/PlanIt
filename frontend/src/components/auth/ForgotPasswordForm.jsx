import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Mail, ArrowLeft, AlertCircle } from 'lucide-react'
import AuthInput from './AuthInput'
import AuthButton from './AuthButton'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ForgotPasswordForm({ onSubmit }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [serverNote, setServerNote] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const validate = () => {
    const trimmed = email.trim()
    if (!trimmed) {
      setError('Email address is required.')
      return false
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setError('Please enter a valid email address.')
      return false
    }
    setError('')
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerNote('')
    if (!validate()) return

    setIsLoading(true)
    try {
      const res = await onSubmit?.(email.trim())
      if (!res?.ok) {
        setServerNote(
          res?.message ||
            'Demo mode: connect your backend password reset API to send reset links.'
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
          Account Recovery
        </span>
        <h1 className="mt-4 text-3xl font-black tracking-tight text-[#171717] sm:text-4xl">
          Forgot your password?
        </h1>
        <p className="mt-1.5 text-sm font-medium text-[#525252] sm:text-base">
          It happens. Let&apos;s get you back on track.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
        <AuthInput
          id="forgot-email"
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            if (error) setError('')
            if (serverNote) setServerNote('')
          }}
          placeholder="you@example.com"
          icon={Mail}
          autoComplete="email"
          disabled={isLoading}
          error={error}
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
          Send Reset Link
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
