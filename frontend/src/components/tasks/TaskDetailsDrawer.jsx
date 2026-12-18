import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  X,
  CalendarDays,
  Clock,
  CheckCircle2,
  Circle,
  Play,
  Pencil,
  Trash2,
  ChevronDown,
  Bell,
  Repeat,
  History,
  Folder,
} from 'lucide-react'
import { usePlanIt, getTaskProgress } from '../../context/PlanItContext'
import { useTimer } from '../../context/TimerContext'
import { useToast } from '../../context/ToastContext'
import ConfirmDialog from '../ui/ConfirmDialog'

const PRIORITY_BADGE = {
  High: 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/50',
  Medium:
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/50',
  Low: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/50',
}

export default function TaskDetailsDrawer({
  task,
  isOpen,
  onClose,
  onEdit,
}) {
  const {
    workspaces,
    projects,
    toggleTask,
    toggleSubtask,
    deleteTask,
    restoreTask,
    addTaskComment,
  } = usePlanIt()
  const { setSelectedTaskId, start } = useTimer()
  const { showToast } = useToast()

  const [showSecondary, setShowSecondary] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [commentText, setCommentText] = useState('')

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!task) return null

  const workspace = workspaces.find((w) => w.id === task.workspaceId)
  const project = projects.find((p) => p.id === task.projectId)
  const assignee = project?.members?.find((m) => m.userId === task.assigneeId)
  const progress = getTaskProgress(task)

  const handleStartTimer = () => {
    setSelectedTaskId(task.id)
    start()
    showToast({
      title: `Focus timer started for "${task.title}"`,
      type: 'success',
    })
  }

  const handleConfirmDelete = async () => {
    const deletedCopy = { ...task }
    await deleteTask(task.id)
    setConfirmDeleteOpen(false)
    onClose()
    showToast({
      title: 'Task deleted',
      type: 'info',
      actionLabel: 'Undo',
      onAction: () => restoreTask(deletedCopy),
    })
  }

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Task details"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-[#0F172A]/35 backdrop-blur-xs"
            />

            {/* Right Drawer */}
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E5E7EB] bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold ${
                      PRIORITY_BADGE[task.priority] || PRIORITY_BADGE.Medium
                    }`}
                  >
                    {task.priority} Priority
                  </span>
                  <span
                    className={`rounded-lg px-2.5 py-0.5 text-[11px] font-semibold ${
                      task.completed
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'bg-[#1677EF]/10 text-[#1677EF] dark:bg-[#1677EF]/20 dark:text-sky-300'
                    }`}
                  >
                    {task.completed ? 'Completed' : 'Pending'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close details drawer"
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-[#737373] hover:bg-[#F3F4F6] hover:text-[#171717] dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 space-y-6 overflow-y-auto p-6">
                <div>
                  <h2
                    className={`text-xl font-bold text-[#171717] dark:text-slate-100 ${
                      task.completed ? 'line-through opacity-60' : ''
                    }`}
                  >
                    {task.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#525252] dark:text-slate-400">
                    {task.description || 'No description added.'}
                  </p>
                </div>

                {/* Meta Grid */}
                <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-4 text-xs dark:border-slate-800 dark:bg-slate-800/50">
                  <div className="flex items-center gap-2 text-[#525252] dark:text-slate-300">
                    <CalendarDays className="h-4 w-4 text-[#1677EF]" />
                    <span>{task.dueDate || 'No due date'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#525252] dark:text-slate-300">
                    <Clock className="h-4 w-4 text-[#20C4E8]" />
                    <span>{task.dueTime || 'Anytime'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#525252] dark:text-slate-300">
                    <Folder
                      className="h-4 w-4"
                      style={{ color: workspace?.color || '#737373' }}
                    />
                    <span>{workspace?.name || 'Uncategorized'}</span>
                  </div>
                  <div className="text-[#525252] dark:text-slate-300">
                    Est: <strong>{task.estimatedMinutes || 0}m</strong> &bull;
                    Spent: <strong>{task.actualMinutes || 0}m</strong>
                  </div>
                </div>

                {/* Progress */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#525252] dark:text-slate-300">
                      Progress
                    </span>
                    <span className="text-[#1677EF]">{progress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB] dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#1677EF] to-[#20C4E8] transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Subtask Checklist */}
                {task.subtasks && task.subtasks.length > 0 && (
                  <div>
                    <h3 className="mb-2.5 text-xs font-bold tracking-wide text-[#737373] uppercase">
                      Subtasks
                    </h3>
                    <div className="space-y-2">
                      {task.subtasks.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => toggleSubtask(task.id, st.id)}
                          className="flex w-full items-center gap-2.5 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3.5 py-2.5 text-left text-xs font-medium transition hover:bg-white dark:border-slate-800 dark:bg-slate-800/60 cursor-pointer"
                        >
                          {st.done ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1677EF]" />
                          ) : (
                            <Circle className="h-4 w-4 shrink-0 text-[#A3A3A3]" />
                          )}
                          <span
                            className={
                              st.done
                                ? 'text-[#A3A3A3] line-through'
                                : 'text-[#171717] dark:text-slate-200'
                            }
                          >
                            {st.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Team Comments */}
                {project?.type === 'team' && (
                  <div>
                    <h3 className="mb-2.5 text-xs font-bold tracking-wide text-[#737373] uppercase">
                      Comments ({(task.comments || []).length})
                    </h3>
                    <div className="space-y-2">
                      {(task.comments || []).map((c) => (
                        <div
                          key={c.id}
                          className="rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-3 text-xs dark:border-slate-800 dark:bg-slate-800/50"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#171717] dark:text-slate-100">
                              {c.authorName}
                            </span>
                            <span className="text-[10px] text-[#A3A3A3]">
                              {c.createdAt}
                            </span>
                          </div>
                          <p className="mt-1 text-[#525252] dark:text-slate-300">
                            {c.text}
                          </p>
                        </div>
                      ))}
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        if (!commentText.trim()) return
                        addTaskComment(task.id, commentText)
                        setCommentText('')
                      }}
                      className="mt-2.5 flex gap-2"
                    >
                      <input
                        type="text"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Write a comment..."
                        className="flex-1 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2 text-xs outline-none focus:border-[#1677EF] dark:border-slate-700 dark:bg-slate-800"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-[#1677EF] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1266D4] cursor-pointer"
                      >
                        Post
                      </button>
                    </form>
                    {assignee && (
                      <p className="mt-2 text-[11px] text-[#737373]">
                        Assigned to: <strong>{assignee.fullName}</strong> ({project.name})
                      </p>
                    )}
                  </div>
                )}

                {/* Collapsible Secondary Information */}
                <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowSecondary((p) => !p)}
                    className="flex w-full items-center justify-between px-4 py-3 text-xs font-bold text-[#525252] dark:text-slate-300 cursor-pointer"
                  >
                    <span>Additional Details &amp; History</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        showSecondary ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {showSecondary && (
                    <div className="space-y-3 border-t border-[#E5E7EB] p-4 text-xs text-[#525252] dark:border-slate-800 dark:text-slate-400">
                      <div className="flex items-center gap-2">
                        <Bell className="h-3.5 w-3.5 text-[#1677EF]" />
                        <span>
                          Reminder: {task.reminder || 'No reminder set'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Repeat className="h-3.5 w-3.5 text-[#20C4E8]" />
                        <span>Recurrence: {task.recurrence || 'None'}</span>
                      </div>
                      {task.history && task.history.length > 0 && (
                        <div>
                          <div className="mb-1 flex items-center gap-1.5 font-semibold text-[#171717] dark:text-slate-200">
                            <History className="h-3.5 w-3.5" />
                            <span>Activity History</span>
                          </div>
                          <ul className="list-disc space-y-1 pl-5">
                            {task.history.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] bg-[#FAFAFA] px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1677EF] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#1266D4] cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {task.completed ? 'Reopen' : 'Complete'}
                  </button>
                  <button
                    type="button"
                    onClick={handleStartTimer}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold text-[#171717] hover:bg-[#F3F4F6] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 text-[#1677EF]" />
                    Timer
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onEdit(task)
                    }}
                    aria-label="Edit task"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#525252] hover:bg-[#F3F4F6] hover:text-[#171717] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteOpen(true)}
                    aria-label="Delete task"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Making a little space?"
        taskTitle={task.title}
        description="Deleting this task will permanently remove it from your workspace."
        confirmLabel="Delete Task"
        cancelLabel="Keep it"
      />
    </>
  )
}
