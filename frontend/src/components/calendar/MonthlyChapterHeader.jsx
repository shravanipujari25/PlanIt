import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { MonthlyHeadingSvg } from './SeasonalIllustrations'

export default function MonthlyChapterHeader({ theme, year }) {
  const prefersReduced = useReducedMotion()

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${theme.monthIndex}-${year}`}
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
        animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        style={{
          backgroundColor: theme.secondaryColor,
          borderColor: theme.borderColor,
        }}
        className="flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              style={{
                backgroundColor: theme.primaryColor,
              }}
              className="rounded-full px-2.5 py-0.5 text-[10px] font-black tracking-wider text-white uppercase"
            >
              {theme.chapterNumber}
            </span>
            <span className="text-[11px] font-extrabold text-[#525252]">
              {year}
            </span>
          </div>

          <h2 className="mt-1 truncate text-base font-black text-[#171717] sm:text-lg">
            {theme.monthName} — {theme.themeName}
          </h2>
          <p
            style={{ fontFamily: 'var(--font-handwriting)' }}
            className="truncate text-xs font-bold text-[#525252]"
          >
            {theme.subtitle}
          </p>
        </div>

        <motion.div
          initial={prefersReduced ? false : { rotate: -6, scale: 0.9 }}
          animate={prefersReduced ? false : { rotate: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 240, damping: 18 }}
          className="shrink-0 rounded-2xl border-2 border-[#171717] bg-white p-1.5 shadow-[0_2px_0_#171717]"
        >
          <MonthlyHeadingSvg monthIndex={theme.monthIndex} className="h-10 w-10" />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
