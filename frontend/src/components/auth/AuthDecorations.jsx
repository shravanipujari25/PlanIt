import { motion } from 'motion/react'

export default function AuthDecorations({ variant = 'yellow' }) {
  const starFill = variant === 'yellow' ? '#2563EB' : '#FDE047'
  const strokeColor = variant === 'blue' ? '#FFFFFF' : '#171717'

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Subtle hand-drawn star top-right */}
      <motion.svg
        animate={{ rotate: [0, 10, 0], y: [0, -5, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        viewBox="0 0 48 48"
        className="absolute top-10 right-8 h-10 w-10"
        fill="none"
      >
        <path
          d="M24 3L29.5 16.5L44 18L33 27.5L36 42L24 34.5L12 42L15 27.5L4 18L18.5 16.5L24 3Z"
          fill={starFill}
          stroke="#171717"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </motion.svg>

      {/* Hand-drawn curved stroke */}
      <svg
        viewBox="0 0 160 44"
        className="absolute bottom-14 right-8 h-9 w-32 opacity-40"
        fill="none"
      >
        <motion.path
          d="M4 32C42 8 98 38 154 10"
          stroke={strokeColor}
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.1, delay: 0.3 }}
        />
      </svg>

      {/* Small checkmark doodle */}
      <svg
        viewBox="0 0 40 40"
        className="absolute top-1/3 left-6 h-8 w-8 opacity-45"
        fill="none"
      >
        <motion.path
          d="M6 21L15 30L34 10"
          stroke={strokeColor}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, delay: 0.45 }}
        />
      </svg>
    </div>
  )
}
