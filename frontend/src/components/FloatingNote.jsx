import { motion } from 'motion/react'
import { Check } from 'lucide-react'

export default function FloatingNote({ parallaxX = 0, parallaxY = 0 }) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, x: -24, y: -12 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      style={{
        transform: `translate3d(${parallaxX * -14}px, ${parallaxY * -14}px, 0)`,
      }}
      className="relative w-56 select-none transition-transform duration-200 ease-out"
    >
      <motion.div
        animate={{ y: [0, -7, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        whileHover={{ scale: 1.03, rotate: -1 }}
        className="relative cursor-default"
      >
        {/* Layered white cards behind the sticky note */}
        <div className="absolute -top-2.5 left-3 h-full w-full -rotate-6 rounded-2xl border border-[#E5E7EB]/80 bg-white/85 shadow-sm" />
        <div className="absolute -top-1 left-1.5 h-full w-full rotate-3 rounded-2xl border border-[#E5E7EB]/90 bg-white/95 shadow-sm" />

        {/* Yellow sticky note */}
        <div className="shadow-sticky-note relative -rotate-3 rounded-2xl border border-[#F2E27D] bg-gradient-to-br from-[#FFF5AD] via-[#FFF29A] to-[#FCE97B] p-5">
          {/* Subtle top pin/tape highlight */}
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#E6D15C]/60" />
          <p
            style={{ fontFamily: 'var(--font-handwriting)' }}
            className="text-[15px] leading-snug font-medium text-[#3F3A1D]"
          >
            &ldquo;Small steps today lead to big achievements tomorrow.&rdquo;
          </p>
        </div>

        {/* Floating blue checkmark 3D badge */}
        <motion.div
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          className="shadow-soft-3d absolute -right-4 -bottom-5 flex h-12 w-12 rotate-6 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#1677EF] to-[#20C4E8] text-white shadow-inner">
            <Check className="h-4.5 w-4.5 stroke-[2.75]" />
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
