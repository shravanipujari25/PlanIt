import { useMemo } from 'react'
import { motion } from 'motion/react'

function evaluateStrength(password) {
  if (!password) {
    return { score: 0, label: '', color: 'bg-[#E5E7EB]', text: 'text-[#737373]' }
  }
  let score = 0
  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password)) score += 1
  if (/[0-9]/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  const levels = [
    { label: 'Weak', color: 'bg-rose-500', text: 'text-rose-600' },
    { label: 'Weak', color: 'bg-rose-500', text: 'text-rose-600' },
    { label: 'Fair', color: 'bg-[#FDE047]', text: 'text-amber-700' },
    { label: 'Good', color: 'bg-[#2563EB]', text: 'text-[#2563EB]' },
    { label: 'Strong', color: 'bg-emerald-500', text: 'text-emerald-600' },
  ]
  return { score, ...levels[score] }
}

export default function PasswordStrength({ password = '' }) {
  const { score, label, color, text } = useMemo(
    () => evaluateStrength(password),
    [password]
  )

  if (!password) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-2.5 px-1"
    >
      <div className="flex items-center justify-between text-[11px] font-extrabold">
        <span className="text-[#737373]">Password strength</span>
        <span className={text}>{label}</span>
      </div>
      <div className="mt-1.5 grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className="h-2 overflow-hidden rounded-full border border-[#171717]/20 bg-[#F7F7F2]"
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: score >= step ? '100%' : '0%' }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
              className={`h-full ${color}`}
            />
          </div>
        ))}
      </div>
    </motion.div>
  )
}
