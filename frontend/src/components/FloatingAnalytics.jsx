import { motion } from 'motion/react'
import { TrendingUp } from 'lucide-react'

const BAR_DATA = [
  { day: 'M', height: '48%', active: false },
  { day: 'T', height: '72%', active: false },
  { day: 'W', height: '60%', active: false },
  { day: 'T', height: '88%', active: true },
  { day: 'F', height: '68%', active: false },
  { day: 'S', height: '42%', active: false },
]

export default function FloatingAnalytics({ parallaxX = 0, parallaxY = 0 }) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, x: 24, y: 16 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.7, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
      style={{
        transform: `translate3d(${parallaxX * 14}px, ${parallaxY * 14}px, 0)`,
      }}
      className="relative w-60 select-none transition-transform duration-200 ease-out"
    >
      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        whileHover={{ scale: 1.03, rotate: 0 }}
        className="shadow-floating-card rotate-2 cursor-default rounded-2xl bg-white p-4"
      >
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#171717]">
              Productivity Overview
            </p>
            <p className="text-[11px] text-[#A3A3A3]">Daily goal on track</p>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#20C4E8]/15 text-[#1677EF]">
            <TrendingUp className="h-4 w-4" />
          </div>
        </div>

        {/* Mini bar chart */}
        <div className="mb-3 flex h-16 items-end justify-between gap-2 rounded-xl border border-[#E5E7EB]/60 bg-[#FAFAFA] px-3 pt-3 pb-2">
          {BAR_DATA.map((bar, index) => (
            <div key={index} className="flex flex-1 flex-col items-center gap-1 h-full justify-end">
              <div
                className={`w-full rounded-t-md transition-all ${
                  bar.active
                    ? 'bg-gradient-to-t from-[#1677EF] to-[#20C4E8]'
                    : 'bg-[#1677EF]/25'
                }`}
                style={{ height: bar.height }}
              />
              <span className="text-[9px] font-medium text-[#A3A3A3]">{bar.day}</span>
            </div>
          ))}
        </div>

        {/* Completed count & daily progress */}
        <div className="flex items-center justify-between text-xs">
          <div>
            <span className="font-bold text-[#171717]">14</span>
            <span className="ml-1 text-[#737373]">tasks completed</span>
          </div>
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600">
            82%
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
          <div className="h-full w-[82%] rounded-full bg-gradient-to-r from-[#1677EF] to-[#20C4E8]" />
        </div>
      </motion.div>
    </motion.div>
  )
}
