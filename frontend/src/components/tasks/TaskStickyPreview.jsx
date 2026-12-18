import { AnimatePresence, motion } from 'motion/react'
import { CalendarDays, Clock } from 'lucide-react'

const NOTE_THEMES = {
  Low: {
    bg: 'bg-[#DCFCE7]',
    badge: 'bg-emerald-500 text-white',
    rotate: -2,
    label: 'Take it easy',
  },
  Medium: {
    bg: 'bg-[#FDE047]',
    badge: 'bg-[#171717] text-[#FDE047]',
    rotate: 1.5,
    label: "Let's do this",
  },
  High: {
    bg: 'bg-[#DBEAFE]',
    badge: 'bg-[#2563EB] text-white',
    rotate: 2.5,
    label: 'On a mission',
  },
}

export default function TaskStickyPreview({
  title,
  description,
  priority = 'Medium',
  dueDate,
  dueTime,
  animationPhase = 'idle', // 'idle' | 'plane' | 'eraser'
  compact = false,
}) {
  const theme = NOTE_THEMES[priority] || NOTE_THEMES.Medium
  const hasContent = Boolean(title?.trim() || description?.trim())

  return (
    <div
      className={`relative flex h-full flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-[#171717] bg-[#F5F5F0] ${
        compact ? 'p-4' : 'p-6'
      }`}
      style={{
        backgroundImage: 'radial-gradient(#17171722 1.15px, transparent 1.15px)',
        backgroundSize: '18px 18px',
      }}
    >
      {/* Hand-drawn decorative star top-right */}
      <svg
        aria-hidden="true"
        viewBox="0 0 36 36"
        className="pointer-events-none absolute top-4 right-4 h-7 w-7 opacity-80"
        fill="none"
      >
        <path
          d="M18 3L21.5 13L32 14.5L24 21L26 31.5L18 26L10 31.5L12 21L4 14.5L14.5 13L18 3Z"
          fill="#FDE047"
          stroke="#171717"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>

      {/* Hand-drawn curved arrow */}
      {!compact && (
        <svg
          aria-hidden="true"
          viewBox="0 0 80 44"
          className="pointer-events-none mb-2 h-8 w-16 self-start opacity-60"
          fill="none"
        >
          <path
            d="M6 10C26 6 44 16 62 34"
            stroke="#171717"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M52 34L64 36L62 24"
            stroke="#171717"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Paper Plane Success Animation (Create Mode) */}
      <AnimatePresence mode="wait">
        {animationPhase === 'plane' ? (
          <motion.div
            key="paper-plane"
            initial={{ scale: 0.7, opacity: 0, x: 0, y: 0 }}
            animate={{
              scale: [0.85, 1.1, 0.9],
              opacity: [1, 1, 0],
              x: [0, 30, 140],
              y: [0, -25, -110],
              rotate: [-6, -12, -22],
            }}
            transition={{ duration: 0.75, ease: 'easeInOut' }}
            className="flex flex-col items-center justify-center py-10"
          >
            <svg viewBox="0 0 96 96" className="h-24 w-24 drop-shadow-[0_6px_0_#171717]" fill="none">
              <path
                d="M10 46L86 14L62 82L44 54L10 46Z"
                fill="#FFFFFF"
                stroke="#171717"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              <path d="M86 14L44 54" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </motion.div>
        ) : (
          /* Physical Sticky Note */
          <motion.div
            key="sticky-note"
            animate={{
              rotate: theme.rotate,
              scale: 1,
            }}
            transition={{ type: 'spring', stiffness: 240, damping: 20 }}
            className={`relative w-full max-w-[260px] rounded-2xl border-2 border-[#171717] p-5 shadow-[0_8px_0_#171717] transition-colors duration-300 ${theme.bg}`}
          >
            {/* Decorative Masking Tape */}
            <div
              aria-hidden="true"
              className="mx-auto -mt-8 mb-3 h-5 w-20 -rotate-2 rounded-sm border-2 border-[#171717] bg-white/90 shadow-2xs"
            />

            {/* Priority Badge */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <span
                className={`rounded-full border border-[#171717] px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${theme.badge}`}
              >
                {priority} &bull; {theme.label}
              </span>
            </div>

            {/* Eraser Animation Overlay (Edit Mode) */}
            {animationPhase === 'eraser' && (
              <motion.div
                initial={{ x: -30, opacity: 0 }}
                animate={{ x: [0, 140, 180], opacity: [1, 1, 0] }}
                transition={{ duration: 0.65, ease: 'easeInOut' }}
                className="pointer-events-none absolute top-14 left-3 z-20"
              >
                <svg viewBox="0 0 48 32" className="h-9 w-12" fill="none">
                  <rect x="2" y="4" width="44" height="24" rx="6" fill="#FDA4AF" stroke="#171717" strokeWidth="3.5" />
                  <rect x="26" y="4" width="20" height="24" rx="4" fill="#2563EB" stroke="#171717" strokeWidth="3.5" />
                </svg>
              </motion.div>
            )}

            {/* Task Title */}
            <motion.h3
              key={title || 'empty-title'}
              initial={{ opacity: 0.5, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
              className="break-words text-base font-black leading-snug text-[#171717]"
            >
              {title?.trim() ? title : 'Your next little win.'}
            </motion.h3>

            {/* Description Preview */}
            {!compact && (
              <p className="mt-2 line-clamp-3 break-words text-xs font-medium leading-relaxed text-[#171717]/80">
                {description?.trim()
                  ? description
                  : 'Add a quick note or keep it short and sweet.'}
              </p>
            )}

            {/* Date & Time Footer */}
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#171717]/20 pt-3 text-[11px] font-bold text-[#171717]">
              <motion.span
                key={dueDate || 'no-date'}
                initial={{ scale: 0.92 }}
                animate={{ scale: 1 }}
                className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2 py-0.5"
              >
                <CalendarDays className="h-3 w-3 text-[#2563EB]" />
                {dueDate || 'Anytime'}
              </motion.span>
              {dueTime && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2 py-0.5">
                  <Clock className="h-3 w-3 text-[#2563EB]" />
                  {dueTime}
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Encouragement Caption */}
      <p className="mt-4 text-center text-xs font-extrabold text-[#525252]">
        {hasContent
          ? 'Look at that! Your plan is coming to life.'
          : 'Your next little win.'}
      </p>
    </div>
  )
}
