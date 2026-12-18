import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Plus, Pencil, Trash2, Eye, Clock, PartyPopper } from 'lucide-react'
import { usePlanIt } from '../../context/PlanItContext'
import { useToast } from '../../context/ToastContext'
import { TODAY_ISO } from '../../data/demoData'
import ConfirmDialog from '../ui/ConfirmDialog'

const PRIORITY_BADGE = {
  High: 'bg-rose-200 text-[#171717]',
  Medium: 'bg-[#FDE047] text-[#171717]',
  Low: 'bg-emerald-200 text-[#171717]',
}

export default function TodaysTasksSection({
  onCreateTask,
  onOpenDetails,
  onEditTask,
}) {
  const { tasks, toggleTask, deleteTask, restoreTask } = usePlanIt()
  const { showToast } = useToast()

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [burstTaskId, setBurstTaskId] = useState(null)

  // Only personal tasks due on the current day in the user's local timezone
  const todaysTasks = tasks.filter(
    (t) => !t.archived && !t.projectId && t.dueDate === TODAY_ISO
  )
  const completedCount = todaysTasks.filter((t) => t.completed).length
  const pct =
    todaysTasks.length > 0
      ? Math.round((completedCount / todaysTasks.length) * 100)
      : 0
  const allCrushed =
    todaysTasks.length > 0 && completedCount === todaysTasks.length

  const handleToggle = async (task) => {
    if (!task.completed) {
      setBurstTaskId(task.id)
      setTimeout(() => setBurstTaskId(null), 700)
    }
    await toggleTask(task.id)
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    const copy = { ...deleteTarget }
    await deleteTask(deleteTarget.id)
    setDeleteTarget(null)
    showToast({
      title: 'Task deleted',
      type: 'info',
      actionLabel: 'Undo',
      onAction: () => restoreTask(copy),
    })
  }

  return (
    <>
      <section
        id="todays-tasks"
        className="rounded-[28px] border-2 border-[#171717] bg-white p-5 shadow-[0_6px_0_#171717] sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-black text-[#171717]">
                Today&apos;s tasks
              </h2>
              <span className="rounded-full border border-[#171717] bg-[#FDE047] px-2.5 py-0.5 text-xs font-extrabold text-[#171717]">
                {completedCount}/{todaysTasks.length}
              </span>
            </div>
            <p className="mt-0.5 text-xs font-medium text-[#737373]">
              One task closer to your goals.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onCreateTask(TODAY_ISO)}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#2563EB] px-4 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] transition hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Task
          </button>
        </div>

        {/* Live Progress Bar */}
        {todaysTasks.length > 0 && (
          <div className="mt-4 h-3 w-full overflow-hidden rounded-full border-2 border-[#171717] bg-[#F5F5F0]">
            <motion.div
              className="h-full bg-[#2563EB]"
              initial={false}
              animate={{ width: `${pct}%` }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
            />
          </div>
        )}

        {/* Empty State vs Task List */}
        {todaysTasks.length === 0 ? (
          <div className="mt-6 flex flex-col items-center rounded-3xl border-2 border-dashed border-[#171717]/25 bg-[#F5F5F0] px-6 py-10 text-center">
            <svg viewBox="0 0 80 80" className="mb-3 h-16 w-16" fill="none">
              <circle cx="40" cy="40" r="30" fill="#FDE047" stroke="#171717" strokeWidth="4" />
              <circle cx="31" cy="36" r="3.5" fill="#171717" />
              <circle cx="49" cy="36" r="3.5" fill="#171717" />
              <path d="M32 48C36 53 44 53 48 48" stroke="#171717" strokeWidth="3.5" strokeLinecap="round" />
            </svg>
            <h3 className="text-base font-black text-[#171717]">
              A fresh day, a fresh start.
            </h3>
            <p className="mt-1 max-w-xs text-xs font-medium text-[#737373]">
              You have no personal tasks due today. Add one whenever you&apos;re ready.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-2.5">
            <AnimatePresence initial={false}>
              {todaysTasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className={`relative flex flex-col justify-between gap-3 rounded-2xl border-2 border-[#171717] px-4 py-3 transition-colors sm:flex-row sm:items-center ${
                    task.completed ? 'bg-[#FDE047]/40' : 'bg-[#F5F5F0]'
                  }`}
                >
                  {/* Small star particles on completion */}
                  {burstTaskId === task.id && (
                    <motion.span
                      initial={{ opacity: 1, scale: 0.5, y: 0 }}
                      animate={{ opacity: 0, scale: 1.4, y: -18 }}
                      transition={{ duration: 0.6 }}
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2 left-6 text-xs font-black text-[#2563EB]"
                    >
                      ✦ ✦
                    </motion.span>
                  )}

                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onClick={() => handleToggle(task)}
                      aria-label={
                        task.completed
                          ? `Reopen ${task.title}`
                          : `Complete ${task.title}`
                      }
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 border-[#171717] cursor-pointer ${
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

                    <button
                      type="button"
                      onClick={() => onOpenDetails(task)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <p
                        className={`truncate text-sm font-bold ${
                          task.completed
                            ? 'text-[#737373] line-through'
                            : 'text-[#171717]'
                        }`}
                      >
                        {task.title}
                      </p>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {task.dueTime && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#525252]">
                        <Clock className="h-3 w-3" />
                        {task.dueTime}
                      </span>
                    )}

                    <span
                      className={`rounded-lg border border-[#171717] px-2 py-0.5 text-[10px] font-extrabold ${
                        PRIORITY_BADGE[task.priority] || PRIORITY_BADGE.Medium
                      }`}
                    >
                      {task.priority}
                    </span>

                    <button
                      type="button"
                      onClick={() => onOpenDetails(task)}
                      aria-label="View task details"
                      className="rounded-lg p-1.5 text-[#525252] hover:bg-white hover:text-[#171717] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label="Edit task"
                      className="rounded-lg p-1.5 text-[#525252] hover:bg-white hover:text-[#2563EB] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(task)}
                      aria-label="Delete task"
                      className="rounded-lg p-1.5 text-[#525252] hover:bg-rose-100 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Celebration Banner when all today's tasks are completed */}
        <AnimatePresence>
          {allCrushed && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              className="mt-5 flex items-center justify-center gap-2.5 rounded-2xl border-2 border-[#171717] bg-[#FDE047] px-5 py-3 text-sm font-black text-[#171717] shadow-[0_3px_0_#171717]"
            >
              <PartyPopper className="h-5 w-5 text-[#2563EB]" />
              <span>You absolutely crushed it!</span>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Making a little space?"
        taskTitle={deleteTarget?.title || ''}
        description="Deleting this task will permanently remove it from your workspace."
        confirmLabel="Delete Task"
        cancelLabel="Keep it"
      />
    </>
  )
}
