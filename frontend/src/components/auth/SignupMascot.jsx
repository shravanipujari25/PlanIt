import { AnimatePresence, motion } from 'motion/react'

const CONFETTI = [
  { x: -60, y: -60, color: '#FDE047' },
  { x: 60, y: -55, color: '#FFFFFF' },
  { x: -45, y: -90, color: '#34D399' },
  { x: 50, y: -85, color: '#FDE047' },
]

export default function SignupMascot({
  completedSteps = 0,
  celebrating = false,
  compact = false,
}) {
  // Position of the Star Mascot along the 3-step staircase
  const positions = [
    { x: 38, y: 122 }, // Base (0 valid)
    { x: 86, y: 92 },  // Step 1
    { x: 158, y: 58 }, // Step 2
    { x: 230, y: 24 }, // Step 3 (All valid!)
  ]
  const pos = positions[Math.min(3, Math.max(0, completedSteps))]

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg
        viewBox="0 0 320 220"
        className={`${compact ? 'h-32 w-full max-w-[260px]' : 'h-56 w-full max-w-[330px]'} drop-shadow-[0_8px_0_#171717]`}
        fill="none"
        role="img"
        aria-label="Cheerful PlanIt star mascot climbing three progress steps"
      >
        {/* Step 1: Full Name */}
        <rect x="46" y="144" width="76" height="58" rx="10" fill="#FFFFFF" stroke="#171717" strokeWidth="4.5" />
        {/* Step 2: Email */}
        <rect x="122" y="110" width="76" height="92" rx="10" fill="#F7F7F2" stroke="#171717" strokeWidth="4.5" />
        {/* Step 3: Password */}
        <rect x="198" y="76" width="76" height="126" rx="10" fill="#FDE047" stroke="#171717" strokeWidth="4.5" />

        {/* Step Checkmarks */}
        {[
          { step: 1, cx: 84, cy: 173 },
          { step: 2, cx: 160, cy: 156 },
          { step: 3, cx: 236, cy: 139 },
        ].map((item) => {
          const done = completedSteps >= item.step
          return (
            <g key={item.step}>
              <circle
                cx={item.cx}
                cy={item.cy}
                r="13"
                fill={done ? '#2563EB' : '#FFFFFF'}
                stroke="#171717"
                strokeWidth="3"
              />
              {done && (
                <motion.path
                  d={`M${item.cx - 5} ${item.cy}L${item.cx - 1} ${item.cy + 4}L${item.cx + 6} ${item.cy - 4}`}
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.3 }}
                />
              )}
            </g>
          )
        })}

        {/* Animated Cheerful Star Mascot */}
        <motion.g
          animate={{
            x: pos.x,
            y: celebrating ? pos.y - 14 : pos.y,
          }}
          transition={{ type: 'spring', stiffness: 210, damping: 18 }}
        >
          {/* Confetti on celebration */}
          <AnimatePresence>
            {celebrating &&
              CONFETTI.map((c, idx) => (
                <motion.circle
                  key={idx}
                  cx={32}
                  cy={32}
                  r="5"
                  fill={c.color}
                  stroke="#171717"
                  strokeWidth="2"
                  initial={{ x: 0, y: 0, opacity: 1 }}
                  animate={{ x: c.x, y: c.y, opacity: [1, 1, 0] }}
                  transition={{ duration: 1.1, repeat: Infinity }}
                />
              ))}
          </AnimatePresence>

          {/* Star Body */}
          <path
            d="M32 2L40 20L60 22L45 35L49 54L32 44L15 54L19 35L4 22L24 20L32 2Z"
            fill="#FDE047"
            stroke="#171717"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="25" cy="27" r="3" fill="#171717" />
          <circle cx="39" cy="27" r="3" fill="#171717" />
          <path
            d="M25 35C28 39 36 39 39 35"
            stroke="#171717"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </motion.g>
      </svg>
    </div>
  )
}
