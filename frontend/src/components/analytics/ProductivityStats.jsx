import { useEffect, useState } from 'react'
import { motion, animate, useReducedMotion } from 'motion/react'

function AnimatedNumber({ value, suffix = '' }) {
  const prefersReduced = useReducedMotion()
  const [display, setDisplay] = useState(value)

  useEffect(() => {
    if (prefersReduced) {
      return
    }
    const controls = animate(0, value, {
      duration: 0.65,
      ease: 'easeOut',
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    })
    return () => controls.stop()
  }, [value, prefersReduced])

  const shown = prefersReduced ? value : display
  return (
    <span>
      {shown}
      {suffix}
    </span>
  )
}

function BloomingFlowerIcon() {
  return (
    <motion.svg
      viewBox="0 0 40 40"
      className="h-10 w-10"
      fill="none"
      animate={{ rotate: [-3, 3, -3] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path d="M20 35V20" stroke="#15803D" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="20" cy="11" r="4" fill="#FDA4AF" stroke="#171717" strokeWidth="2" />
      <circle cx="26" cy="15" r="4" fill="#FDA4AF" stroke="#171717" strokeWidth="2" />
      <circle cx="14" cy="15" r="4" fill="#FDA4AF" stroke="#171717" strokeWidth="2" />
      <circle cx="20" cy="15" r="3.5" fill="#FDE047" stroke="#171717" strokeWidth="2" />
    </motion.svg>
  )
}

function GrowingPlantIcon() {
  return (
    <motion.svg
      viewBox="0 0 40 40"
      className="h-10 w-10"
      fill="none"
      animate={{ y: [0, -2, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path d="M20 34V16" stroke="#15803D" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M20 22C20 15 27 12 31 14C31 19 26 23 20 22Z" fill="#4ADE80" stroke="#171717" strokeWidth="2" />
      <path d="M20 25C20 18 13 15 9 17C9 22 14 26 20 25Z" fill="#86EFAC" stroke="#171717" strokeWidth="2" />
    </motion.svg>
  )
}

function WateringCanIcon() {
  return (
    <motion.svg
      viewBox="0 0 40 40"
      className="h-10 w-10"
      fill="none"
      animate={{ rotate: [0, -6, 0] }}
      transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
    >
      <rect x="13" y="16" width="16" height="14" rx="4" fill="#60A5FA" stroke="#171717" strokeWidth="2.2" />
      <path d="M13 21L6 15" stroke="#171717" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M29 19H32C34 19 34 25 32 25H29" stroke="#171717" strokeWidth="2.2" />
      <circle cx="5" cy="20" r="1.5" fill="#2563EB" />
      <circle cx="7" cy="24" r="1.5" fill="#2563EB" />
    </motion.svg>
  )
}

function GlowingSunshineIcon() {
  return (
    <motion.svg
      viewBox="0 0 40 40"
      className="h-10 w-10"
      fill="none"
      animate={{ rotate: 360 }}
      transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
    >
      <circle cx="20" cy="20" r="7" fill="#FDE047" stroke="#171717" strokeWidth="2.2" />
      <path d="M20 6V9M20 31V34M6 20H9M31 20H34M10 10L12.5 12.5M27.5 27.5L30 30M30 10L27.5 12.5M12.5 27.5L10 30" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
    </motion.svg>
  )
}

export default function ProductivityStats({
  completedCount,
  prevCompletedCount,
  completionRate,
  totalFocusMinutes,
  currentStreak,
}) {
  const focusHours = (totalFocusMinutes / 60).toFixed(1)
  const delta =
    prevCompletedCount !== null ? completedCount - prevCompletedCount : null

  const cards = [
    {
      label: 'Tasks completed',
      value: <AnimatedNumber value={completedCount} />,
      sub:
        delta !== null
          ? delta >= 0
            ? `+${delta} vs previous period`
            : `${delta} vs previous period`
          : 'Total personal wins',
      bg: 'bg-[#FFFEF5]',
      icon: <BloomingFlowerIcon />,
    },
    {
      label: 'Task completion rate',
      value: <AnimatedNumber value={completionRate} suffix="%" />,
      sub: completionRate >= 70 ? 'Steady blooming pace' : 'Room to grow gently',
      bg: 'bg-[#F0FDF4]',
      icon: <GrowingPlantIcon />,
    },
    {
      label: 'Total focus time',
      value: `${focusHours}h`,
      sub: `${totalFocusMinutes} mins watering your goals`,
      bg: 'bg-[#EFF6FF]',
      icon: <WateringCanIcon />,
    },
    {
      label: 'Current productivity streak',
      value: (
        <>
          <AnimatedNumber value={currentStreak} />{' '}
          <span className="text-base font-bold">days</span>
        </>
      ),
      sub: currentStreak > 0 ? 'Keep the sunshine going!' : 'Complete a task today to start',
      bg: 'bg-[#FEFCE8]',
      icon: <GlowingSunshineIcon />,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, idx) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05 }}
          whileHover={{ y: -3 }}
          className={`flex items-center justify-between gap-3 rounded-3xl border-2 border-[#171717] ${card.bg} p-4 shadow-[0_4px_0_#171717]`}
        >
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold tracking-wider text-[#525252] uppercase">
              {card.label}
            </p>
            <p className="mt-1 text-2xl font-black text-[#171717]">
              {card.value}
            </p>
            <p className="mt-0.5 truncate text-xs font-semibold text-[#737373]">
              {card.sub}
            </p>
          </div>
          <div className="shrink-0 rounded-2xl border-2 border-[#171717] bg-white p-2">
            {card.icon}
          </div>
        </motion.div>
      ))}
    </div>
  )
}
