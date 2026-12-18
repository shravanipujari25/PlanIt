import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { User, Mail, AlertCircle } from 'lucide-react'
import AuthInput from './AuthInput'
import PasswordInput from './PasswordInput'
import PasswordStrength from './PasswordStrength'
import AuthButton from './AuthButton'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function RegisterForm({ onSubmit, onValidityChange, onSuccess }) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    onValidityChange?.({
      nameValid: fullName.trim().length >= 2,
      emailValid: EMAIL_REGEX.test(email.trim()),
      passwordValid:
        password.length >= 15 &&
        new TextEncoder().encode(password).length <= 72,
    })
  }, [fullName, email, password, onValidityChange])

  const validate = () => {
    const nextErrors = {}
    if (!fullName.trim()) {
      nextErrors.fullName = 'Full name is required.'
    } else if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter at least 2 characters.'
    }

    if (!email.trim()) {
      nextErrors.email = 'Email address is required.'
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    } else if (password.length < 15) {
      nextErrors.password = 'Passphrase must be at least 15 characters.'
    } else if (new TextEncoder().encode(password).length > 72) {
      nextErrors.password = 'Passphrase must not exceed 72 bytes.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    if (!validate()) return

    setIsLoading(true)
    try {
      const res = await onSubmit?.({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      })
      if (res?.ok) {
        onSuccess?.()
      } else {
        setServerError(
          res?.message ||
            'Demo mode: connect your backend registration API to create accounts.'
        )
      }
    } catch {
      setServerError('Unable to create account right now. Please try again.')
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
          Your first little win
        </span>
        <h1 className="mt-4 text-3xl font-black tracking-tight text-[#171717] sm:text-4xl">
          Create your PlanIt account.
        </h1>
        <p className="mt-1.5 text-sm font-medium text-[#525252] sm:text-base">
          Start organizing your tasks and building better focus habits.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
        <AuthInput
          id="register-name"
          label="Full Name"
          type="text"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value)
            if (errors.fullName) setErrors((p) => ({ ...p, fullName: '' }))
            if (serverError) setServerError('')
          }}
          placeholder="Enter your full name"
          icon={User}
          autoComplete="name"
          disabled={isLoading}
          error={errors.fullName}
        />

        <AuthInput
          id="register-email"
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            if (errors.email) setErrors((p) => ({ ...p, email: '' }))
            if (serverError) setServerError('')
          }}
          placeholder="you@example.com"
          icon={Mail}
          autoComplete="email"
          disabled={isLoading}
          error={errors.email}
        />

        <div>
          <PasswordInput
            id="register-password"
            label="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              if (errors.password) setErrors((p) => ({ ...p, password: '' }))
              if (serverError) setServerError('')
            }}
            placeholder="Create a password (min. 8 characters)"
            autoComplete="new-password"
            disabled={isLoading}
            error={errors.password}
          />
          <PasswordStrength password={password} />
        </div>

        <AnimatePresence>
          {serverError && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              role="status"
              className="flex items-center gap-2 rounded-2xl border-2 border-[#171717] bg-[#FDE047]/45 px-3.5 py-2.5 text-xs font-bold text-[#171717]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-[#2563EB]" />
              <span>{serverError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="pt-1">
          <AuthButton type="submit" loading={isLoading}>
            Get Started Free
          </AuthButton>
        </div>
      </form>

      <p className="mt-7 text-center text-sm font-medium text-[#525252]">
        Already have an account?{' '}
        <Link
          to="/signin"
          className="font-extrabold text-[#2563EB] hover:underline"
        >
          Sign In
        </Link>
      </p>
    </div>
  )
}
