import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Mail, AlertCircle } from 'lucide-react'
import AuthInput from './AuthInput'
import PasswordInput from './PasswordInput'
import AuthButton from './AuthButton'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginForm({
  onSubmit,
  onMascotStateChange,
  onValidFieldsChange,
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const validate = () => {
    const nextErrors = {}
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.'
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    if (!validate()) {
      onMascotStateChange?.('error')
      return
    }

    setIsLoading(true)
    onMascotStateChange?.('loading')
    try {
      const res = await onSubmit?.({ email: email.trim(), password })
      if (res?.ok) {
        onMascotStateChange?.('success')
      } else {
        onMascotStateChange?.('error')
        setServerError(
          res?.message ||
            'Demo mode: connect your backend authentication API to sign in.'
        )
      }
    } catch {
      onMascotStateChange?.('error')
      setServerError('Unable to sign in right now. Please try again.')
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
          Let&apos;s get things done
        </span>
        <h1 className="mt-4 text-3xl font-black tracking-tight text-[#171717] sm:text-4xl">
          Welcome back!
        </h1>
        <p className="mt-1.5 text-sm font-medium text-[#525252] sm:text-base">
          Ready to make today count?
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
        >
          <AuthInput
            id="login-email"
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => {
              const val = e.target.value
              setEmail(val)
              if (errors.email) setErrors((p) => ({ ...p, email: '' }))
              if (serverError) setServerError('')
              const count =
                (EMAIL_REGEX.test(val.trim()) ? 1 : 0) + (password.length >= 1 ? 1 : 0)
              onValidFieldsChange?.(count)
            }}
            onFocus={() => onMascotStateChange?.('email')}
            onBlur={() => onMascotStateChange?.('idle')}
            placeholder="you@example.com"
            icon={Mail}
            autoComplete="email"
            disabled={isLoading}
            error={errors.email}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.14 }}
        >
          <PasswordInput
            id="login-password"
            label="Password"
            value={password}
            onChange={(e) => {
              const val = e.target.value
              setPassword(val)
              if (errors.password) setErrors((p) => ({ ...p, password: '' }))
              if (serverError) setServerError('')
              const count =
                (EMAIL_REGEX.test(email.trim()) ? 1 : 0) + (val.length >= 1 ? 1 : 0)
              onValidFieldsChange?.(count)
            }}
            onFocus={() =>
              onMascotStateChange?.(passwordVisible ? 'peek' : 'password')
            }
            onBlur={() => onMascotStateChange?.('idle')}
            onVisibilityChange={(vis) => {
              setPasswordVisible(vis)
              onMascotStateChange?.(vis ? 'peek' : 'password')
            }}
            placeholder="Enter your password"
            autoComplete="current-password"
            disabled={isLoading}
            error={errors.password}
          />

          <div className="mt-2 flex justify-end">
            <Link
              to="/forgot-password"
              className="text-xs font-extrabold text-[#2563EB] transition hover:underline"
            >
              Forgot Password?
            </Link>
          </div>
        </motion.div>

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

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.2 }}
        >
          <AuthButton type="submit" loading={isLoading}>
            Sign In
          </AuthButton>
        </motion.div>
      </form>

      <p className="mt-7 text-center text-sm font-medium text-[#525252]">
        New to PlanIt?{' '}
        <Link
          to="/signup"
          className="font-extrabold text-[#2563EB] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  )
}
