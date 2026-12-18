import { motion } from 'motion/react'
import { CheckCircle2, Circle, Clock } from 'lucide-react'
import TaskActionMenu from './TaskActionMenu'
import { TODAY_ISO } from '../../data/demoData'

const BAR_COLOR = {
  High: 'border-[#2563EB] bg-[#EFF6FF]',
  Medium: 'border-[#171717] bg-[#FDE047]/45',
  Low: 'border-emerald-500 bg-emerald-50',
}

export default function TimelineJourneyView({
  tasks,
  onOpenDetails,
  onEdit,
  onPin,
  onDuplicate,
  onArchive,
  onDelete,
}) {
  const sorted = [...tasks].sort((a, b) =>
    (a.dueDate || '9999').localeCompare(b.dueDate || '9999')
  )

  return (
    <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-xs">
      <div className="relative space-y-4 border-l-4 border-[#FDE047] pl-6">
        {sorted.map((task, idx) => {
          const isToday = task.dueDate === TODAY_ISO
          return (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.03 }}
              className="relative"
            >
              {/* Date Marker Dot */}
              <span
                className={`absolute top-4 -left-[32px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#171717] ${
                  isToday ? 'bg-[#2563EB]' : 'bg-white'
                }`}
              />

              <div
                className={`flex w-full flex-col justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left transition hover:-translate-y-0.5 sm:flex-row sm:items-center ${
                  BAR_COLOR[task.priority] || BAR_COLOR.Medium
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenDetails(task)}
                  className="flex flex-1 items-center gap-3 min-w-0 text-left cursor-pointer"
                >
                  {task.completed ? (
                    <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#2563EB]" />
                  ) : (
                    <Circle className="h-4.5 w-4.5 shrink-0 text-[#171717]" />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`truncate text-sm font-extrabold text-[#171717] ${
                        task.completed ? 'line-through opacity-60' : ''
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-[11px] font-semibold text-[#525252]">
                      {isToday ? 'Today' : task.dueDate || 'Unscheduled'}
                      {task.dueTime ? ` • ${task.dueTime}` : ''}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0 text-[11px] font-extrabold">
                  {isToday && (
                    <span className="rounded-full bg-[#2563EB] px-2.5 py-0.5 text-white">
                      Current Day
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#171717] bg-white px-2.5 py-0.5 text-[#171717]">
                    <Clock className="h-3 w-3" />
                    {task.priority}
                  </span>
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
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
