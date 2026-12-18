import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'

const STEPS = [
  { key: 'nameValid', label: 'Full Name' },
  { key: 'emailValid', label: 'Email Address' },
  { key: 'passwordValid', label: 'Password' },
]

export default function SignupProgress({ validity }) {
  const allValid =
    validity.nameValid && validity.emailValid && validity.passwordValid

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2.5">
        {STEPS.map((step, idx) => {
          const done = Boolean(validity[step.key])
          return (
            <div
              key={step.key}
              className={`flex items-center gap-2 rounded-2xl border-2 border-[#171717] px-3 py-2 text-xs font-extrabold transition ${
                done
                  ? 'bg-[#FDE047] text-[#171717] shadow-[0_3px_0_#171717]'
                  : 'bg-white/15 text-white'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#171717] text-[10px] ${
                  done ? 'bg-[#2563EB] text-white' : 'bg-white text-[#171717]'
                }`}
              >
                {done ? <Check className="h-3 w-3 stroke-[3]" /> : idx + 1}
              </span>
              <span className="truncate">{step.label}</span>
            </div>
          )
        })}
      </div>

      <AnimatePresence>
        {allValid && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="rounded-2xl border-2 border-[#171717] bg-[#FDE047] px-4 py-2 text-center text-xs font-black text-[#171717] shadow-[0_3px_0_#171717]"
          >
            You&apos;re ready for your first little win!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
