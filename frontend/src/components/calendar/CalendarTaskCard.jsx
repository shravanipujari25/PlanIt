import { useState } from 'react'
import { motion } from 'motion/react'
import { Clock, CalendarDays, GripVertical } from 'lucide-react'
import TaskActionMenu from '../tasks/TaskActionMenu'

const PRIORITY_STYLE = {
  High: 'bg-[#DBEAFE] text-[#2563EB]',
  Medium: 'bg-[#FDE047] text-[#171717]',
  Low: 'bg-[#DCFCE7] text-emerald-800',
}

export default function CalendarTaskCard({
  task,
  workspace,
  onToggle,
  onOpenDetails,
  onEdit,
  onPin,
  onDuplicate,
  onArchive,
  onDelete,
  onReschedule,
}) {
  const [showReschedule, setShowReschedule] = useState(false)

  return (
    <motion.div
      layout
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', task.id)
      }}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className={`group rounded-2xl border-2 border-[#171717] p-3 transition-colors ${
        task.completed ? 'bg-[#F5F5F0]' : 'bg-white shadow-[0_3px_0_#171717]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <span
            aria-hidden="true"
            className="mt-1 hidden cursor-grab text-[#A3A3A3] group-hover:inline-block"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </span>

          {/* Spring Checkbox + SVG Checkmark */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={() => onToggle(task)}
            aria-label={
              task.completed ? `Reopen ${task.title}` : `Complete ${task.title}`
            }
            className={`mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-lg border-2 border-[#171717] cursor-pointer ${
              task.completed ? 'bg-[#2563EB] text-white' : 'bg-white'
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
                className={`truncate text-xs font-extrabold sm:text-sm ${
                  task.completed
                    ? 'text-[#737373] line-through'
                    : 'text-[#171717] hover:text-[#2563EB]'
                }`}
              >
                {task.title}
              </p>
            </button>

            <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] font-bold text-[#737373]">
              {task.dueTime && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3 text-[#2563EB]" />
                  {task.dueTime}
                </span>
              )}
              {workspace && (
                <span
                  className="rounded-md px-1.5 py-0.5"
                  style={{
                    backgroundColor: `${workspace.color}18`,
                    color: workspace.color,
                  }}
                >
                  {workspace.name}
                </span>
              )}
              <span
                className={`rounded-md px-1.5 py-0.5 ${
                  PRIORITY_STYLE[task.priority] || PRIORITY_STYLE.Medium
                }`}
              >
                {task.priority}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setShowReschedule((p) => !p)}
            aria-label={`Reschedule ${task.title}`}
            title="Keyboard reschedule"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#737373] hover:bg-[#F5F5F0] hover:text-[#171717] cursor-pointer"
          >
            <CalendarDays className="h-3.5 w-3.5" />
          </button>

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
      </div>

      {/* Keyboard-Accessible Reschedule Input */}
      {showReschedule && (
        <div className="mt-2.5 flex items-center gap-2 border-t border-[#E5E7EB] pt-2">
          <label className="text-[10px] font-extrabold text-[#525252]">
            Move to:
          </label>
          <input
            type="date"
            value={task.dueDate || ''}
            onChange={(e) => {
              if (e.target.value) {
                onReschedule(task.id, e.target.value)
                setShowReschedule(false)
              }
            }}
            className="rounded-lg border border-[#171717] bg-[#FFFEF5] px-2 py-1 text-[11px] font-bold outline-none"
          />
        </div>
      )}
    </motion.div>
  )
}
