import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  CheckCircle2,
  Circle,
  Plus,
  MoreHorizontal,
  ArrowRight,
  ListChecks,
} from 'lucide-react'
import { usePlanIt } from '../../context/PlanItContext'
import { useToast } from '../../context/ToastContext'
import { TODAY_ISO } from '../../data/demoData'
import EmptyState from '../ui/EmptyState'

const PRIORITY_DOT = {
  High: 'bg-rose-500',
  Medium: 'bg-amber-400',
  Low: 'bg-emerald-500',
}

export default function TodaysTodoWidget({ onOpenDetails, onEditTask }) {
  const { tasks, selectedDateFilter, addTask, toggleTask } = usePlanIt()
  const { showToast } = useToast()
  const [quickTitle, setQuickTitle] = useState('')
  const [menuTaskId, setMenuTaskId] = useState(null)

  const targetDate = selectedDateFilter || TODAY_ISO
  const todaysTasks = tasks.filter(
    (t) => !t.archived && t.dueDate === targetDate
  )
  const completedCount = todaysTasks.filter((t) => t.completed).length

  const handleQuickAdd = async (e) => {
    e.preventDefault()
    if (!quickTitle.trim()) return
    await addTask({
      title: quickTitle.trim(),
      dueDate: targetDate,
      priority: 'Medium',
    })
    setQuickTitle('')
    showToast({ title: 'Task added to today', type: 'success' })
  }

  return (
    <div className="flex h-full flex-col rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-bold text-[#171717] dark:text-slate-100">
            Today&apos;s To-Do
          </h2>
          <span className="rounded-full bg-[#1677EF]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#1677EF]">
            {completedCount}/{todaysTasks.length}
          </span>
        </div>
        <Link
          to="/tasks?filter=today"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1677EF] hover:underline"
        >
          View All
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Quick Add Input */}
      <form onSubmit={handleQuickAdd} className="mb-4 flex gap-2">
        <input
          type="text"
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
          placeholder="Add a quick task..."
          aria-label="Quick add task"
          className="flex-1 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3.5 py-2 text-xs font-medium text-[#171717] outline-none transition focus:border-[#1677EF] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
        <button
          type="submit"
          aria-label="Add task"
          className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl bg-[#1677EF] text-white shadow-xs transition hover:bg-[#1266D4] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      {/* Task List */}
      <div className="flex-1 space-y-2 overflow-y-auto">
        {todaysTasks.length === 0 ? (
          <EmptyState
            icon={ListChecks}
            title="No tasks for today"
            description="Add a quick task above to start planning your day."
          />
        ) : (
          todaysTasks.map((task) => (
            <motion.div
              key={task.id}
              layout
              className="group relative flex items-center justify-between gap-2 rounded-2xl border border-[#E5E7EB]/80 bg-[#FAFAFA]/80 px-3 py-2.5 transition hover:border-[#D1D5DB] hover:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:hover:bg-slate-800"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  aria-label={
                    task.completed
                      ? `Reopen ${task.title}`
                      : `Complete ${task.title}`
                  }
                  className="shrink-0 cursor-pointer"
                >
                  {task.completed ? (
                    <CheckCircle2 className="h-4.5 w-4.5 text-[#1677EF]" />
                  ) : (
                    <Circle className="h-4.5 w-4.5 text-[#A3A3A3] hover:text-[#1677EF]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenDetails(task)}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <p
                    className={`truncate text-xs font-semibold ${
                      task.completed
                        ? 'text-[#A3A3A3] line-through'
                        : 'text-[#171717] dark:text-slate-100'
                    }`}
                  >
                    {task.title}
                  </p>
                </button>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {task.dueTime && (
                  <span className="text-[10px] font-medium text-[#737373] dark:text-slate-400">
                    {task.dueTime}
                  </span>
                )}
                <span
                  title={`${task.priority} priority`}
                  className={`h-2 w-2 rounded-full ${
                    PRIORITY_DOT[task.priority] || PRIORITY_DOT.Medium
                  }`}
                />
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setMenuTaskId((prev) =>
                        prev === task.id ? null : task.id
                      )
                    }
                    aria-label="Task menu"
                    className="rounded-lg p-1 text-[#A3A3A3] hover:bg-[#F3F4F6] hover:text-[#171717] dark:hover:bg-slate-700 cursor-pointer"
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </button>

                  {menuTaskId === task.id && (
                    <div className="absolute right-0 z-20 mt-1 w-28 rounded-xl border border-[#E5E7EB] bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuTaskId(null)
                          onOpenDetails(task)
                        }}
                        className="block w-full rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium text-[#171717] hover:bg-[#FAFAFA] dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        View details
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuTaskId(null)
                          onEditTask(task)
                        }}
                        className="block w-full rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium text-[#171717] hover:bg-[#FAFAFA] dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Edit task
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}
