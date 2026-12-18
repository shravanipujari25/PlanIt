import { motion, useReducedMotion } from 'motion/react'

const ITEMS = [
  'PLAN IT',
  'DO IT',
  'ACHIEVE IT',
  'REPEAT',
  'PLAN IT',
  'DO IT',
  'ACHIEVE IT',
  'REPEAT',
]

export default function MarqueeStrip() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div
      aria-label="PlanIt motto"
      className="overflow-hidden border-y-3 border-[#171717] bg-[#171717] py-3.5 text-white select-none"
    >
      {shouldReduceMotion ? (
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-6 px-4 text-sm font-black tracking-widest uppercase sm:text-base">
          <span>PLAN IT</span>
          <span className="text-[#FDE047]">✦</span>
          <span>DO IT</span>
          <span className="text-[#FDE047]">✦</span>
          <span>ACHIEVE IT</span>
          <span className="text-[#FDE047]">✦</span>
          <span>REPEAT</span>
        </div>
      ) : (
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          className="flex w-max items-center gap-8 whitespace-nowrap text-sm font-black tracking-widest uppercase sm:text-base"
        >
          {[...ITEMS, ...ITEMS].map((word, idx) => (
            <span key={idx} className="inline-flex items-center gap-8">
              <span>{word}</span>
              <span className="text-[#FDE047]">✦</span>
            </span>
          ))}
        </motion.div>
      )}
    </div>
  )
}
