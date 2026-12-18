import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Check } from 'lucide-react'

const MICROCOPY = [
  'Nailed it!',
  'One step closer.',
  'Look at you making progress.',
]

export default function LittleVictories({ tasks = [], onToggle, onOpenDetails }) {
  const [expanded, setExpanded] = useState(true)

  if (tasks.length === 0) return null

  return (
    <div className="mt-6 rounded-3xl border border-[#E5E7EB] bg-emerald-50/50 p-4">
      <button
        type="button"
        onClick={() => setExpanded((p) => !p)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between text-left cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#171717] bg-[#FDE047] text-xs font-black">
            ★
          </span>
          <h3 className="text-sm font-black text-[#171717]">
            Little victories ({tasks.length})
          </h3>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-[#525252] transition-transform ${
            expanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 space-y-2">
              {tasks.map((task, idx) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white/80 px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onToggle(task)}
                      aria-label={`Reopen ${task.title}`}
                      className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-lg border-2 border-[#171717] bg-[#2563EB] text-white cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDetails(task)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <p className="truncate text-xs font-bold text-[#737373] line-through sm:text-sm">
                        {task.title}
                      </p>
                    </button>
                  </div>
                  <span className="shrink-0 text-[11px] font-extrabold text-emerald-700">
                    {MICROCOPY[idx % MICROCOPY.length]}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
