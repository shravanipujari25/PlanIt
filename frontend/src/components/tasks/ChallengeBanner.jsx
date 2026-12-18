import { motion } from 'motion/react'
import { Sparkles } from 'lucide-react'
import { usePlanIt } from '../../context/PlanItContext'
import { TODAY_ISO } from '../../data/demoData'

export default function ChallengeBanner() {
  const { tasks, xp } = usePlanIt()

  const todaysPersonal = tasks.filter(
    (t) => !t.archived && !t.projectId && t.dueDate === TODAY_ISO
  )
  const total = todaysPersonal.length
  const completed = todaysPersonal.filter((t) => t.completed).length
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0

  let heading = 'Ready, player one?'
  let sub = 'No missions scheduled today — add one whenever you are ready.'

  if (total > 0) {
    sub = `${completed} of ${total} tasks conquered.`
    if (completed === 0) {
      heading = 'Ready, player one?'
    } else if (pct === 100) {
      heading = 'Mission accomplished!'
    } else if (pct >= 50) {
      heading = 'Look at you go!'
    } else {
      heading = "That's a great start!"
    }
  }

  return (
    <div className="flex flex-col justify-between gap-4 rounded-[28px] border-2 border-[#171717] bg-[#FDE047] p-5 shadow-[0_5px_0_#171717] sm:flex-row sm:items-center">
      <div className="flex items-center gap-4">
        {/* Cheerful Star Character Reacting to Progress */}
        <motion.svg
          animate={pct === 100 && total > 0 ? { y: [0, -6, 0], rotate: [-3, 3, -3] } : { y: [0, -3, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          viewBox="0 0 64 64"
          className="h-14 w-14 shrink-0 drop-shadow-[0_3px_0_#171717]"
          fill="none"
          role="img"
          aria-label="Daily challenge star character"
        >
          <path
            d="M32 4L39.5 21L58 23L44 35.5L47.5 54L32 44.5L16.5 54L20 35.5L6 23L24.5 21L32 4Z"
            fill={pct === 100 && total > 0 ? '#2563EB' : '#FFFFFF'}
            stroke="#171717"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="27" cy="29" r="2.5" fill={pct === 100 && total > 0 ? '#FFFFFF' : '#171717'} />
          <circle cx="37" cy="29" r="2.5" fill={pct === 100 && total > 0 ? '#FFFFFF' : '#171717'} />
          <path
            d={pct >= 50 ? 'M26 36C29 41 35 41 38 36' : 'M27 37C30 39 34 39 37 37'}
            stroke={pct === 100 && total > 0 ? '#FFFFFF' : '#171717'}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </motion.svg>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-black text-[#171717] sm:text-lg">
              {heading}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#171717] bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#2563EB]">
              <Sparkles className="h-3 w-3" />
              {xp} XP
            </span>
          </div>
          <p className="mt-0.5 text-xs font-bold text-[#171717]/80">{sub}</p>

          {total > 0 && (
            <div className="mt-2.5 flex items-center gap-2.5">
              <div className="h-2.5 w-44 max-w-full overflow-hidden rounded-full border-2 border-[#171717] bg-white sm:w-56">
                <motion.div
                  className="h-full bg-[#2563EB]"
                  initial={false}
                  animate={{ width: `${pct}%` }}
                  transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                />
              </div>
              <span className="text-xs font-black text-[#171717]">{pct}%</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
