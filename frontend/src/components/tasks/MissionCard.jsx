import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Pin,
  Repeat,
  Link2,
  Clock,
  CalendarDays,
} from 'lucide-react'
import TaskActionMenu from './TaskActionMenu'
import { TODAY_ISO } from '../../data/demoData'

function PriorityIcon({ priority }) {
  if (priority === 'Low') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
        <path
          d="M5 19C5 10 10 5 19 5C19 14 14 19 5 19Z"
          fill="#34D399"
          stroke="#171717"
          strokeWidth="2"
        />
      </svg>
    )
  }
  if (priority === 'High') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
        <path
          d="M12 3C16 7 17 12 15.5 17H8.5C7 12 8 7 12 3Z"
          fill="#2563EB"
          stroke="#171717"
          strokeWidth="2"
        />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
      <path
        d="M13 2L5 13H12L11 22L19 11H12L13 2Z"
        fill="#FDE047"
        stroke="#171717"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const ACCENT_STRIP = {
  Low: 'bg-emerald-400',
  Medium: 'bg-[#FDE047]',
  High: 'bg-[#2563EB]',
}

export default function MissionCard({
  task,
  workspace,
  isNewReward = false,
  onToggle,
  onOpenDetails,
  onEdit,
  onPin,
  onDuplicate,
  onArchive,
  onDelete,
}) {
  const [showBurst, setShowBurst] = useState(false)

  const isOverdue = !task.completed && task.dueDate && task.dueDate < TODAY_ISO

  const handleCheck = () => {
    if (!task.completed) {
      setShowBurst(true)
      setTimeout(() => setShowBurst(false), 750)
    }
    onToggle(task)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className={`group relative flex items-center justify-between gap-3 rounded-2xl border bg-white p-3.5 pl-5 shadow-xs transition-shadow hover:shadow-md ${
        isOverdue ? 'border-rose-300' : 'border-[#E5E7EB] hover:border-[#171717]/40'
      }`}
    >
      {/* Left Priority Accent Strip */}
      <span
        aria-hidden="true"
        className={`absolute top-2.5 bottom-2.5 left-1.5 w-1.5 rounded-full ${
          ACCENT_STRIP[task.priority] || ACCENT_STRIP.Medium
        }`}
      />

      {/* Pushpin Badge on Corner when Pinned */}
      {task.pinned && (
        <motion.span
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          title="Pinned mission"
          className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full border border-[#171717] bg-[#FDE047] text-[#171717] shadow-2xs"
        >
          <Pin className="h-3 w-3" />
        </motion.span>
      )}

      {/* Star Burst + Floating +10 XP */}
      <AnimatePresence>
        {showBurst && (
          <motion.div
            initial={{ opacity: 1, y: 0, scale: 0.8 }}
            animate={{ opacity: 0, y: -24, scale: 1.15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="pointer-events-none absolute top-0 left-10 z-20 flex items-center gap-1.5 text-xs font-black text-[#2563EB]"
          >
            <span>✦</span>
            {isNewReward && (
              <span className="rounded-full border border-[#171717] bg-[#FDE047] px-2 py-0.5 text-[10px] text-[#171717]">
                +10 XP
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Left: Checkbox + Title + Metadata */}
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <motion.button
          type="button"
          whileTap={{ scale: 0.82 }}
          onClick={handleCheck}
          aria-label={
            task.completed ? `Reopen ${task.title}` : `Complete ${task.title}`
          }
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 border-[#171717] transition-colors cursor-pointer ${
            task.completed ? 'bg-[#2563EB] text-white' : 'bg-white hover:bg-[#F5F5F0]'
          }`}
        >
          {task.completed && (
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
              <motion.path
                d="M3 8.5L6.5 12L13 4.5"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.25 }}
              />
            </svg>
          )}
        </motion.button>

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onOpenDetails(task)}
            className="block w-full text-left cursor-pointer"
          >
            <p
              className={`truncate text-sm font-bold transition-colors ${
                task.completed
                  ? 'text-[#A3A3A3] line-through'
                  : 'text-[#171717] group-hover:text-[#2563EB]'
              }`}
            >
              {task.title}
            </p>
          </button>

          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#737373]">
            {workspace && (
              <span
                className="rounded-md px-2 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: `${workspace.color}18`,
                  color: workspace.color,
                }}
              >
                {workspace.name}
              </span>
            )}

            {task.dueDate && (
              <span
                className={`inline-flex items-center gap-1 ${
                  isOverdue ? 'font-extrabold text-rose-600' : ''
                }`}
              >
                <CalendarDays className="h-3 w-3" />
                {isOverdue ? `Overdue (${task.dueDate})` : task.dueDate}
              </span>
            )}

            {task.dueTime && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {task.dueTime}
              </span>
            )}

            {task.recurrence && task.recurrence !== 'None' && (
              <span className="inline-flex items-center gap-1 text-[#2563EB]">
                <Repeat className="h-3 w-3" />
                {task.recurrence}
              </span>
            )}

            {task.dependsOn?.length > 0 && (
              <span className="inline-flex items-center gap-1 text-amber-600">
                <Link2 className="h-3 w-3" />
                Linked
              </span>
            )}

            {(task.tags || []).slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-[#F5F5F0] px-1.5 py-0.5 text-[10px] text-[#525252]"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Priority Illustration + Contextual Three-Dot Menu */}
      <div className="flex items-center gap-2 shrink-0">
        <div
          title={`${task.priority} priority`}
          className="hidden items-center gap-1 rounded-xl border border-[#E5E7EB] bg-[#F5F5F0] px-2.5 py-1 text-[11px] font-bold text-[#171717] sm:flex"
        >
          <PriorityIcon priority={task.priority} />
          <span>{task.priority}</span>
        </div>

        <TaskActionMenu
          task={task}
          onOpenDetails={onOpenDetails}
          onEdit={onEdit}
          onPin={onPin}
          onDuplicate={onDuplicate}
          onArchive={onArchive}
          onDelete={onDelete}
        />
      </div>
    </motion.div>
  )
}
