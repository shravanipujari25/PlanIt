import { motion } from 'motion/react'
import { MoodSvg } from './DiaryStickers'
import { MOOD_OPTIONS } from './diaryConstants'

export default function MoodTracker({ selectedMood, onSelectMood }) {
  return (
    <div className="rounded-2xl border border-[#E5E2D4] bg-white/80 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-extrabold tracking-wide text-[#171717] uppercase">
          How&apos;s your heart today?
        </h3>
        {selectedMood && (
          <span className="text-[11px] font-bold text-[#2563EB] capitalize">
            Feeling {selectedMood}
          </span>
        )}
      </div>

      <div className="grid grid-cols-5 gap-2">
        {MOOD_OPTIONS.map((mood) => {
          const active = selectedMood === mood.id
          return (
            <motion.button
              key={mood.id}
              type="button"
              onClick={() => onSelectMood(active ? null : mood.id)}
              whileHover={{ y: -2 }}
              animate={active ? { scale: [1, 1.12, 1] } : { scale: 1 }}
              transition={{ duration: 0.25 }}
              aria-pressed={active}
              className={`flex flex-col items-center gap-1 rounded-2xl border-2 py-2 transition cursor-pointer ${
                active
                  ? `border-[#171717] ${mood.bg} shadow-[0_3px_0_#171717]`
                  : 'border-transparent bg-[#F5F5F0] hover:border-[#171717]/30'
              }`}
            >
              <MoodSvg id={mood.id} className="h-7 w-7" />
              <span className="text-[10px] font-extrabold text-[#171717]">
                {mood.label}
              </span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
