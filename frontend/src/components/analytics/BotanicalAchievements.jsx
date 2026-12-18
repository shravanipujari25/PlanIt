import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Award, Lock, X, CheckCircle2 } from 'lucide-react'
import { BOTANICAL_ACHIEVEMENTS } from '../../config/achievementConfig'

export default function BotanicalAchievements({
  lifetimeCompleted,
  longestStreak,
  totalFocusMinutes,
  unlockedDates = {},
}) {
  const [activeAch, setActiveAch] = useState(null)

  useEffect(() => {
    if (!activeAch) return
    const handleEsc = (e) => {
      if (e.key === 'Escape') setActiveAch(null)
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [activeAch])

  const getProgress = (ach) => {
    const current =
      ach.type === 'tasks'
        ? lifetimeCompleted
        : ach.type === 'streak'
        ? longestStreak
        : totalFocusMinutes
    const unlocked = current >= ach.target || Boolean(unlockedDates[ach.id])
    const pct = Math.min(100, Math.round((current / ach.target) * 100))
    return { current, unlocked, pct }
  }

  return (
    <section className="rounded-3xl border-2 border-[#171717] bg-white p-5 shadow-[0_4px_0_#171717]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-black tracking-wider text-[#2563EB] uppercase">
            Botanical Scrapbook
          </span>
          <h3 className="text-lg font-black text-[#171717]">
            Your little collection.
          </h3>
        </div>
        <span className="text-xs font-extrabold text-[#525252]">
          {
            BOTANICAL_ACHIEVEMENTS.filter((a) => getProgress(a).unlocked).length
          }{' '}
          / {BOTANICAL_ACHIEVEMENTS.length} collected
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {BOTANICAL_ACHIEVEMENTS.map((ach) => {
          const { unlocked, pct } = getProgress(ach)
          return (
            <motion.button
              key={ach.id}
              type="button"
              whileHover={{ y: -3, rotate: unlocked ? -1 : 0 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setActiveAch(ach)}
              className={`flex flex-col items-center rounded-2xl border-2 p-3.5 text-center transition cursor-pointer ${
                unlocked
                  ? 'border-[#171717] bg-[#FFFEF5] shadow-[0_3px_0_#171717]'
                  : 'border-dashed border-[#D4D4D8] bg-[#FAFAFA] opacity-65 hover:opacity-90'
              }`}
            >
              <div
                style={{ backgroundColor: unlocked ? ach.color : '#E5E7EB' }}
                className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#171717]"
              >
                {unlocked ? (
                  <Award className="h-6 w-6 text-[#171717]" />
                ) : (
                  <Lock className="h-5 w-5 text-[#737373]" />
                )}
              </div>
              <p className="mt-2 text-xs font-black text-[#171717]">
                {ach.title}
              </p>
              <p className="mt-0.5 text-[10px] font-semibold text-[#737373]">
                {unlocked ? 'Unlocked' : `${pct}%`}
              </p>
            </motion.button>
          )
        })}
      </div>

      {/* Achievement Detail Modal */}
      <AnimatePresence>
        {activeAch && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
            onClick={() => setActiveAch(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.93 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm rounded-3xl border-3 border-[#171717] bg-[#FFFEF5] p-6 shadow-[0_8px_0_#171717]"
            >
              <button
                type="button"
                onClick={() => setActiveAch(null)}
                aria-label="Close achievement details"
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#171717] bg-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              {(() => {
                const info = getProgress(activeAch)
                return (
                  <div className="text-center">
                    <div
                      style={{
                        backgroundColor: info.unlocked ? activeAch.color : '#E5E7EB',
                      }}
                      className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#171717]"
                    >
                      {info.unlocked ? (
                        <CheckCircle2 className="h-8 w-8 text-[#171717]" />
                      ) : (
                        <Lock className="h-7 w-7 text-[#737373]" />
                      )}
                    </div>
                    <h4 className="mt-3 text-lg font-black text-[#171717]">
                      {activeAch.title}
                    </h4>
                    <p className="mt-1 text-xs font-medium text-[#525252]">
                      {activeAch.description}
                    </p>
                    <div className="mt-4 rounded-2xl border-2 border-[#171717] bg-white p-3 text-xs font-bold">
                      <p className="text-[#737373]">
                        Goal: <span className="text-[#171717]">{activeAch.conditionLabel}</span>
                      </p>
                      <p className="mt-1 text-[#2563EB]">
                        Progress: {Math.min(info.current, activeAch.target)} / {activeAch.target}
                      </p>
                      {info.unlocked && unlockedDates[activeAch.id] && (
                        <p className="mt-1 text-emerald-600">
                          Collected on {unlockedDates[activeAch.id]}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}
