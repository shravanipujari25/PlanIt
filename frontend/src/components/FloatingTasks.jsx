import { motion } from 'motion/react'
import { CheckCircle2, Circle } from 'lucide-react'

const SAMPLE_TASKS = [
  {
    title: 'Finalize portfolio outline',
    priority: 'High',
    priorityColor: 'bg-rose-50 text-rose-600 border-rose-200/70',
    progress: 100,
    barColor: 'bg-[#1677EF]',
    done: true,
  },
  {
    title: '30m Deep Focus reading',
    priority: 'Medium',
    priorityColor: 'bg-amber-50 text-amber-700 border-amber-200/70',
    progress: 65,
    barColor: 'bg-[#20C4E8]',
    done: false,
  },
  {
    title: 'Evening workout & stretch',
    priority: 'Low',
    priorityColor: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    progress: 30,
    barColor: 'bg-[#1677EF]/70',
    done: false,
  },
]

export default function FloatingTasks({ parallaxX = 0, parallaxY = 0 }) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, x: -24, y: 16 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
      style={{
        transform: `translate3d(${parallaxX * -16}px, ${parallaxY * 14}px, 0)`,
      }}
      className="relative w-64 select-none transition-transform duration-200 ease-out"
    >
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
        whileHover={{ scale: 1.03, rotate: 0 }}
        className="shadow-floating-card -rotate-2 cursor-default rounded-2xl bg-white p-4"
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold tracking-tight text-[#171717]">
            Today&apos;s Tasks
          </span>
          <span className="rounded-full bg-[#FAFAFA] px-2 py-0.5 text-[11px] font-semibold text-[#1677EF] border border-[#E5E7EB]">
            1 / 3 Done
          </span>
        </div>

        <div className="space-y-2.5">
          {SAMPLE_TASKS.map((task) => (
            <div
              key={task.title}
              className="rounded-xl border border-[#E5E7EB]/70 bg-[#FAFAFA]/80 p-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  {task.done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1677EF]" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 shrink-0 text-[#A3A3A3]" />
                  )}
                  <span
                    className={`truncate text-[11px] font-medium ${
                      task.done ? 'text-[#A3A3A3] line-through' : 'text-[#171717]'
                    }`}
                  >
                    {task.title}
                  </span>
                </div>
                <span
                  className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[9px] font-semibold ${task.priorityColor}`}
                >
                  {task.priority}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]/70">
                <div
                  className={`h-full rounded-full ${task.barColor}`}
                  style={{ width: `${task.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}
