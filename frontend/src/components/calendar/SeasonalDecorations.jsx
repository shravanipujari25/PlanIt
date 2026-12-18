import { motion, useReducedMotion } from 'motion/react'

export function SeasonalWashiTape({ theme }) {
  return (
    <>
      {/* Top-Left Washi Tape */}
      <div
        aria-hidden="true"
        style={{ backgroundImage: theme.washiPattern }}
        className="pointer-events-none absolute -top-2.5 left-8 z-20 h-5 w-20 -rotate-3 rounded-xs border border-[#171717]/20 opacity-90 shadow-xs"
      />
      {/* Top-Right Washi Tape */}
      <div
        aria-hidden="true"
        style={{ backgroundImage: theme.washiPattern }}
        className="pointer-events-none absolute -top-2.5 right-8 z-20 h-5 w-20 rotate-3 rounded-xs border border-[#171717]/20 opacity-90 shadow-xs"
      />
    </>
  )
}

export function SeasonalPageCorners({ theme }) {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <svg
        viewBox="0 0 36 36"
        className="absolute bottom-2 left-2 h-7 w-7 opacity-40"
        fill="none"
      >
        <path
          d="M4 20V32H16"
          stroke={theme.primaryColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="8" cy="28" r="2" fill={theme.accentColor} />
      </svg>
      <svg
        viewBox="0 0 36 36"
        className="absolute right-2 bottom-2 h-7 w-7 opacity-40"
        fill="none"
      >
        <path
          d="M32 20V32H20"
          stroke={theme.primaryColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="28" cy="28" r="2" fill={theme.accentColor} />
      </svg>
    </div>
  )
}

export function SeasonalStickyNote({ theme }) {
  const prefersReduced = useReducedMotion()

  return (
    <motion.div
      key={theme.monthIndex}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, rotate: -2, y: 6 }}
      animate={prefersReduced ? { opacity: 1 } : { opacity: 1, rotate: -1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        backgroundColor: theme.stickyBg,
        borderColor: theme.borderColor,
      }}
      className="relative mt-4 rounded-2xl border-2 px-4 py-3 shadow-xs"
    >
      <div
        aria-hidden="true"
        style={{ backgroundColor: theme.primaryColor }}
        className="absolute -top-2 left-1/2 h-3.5 w-10 -translate-x-1/2 rounded-xs opacity-70"
      />
      <p className="text-[10px] font-black tracking-wider text-[#525252] uppercase">
        Monthly Note
      </p>
      <p
        style={{ fontFamily: 'var(--font-handwriting)' }}
        className="mt-0.5 text-sm font-bold text-[#171717]"
      >
        &ldquo;{theme.motivationalMessage}&rdquo;
      </p>
    </motion.div>
  )
}

export default function SeasonalDecorations({ theme }) {
  return (
    <>
      <SeasonalWashiTape theme={theme} />
      <SeasonalPageCorners theme={theme} />
    </>
  )
}
