import { motion } from 'motion/react'
import { Bell, Calendar, Timer } from 'lucide-react'

export default function FloatingReminder({ parallaxX = 0, parallaxY = 0 }) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, x: 24, y: -12 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      style={{
        transform: `translate3d(${parallaxX * 16}px, ${parallaxY * -12}px, 0)`,
      }}
      className="relative w-60 select-none transition-transform duration-200 ease-out"
    >
      <motion.div
        animate={{ y: [0, 7, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
        whileHover={{ scale: 1.03, rotate: 1 }}
        className="relative cursor-default"
      >
        {/* Floating 3D-style stopwatch icon */}
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          className="shadow-soft-3d absolute -top-6 -left-5 z-10 flex h-12 w-12 -rotate-12 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#20C4E8]/15 to-[#1677EF]/15 text-[#1677EF]">
            <Timer className="h-5 w-5" />
          </div>
        </motion.div>

        {/* Reminder Card */}
        <div className="shadow-floating-card rotate-2 rounded-2xl bg-white p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1677EF]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#1677EF]">
              <Bell className="h-3 w-3" />
              Reminder
            </span>
            <span className="text-[11px] font-medium text-[#A3A3A3]">In 20 min</span>
          </div>

          <p className="text-sm font-semibold text-[#171717]">
            Review Weekly Study Plan
          </p>
          <p className="mt-0.5 text-xs text-[#737373]">
            Personal Workspace &bull; High Priority
          </p>

          <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#E5E7EB]/80 bg-[#FAFAFA] px-3 py-2 text-xs font-medium text-[#525252]">
            <Calendar className="h-3.5 w-3.5 text-[#1677EF]" />
            <span>Today, 4:30 PM</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
