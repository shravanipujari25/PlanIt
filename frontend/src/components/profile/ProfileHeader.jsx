import { motion, useReducedMotion } from 'motion/react'
import { Sparkles } from 'lucide-react'

export default function ProfileHeader() {
  const prefersReduced = useReducedMotion()

  return (
    <div className="relative flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-extrabold tracking-[0.22em] text-[#2563EB] uppercase">
            One of a kind
          </span>
          <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
        </div>

        <h1 className="mt-1 text-3xl font-black tracking-tight text-[#171717] sm:text-4xl">
          The little world of{' '}
          <span className="relative inline-block">
            <span className="relative z-10">you.</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 90 14"
              className="mt-0.5 h-3 w-20"
              fill="none"
            >
              <motion.path
                d="M2 8C28 2 60 11 88 4"
                stroke="#FDE047"
                strokeWidth="7"
                strokeLinecap="round"
                initial={prefersReduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55 }}
              />
            </svg>
          </span>
        </h1>

        <p className="mt-1 text-xs font-medium text-[#737373] sm:text-sm">
          A little corner of PlanIt that&apos;s entirely yours.
        </p>
      </div>

      {/* Subtle Decorative Stars */}
      <div aria-hidden="true" className="hidden items-center gap-2 sm:flex">
        <span className="text-lg text-[#FDE047]">✦</span>
        <span className="text-sm text-[#2563EB]">✦</span>
      </div>
    </div>
  )
}
