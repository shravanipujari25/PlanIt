import { motion } from 'motion/react'

export default function AlarmClockIllustration() {
  return (
    <div className="relative flex items-center justify-center">
      {/* Subtle Motion Trail */}
      <svg
        aria-hidden="true"
        viewBox="0 0 80 40"
        className="pointer-events-none mr-1 hidden h-10 w-16 opacity-50 sm:block"
        fill="none"
      >
        <motion.path
          d="M4 28C22 12 46 30 74 12"
          stroke="#171717"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="6 6"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9 }}
        />
      </svg>

      {/* Cheerful Alarm Clock Character Stretching Its Arms */}
      <motion.svg
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
        viewBox="0 0 180 160"
        className="h-32 w-36 sm:h-36 sm:w-44 drop-shadow-[0_6px_0_#171717]"
        fill="none"
        role="img"
        aria-label="Cheerful alarm clock character stretching its arms to start the day"
      >
        {/* Animated Sparkle Star */}
        <motion.path
          animate={{ scale: [0.85, 1.15, 0.85] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '28px 34px' }}
          d="M28 18L31.5 27.5L41 29L33.5 35.5L35.5 45L28 39.5L20.5 45L22.5 35.5L15 29L24.5 27.5L28 18Z"
          fill="#2563EB"
          stroke="#171717"
          strokeWidth="2.5"
        />

        {/* Stretching Left Arm */}
        <motion.path
          animate={{ rotate: [0, -8, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '48px 88px' }}
          d="M48 88C30 74 22 54 32 42"
          stroke="#171717"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="32" cy="41" r="7" fill="#FFFFFF" stroke="#171717" strokeWidth="3.5" />

        {/* Stretching Right Arm */}
        <motion.path
          animate={{ rotate: [0, 8, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '132px 88px' }}
          d="M132 88C150 74 158 54 148 42"
          stroke="#171717"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="148" cy="41" r="7" fill="#FFFFFF" stroke="#171717" strokeWidth="3.5" />

        {/* Clock Bells */}
        <path d="M50 38C44 26 56 16 68 24" fill="#2563EB" stroke="#171717" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M130 38C136 26 124 16 112 24" fill="#2563EB" stroke="#171717" strokeWidth="4.5" strokeLinecap="round" />

        {/* Clock Legs */}
        <path d="M72 132L64 148" stroke="#171717" strokeWidth="6" strokeLinecap="round" />
        <path d="M108 132L116 148" stroke="#171717" strokeWidth="6" strokeLinecap="round" />

        {/* Clock Body */}
        <circle cx="90" cy="88" r="48" fill="#FFFFFF" stroke="#171717" strokeWidth="5.5" />
        <circle cx="90" cy="88" r="38" fill="#F5F5F0" stroke="#171717" strokeWidth="2.5" />

        {/* Clock Hands + Cheerful Face */}
        <line x1="90" y1="88" x2="90" y2="62" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="90" y1="88" x2="108" y2="88" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="76" cy="82" r="4" fill="#171717" />
        <circle cx="104" cy="82" r="4" fill="#171717" />
        <path d="M80 100C85 107 95 107 100 100" stroke="#171717" strokeWidth="3.5" strokeLinecap="round" />
      </motion.svg>
    </div>
  )
}
