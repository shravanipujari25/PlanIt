import { motion, useReducedMotion } from 'motion/react'
import { getMonthTheme } from '../../config/calendarThemes'

export default function SeasonalGarden({ monthIndex, isInView }) {
  const prefersReduced = useReducedMotion()
  const theme = getMonthTheme(monthIndex)

  if (prefersReduced || !isInView) {
    return (
      <div className="pointer-events-none absolute top-3 left-3 z-20 rounded-full border-2 border-[#171717] bg-white/90 px-3 py-1 text-[10px] font-black text-[#171717]">
        {theme.monthName} Garden — {theme.themeName}
      </div>
    )
  }

  return (
    <>
      <div
        style={{ backgroundColor: theme.secondaryColor }}
        className="pointer-events-none absolute top-3 left-3 z-20 rounded-full border-2 border-[#171717] px-3 py-1 text-[10px] font-black text-[#171717] shadow-[0_2px_0_#171717]"
      >
        {theme.monthName} Season: {theme.themeName}
      </div>

      {/* Subtle Seasonal Atmosphere Particles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      >
        {(theme.animationType === 'snowfall' || theme.animationType === 'winter') &&
          [12, 30, 52, 74, 88].map((left, i) => (
            <motion.span
              key={i}
              initial={{ y: -15, opacity: 0 }}
              animate={{ y: 290, opacity: [0, 0.75, 0] }}
              transition={{
                duration: 6 + i,
                delay: i * 0.8,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{ left: `${left}%` }}
              className="absolute top-0 text-xs text-sky-400"
            >
              ❄
            </motion.span>
          ))}

        {theme.animationType === 'hearts' &&
          [18, 45, 72].map((left, i) => (
            <motion.span
              key={i}
              initial={{ y: 240, opacity: 0 }}
              animate={{ y: 10, opacity: [0, 0.65, 0] }}
              transition={{
                duration: 5.5 + i,
                delay: i * 1.1,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{ left: `${left}%` }}
              className="absolute top-0 text-xs text-rose-400"
            >
              ♥
            </motion.span>
          ))}

        {theme.animationType === 'rainfall' &&
          [15, 32, 48, 65, 82].map((left, i) => (
            <motion.span
              key={i}
              initial={{ y: -15, opacity: 0 }}
              animate={{ y: 280, opacity: [0, 0.5, 0] }}
              transition={{
                duration: 2.1 + i * 0.25,
                delay: i * 0.3,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{ left: `${left}%` }}
              className="absolute top-0 h-5 w-0.5 rotate-12 rounded-full bg-blue-400/50"
            />
          ))}

        {(theme.animationType === 'leaves' || theme.animationType === 'coffee') &&
          [16, 40, 66, 84].map((left, i) => (
            <motion.span
              key={i}
              initial={{ y: -15, opacity: 0, rotate: 0 }}
              animate={{
                y: 280,
                x: [0, 14, -10],
                rotate: [0, 140, 260],
                opacity: [0, 0.75, 0],
              }}
              transition={{
                duration: 6.5 + i,
                delay: i * 0.9,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{ left: `${left}%` }}
              className="absolute top-0 text-xs"
            >
              🍂
            </motion.span>
          ))}

        {theme.animationType === 'magic' &&
          [20, 42, 64, 82].map((left, i) => (
            <motion.span
              key={i}
              animate={{ opacity: [0.2, 0.95, 0.2], scale: [0.8, 1.2, 0.8] }}
              transition={{
                duration: 2.6 + i * 0.4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{ left: `${left}%`, top: `${18 + i * 12}%` }}
              className="absolute text-xs text-amber-400"
            >
              ✦
            </motion.span>
          ))}
      </div>
    </>
  )
}
