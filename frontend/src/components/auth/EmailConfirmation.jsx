import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { MailCheck, ArrowLeft, RotateCw } from 'lucide-react'

const COOLDOWN_SECONDS = 60

export default function EmailConfirmation({ email = '', onResend }) {
  const [cooldown, setCooldown] = useState(COOLDOWN_SECONDS)
  const [isResending, setIsResending] = useState(false)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  const handleResend = async () => {
    if (cooldown > 0 || isResending) return
    setIsResending(true)
    try {
      if (onResend) {
        const res = await onResend(email)
        if (res?.ok) {
          setCooldown(COOLDOWN_SECONDS)
        }
      }
    } finally {
      setIsResending(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Animated Mail Icon */}
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.45, delay: 0.05 }}
        className="shadow-soft-3d mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white"
      >
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#1677EF]/15 to-[#20C4E8]/15 text-[#1677EF]"
        >
          <MailCheck className="h-6 w-6" />
        </motion.div>
      </motion.div>

      <h1 className="text-3xl font-extrabold tracking-tight text-[#171717]">
        Check your inbox
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#737373] sm:text-base">
        If an account exists with this email address, you&apos;ll receive a
        password reset link.
      </p>

      {/* Resend Option with 60s Cooldown */}
      <div className="mt-7 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-2xs">
        <p className="text-xs text-[#737373]">
          Didn&apos;t receive the email? Check your spam folder or request a new
          link.
        </p>
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || isResending}
          className={`mt-3 inline-flex items-center gap-2 text-xs font-semibold transition-colors ${
            cooldown > 0 || isResending
              ? 'cursor-not-allowed text-[#A3A3A3]'
              : 'cursor-pointer text-[#1677EF] hover:text-[#1266D4] hover:underline'
          }`}
        >
          <RotateCw
            className={`h-3.5 w-3.5 ${isResending ? 'animate-spin' : ''}`}
          />
          {cooldown > 0
            ? `Resend link available in ${cooldown}s`
            : 'Resend reset link'}
        </button>
      </div>

      {/* Back to Sign In */}
      <div className="mt-7 flex justify-center">
        <Link
          to="/login"
          className="group inline-flex items-center gap-2 text-sm font-semibold text-[#525252] transition-colors hover:text-[#171717]"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </motion.div>
  )
}
