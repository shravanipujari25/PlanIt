import { useState, useMemo, useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X, Download, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { format, startOfWeek, startOfMonth, startOfYear } from 'date-fns'
import { isIsoInRange } from '../../config/gardenAssets'
import { PlantSvg } from './AnimatedPlant'

export default function PlanItWrapped({
  isOpen,
  onClose,
  personalTasks,
  focusSessions,
  longestStreak,
  unlockedMilestonesCount,
  unlockedAchievementsCount,
}) {
  const [period, setPeriod] = useState('month') // 'week' | 'month' | 'year'
  const [slide, setSlide] = useState(0)

  useEffect(() => {
    if (!isOpen) return
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [isOpen, onClose])

  const summary = useMemo(() => {
    const now = new Date()
    const start =
      period === 'week'
        ? startOfWeek(now, { weekStartsOn: 1 })
        : period === 'month'
        ? startOfMonth(now)
        : startOfYear(now)

    const completed = personalTasks.filter(
      (t) => t.completed && isIsoInRange(t.completedAt, start, now)
    )
    const focusMins = focusSessions
      .filter((s) => isIsoInRange(s.completedAt, start, now))
      .reduce((sum, s) => sum + (s.durationMinutes || 0), 0)

    const dayCounts = {}
    for (const t of completed) {
      if (!t.completedAt) continue
      const d = format(new Date(`${t.completedAt.slice(0, 10)}T00:00:00`), 'EEEE')
      dayCounts[d] = (dayCounts[d] || 0) + 1
    }
    const topDay = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Today'

    return {
      completedCount: completed.length,
      focusHours: (focusMins / 60).toFixed(1),
      topDay,
      longestStreak,
      unlockedMilestonesCount,
      unlockedAchievementsCount,
    }
  }, [
    period,
    personalTasks,
    focusSessions,
    longestStreak,
    unlockedMilestonesCount,
    unlockedAchievementsCount,
  ])

  const slides = [
    {
      eyebrow: `${period.toUpperCase()} RECAP`,
      title: 'Look at everything you’ve grown.',
      stat: `${summary.completedCount} tasks`,
      caption: `You planted ${summary.completedCount} little wins and focused for ${summary.focusHours} hours.`,
      bg: 'bg-[#FDE047]',
    },
    {
      eyebrow: 'YOUR BRIGHTEST DAY',
      title: `${summary.topDay} was your power day!`,
      stat: `${summary.longestStreak} day streak`,
      caption: `You unlocked ${summary.unlockedMilestonesCount} garden rewards and ${summary.unlockedAchievementsCount} botanical stickers.`,
      bg: 'bg-[#DCFCE7]',
    },
    {
      eyebrow: 'GARDEN TRANSFORMATION',
      title: 'From a tiny seed to a living world.',
      stat: 'Before → After',
      caption: 'Every small effort stayed in your garden — no progress ever lost.',
      bg: 'bg-[#DBEAFE]',
      showComparison: true,
    },
  ]

  const handleDownloadCard = () => {
    // Privacy-safe recap export (no private task titles or journal entries)
    const safeRecap = {
      app: 'PlanIt — The Productivity Garden',
      period,
      generatedDate: format(new Date(), 'yyyy-MM-dd'),
      metrics: {
        completedTasks: summary.completedCount,
        focusHours: Number(summary.focusHours),
        mostProductiveDay: summary.topDay,
        longestStreakDays: summary.longestStreak,
        gardenPlantsUnlocked: summary.unlockedMilestonesCount,
        botanicalAchievements: summary.unlockedAchievementsCount,
      },
    }
    const blob = new Blob([JSON.stringify(safeRecap, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `planit-wrapped-${period}-${format(new Date(), 'yyyy-MM-dd')}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!isOpen) return null

  const activeSlide = slides[slide]

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 16 }}
          onClick={(e) => e.stopPropagation()}
          className={`relative w-full max-w-lg rounded-[32px] border-3 border-[#171717] ${activeSlide.bg} p-6 shadow-[0_10px_0_#171717] transition-colors`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex rounded-xl border-2 border-[#171717] bg-white p-0.5 text-[11px] font-extrabold">
              {['week', 'month', 'year'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setPeriod(p)
                    setSlide(0)
                  }}
                  className={`rounded-lg px-2.5 py-1 capitalize cursor-pointer ${
                    period === p ? 'bg-[#2563EB] text-white' : 'text-[#525252]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close PlanIt Wrapped"
              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#171717] bg-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <motion.div
            key={`${period}-${slide}`}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            className="my-6 text-center"
          >
            <span className="inline-flex items-center gap-1 rounded-full border border-[#171717] bg-white px-3 py-0.5 text-[10px] font-black tracking-wider uppercase">
              <Sparkles className="h-3 w-3 text-[#2563EB]" />
              {activeSlide.eyebrow}
            </span>
            <h3 className="mt-3 text-2xl font-black text-[#171717]">
              {activeSlide.title}
            </h3>
            <p className="mt-3 text-4xl font-black text-[#2563EB]">
              {activeSlide.stat}
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm font-semibold text-[#171717]">
              {activeSlide.caption}
            </p>

            {activeSlide.showComparison && (
              <div className="mt-5 flex items-center justify-center gap-6 rounded-2xl border-2 border-[#171717] bg-white p-4">
                <div className="flex flex-col items-center">
                  <PlantSvg plantType="seed" className="h-12 w-12" />
                  <span className="mt-1 text-[10px] font-black text-[#737373]">
                    Day 1
                  </span>
                </div>
                <span className="text-lg font-black text-[#2563EB]">→</span>
                <div className="flex flex-col items-center">
                  <PlantSvg
                    plantType={
                      summary.unlockedMilestonesCount >= 7 ? 'cherry' : 'sunflower'
                    }
                    className="h-14 w-14"
                  />
                  <span className="mt-1 text-[10px] font-black text-[#171717]">
                    Now
                  </span>
                </div>
              </div>
            )}
          </motion.div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={slide === 0}
                onClick={() => setSlide((s) => Math.max(0, s - 1))}
                aria-label="Previous slide"
                className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#171717] bg-white disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={slide === slides.length - 1}
                onClick={() => setSlide((s) => Math.min(slides.length - 1, s + 1))}
                aria-label="Next slide"
                className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#171717] bg-white disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleDownloadCard}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#2563EB] px-4 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] hover:bg-[#1D4ED8] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Download Recap
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
