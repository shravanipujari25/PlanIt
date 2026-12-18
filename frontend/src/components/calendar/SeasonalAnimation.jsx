import { motion, useReducedMotion } from 'motion/react'

const PARTICLE_POSITIONS = [
  { left: '8%', delay: 0, duration: 7.5 },
  { left: '24%', delay: 1.4, duration: 8.5 },
  { left: '46%', delay: 0.7, duration: 7.8 },
  { left: '68%', delay: 2.1, duration: 8.2 },
  { left: '86%', delay: 1.0, duration: 7.2 },
]

export default function SeasonalAnimation({ animationType, primaryColor }) {
  const prefersReduced = useReducedMotion()
  if (prefersReduced) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[26px]"
    >
      {(animationType === 'snowfall' || animationType === 'winter') &&
        PARTICLE_POSITIONS.map((p, idx) => (
          <motion.span
            key={idx}
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 420, opacity: [0, 0.7, 0.7, 0] }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ left: p.left }}
            className="absolute top-0 text-xs select-none text-sky-400/70"
          >
            ❄
          </motion.span>
        ))}

      {animationType === 'hearts' &&
        PARTICLE_POSITIONS.map((p, idx) => (
          <motion.span
            key={idx}
            initial={{ y: 380, opacity: 0, scale: 0.8 }}
            animate={{ y: -20, opacity: [0, 0.6, 0], scale: [0.8, 1.05, 0.9] }}
            transition={{
              duration: p.duration + 1,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ left: p.left }}
            className="absolute top-0 text-xs select-none text-rose-400/60"
          >
            ♥
          </motion.span>
        ))}

      {(animationType === 'butterflies' || animationType === 'garden') &&
        PARTICLE_POSITIONS.slice(0, 3).map((p, idx) => (
          <motion.span
            key={idx}
            animate={{
              x: [0, 14, -10, 0],
              y: [0, -10, 6, 0],
              rotate: [-6, 6, -4, -6],
            }}
            transition={{
              duration: 5.5 + idx,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ left: p.left, top: `${18 + idx * 24}%` }}
            className="absolute text-sm opacity-45 select-none"
          >
            {animationType === 'butterflies' ? '🦋' : '🍃'}
          </motion.span>
        ))}

      {(animationType === 'sunrays' || animationType === 'summer') && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
          style={{ borderColor: primaryColor }}
          className="absolute -top-16 -right-16 h-44 w-44 rounded-full border-2 border-dashed opacity-20"
        />
      )}

      {animationType === 'rainfall' &&
        PARTICLE_POSITIONS.map((p, idx) => (
          <motion.span
            key={idx}
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 420, opacity: [0, 0.45, 0] }}
            transition={{
              duration: 2.8 + idx * 0.35,
              delay: p.delay * 0.5,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ left: p.left }}
            className="absolute top-0 h-5 w-0.5 rotate-12 rounded-full bg-blue-400/50"
          />
        ))}

      {animationType === 'balloons' && (
        <motion.div
          animate={{ y: [0, -14, 0], x: [0, 10, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-10 right-8 text-lg opacity-45 select-none"
        >
          🎈
        </motion.div>
      )}

      {animationType === 'coffee' &&
        [0, 1, 2].map((i) => (
          <motion.span
            key={i}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: -26, opacity: [0, 0.4, 0] }}
            transition={{
              duration: 3.6,
              delay: i * 1.1,
              repeat: Infinity,
              ease: 'easeOut',
            }}
            style={{ right: `${22 + i * 10}px`, top: '42px' }}
            className="absolute h-4 w-1.5 rounded-full bg-amber-800/20 blur-[1px]"
          />
        ))}

      {animationType === 'leaves' &&
        PARTICLE_POSITIONS.map((p, idx) => (
          <motion.span
            key={idx}
            initial={{ y: -16, x: 0, rotate: 0, opacity: 0 }}
            animate={{
              y: 420,
              x: [0, 18, -14, 10],
              rotate: [0, 90, 180, 270],
              opacity: [0, 0.65, 0.65, 0],
            }}
            transition={{
              duration: p.duration + 1.5,
              delay: p.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ left: p.left }}
            className="absolute top-0 text-xs select-none"
          >
            🍂
          </motion.span>
        ))}

      {animationType === 'magic' &&
        PARTICLE_POSITIONS.map((p, idx) => (
          <motion.span
            key={idx}
            animate={{ opacity: [0.2, 0.85, 0.2], scale: [0.85, 1.2, 0.85] }}
            transition={{
              duration: 2.8 + idx * 0.4,
              delay: p.delay * 0.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ left: p.left, top: `${14 + idx * 17}%` }}
            className="absolute text-xs text-amber-400 select-none"
          >
            ✦
          </motion.span>
        ))}
    </div>
  )
}
