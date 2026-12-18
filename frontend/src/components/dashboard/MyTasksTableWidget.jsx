import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Plus,
  CheckCircle2,
  Circle,
  MoreHorizontal,
  Pin,
  ArrowRight,
  ListTodo,
} from 'lucide-react'
import { usePlanIt, getTaskProgress } from '../../context/PlanItContext'
import { useToast } from '../../context/ToastContext'
import { TODAY_ISO } from '../../data/demoData'
import ConfirmDialog from '../ui/ConfirmDialog'
import EmptyState from '../ui/EmptyState'

const PRIORITY_STYLE = {
  High: 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300',
  Medium: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  Low: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
}

export default function MyTasksTableWidget({
  onCreateTask,
  onOpenDetails,
  onEditTask,
}) {
  const {
    tasks,
    toggleTask,
    updateTask,
    duplicateTask,
    deleteTask,
    restoreTask,
  } = usePlanIt()
  const { showToast } = useToast()

  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [sortBy, setSortBy] = useState('dueDate')
  const [menuId, setMenuId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filteredTasks = useMemo(() => {
    let list = tasks.filter((t) => !t.archived)

    if (activeTab === 'pending') list = list.filter((t) => !t.completed)
    if (activeTab === 'completed') list = list.filter((t) => t.completed)
    if (activeTab === 'overdue') {
      list = list.filter((t) => !t.completed && t.dueDate && t.dueDate < TODAY_ISO)
    }
    if (activeTab === 'upcoming') {
      list = list.filter((t) => !t.completed && t.dueDate && t.dueDate > TODAY_ISO)
    }

    if (priorityFilter !== 'All') {
      list = list.filter((t) => t.priority === priorityFilter)
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter((t) => t.title.toLowerCase().includes(q))
    }

    const priorityRank = { High: 0, Medium: 1, Low: 2 }
    list = [...list].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
      if (sortBy === 'priority') {
        return (priorityRank[a.priority] ?? 1) - (priorityRank[b.priority] ?? 1)
      }
      if (sortBy === 'title') return a.title.localeCompare(b.title)
      return (a.dueDate || '9999').localeCompare(b.dueDate || '9999')
    })

    return list.slice(0, 6)
  }, [tasks, activeTab, priorityFilter, search, sortBy])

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
      <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {/* Top Row: Heading + Controls */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-2 text-base font-bold text-[#171717] dark:text-slate-100">
              My Tasks
            </h2>
            <div className="flex flex-wrap gap-1 rounded-xl bg-[#FAFAFA] p-1 dark:bg-slate-800">
              {[
                { id: 'all', label: 'All' },
                { id: 'pending', label: 'Pending' },
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'overdue', label: 'Overdue' },
                { id: 'completed', label: 'Completed' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    activeTab === t.id
                      ? 'bg-white text-[#171717] shadow-2xs dark:bg-slate-700 dark:text-white'
                      : 'text-[#737373] hover:text-[#171717] dark:text-slate-400'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800">
              <Search className="h-3.5 w-3.5 text-[#A3A3A3]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter..."
                className="w-24 bg-transparent text-xs text-[#171717] outline-none sm:w-32 dark:text-slate-100"
              />
            </div>

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-2.5 py-1.5 text-xs font-semibold text-[#525252] outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
            >
              <option value="All">Priority: All</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select
              aria-label="Sort tasks"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-2.5 py-1.5 text-xs font-semibold text-[#525252] outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
            >
              <option value="dueDate">Sort: Deadline</option>
              <option value="priority">Sort: Priority</option>
              <option value="title">Sort: Title</option>
            </select>

            <button
              type="button"
              onClick={() => onCreateTask()}
              className="inline-flex items-center gap-1 rounded-xl bg-[#1677EF] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-[#1266D4] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Task
            </button>
          </div>
        </div>

        {/* Empty State */}
        {filteredTasks.length === 0 ? (
          <div className="mt-5">
            <EmptyState
              icon={ListTodo}
              title="No matching tasks"
              description="Try switching filters or create a new task."
              actionLabel="Create Task"
              onAction={() => onCreateTask()}
            />
          </div>
        ) : (
          <>
            {/* Desktop / Tablet Table */}
            <div className="mt-4 hidden overflow-x-auto md:block">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-[11px] font-semibold text-[#A3A3A3] dark:border-slate-800">
                    <th className="py-2.5 pr-3 w-8">Done</th>
                    <th className="py-2.5 pr-4">Task Name</th>
                    <th className="py-2.5 pr-4">Priority</th>
                    <th className="py-2.5 pr-4">Due Date</th>
                    <th className="py-2.5 pr-4 w-36">Progress</th>
                    <th className="py-2.5 text-right w-12">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]/70 dark:divide-slate-800">
                  {filteredTasks.map((task) => {
                    const progress = getTaskProgress(task)
                    return (
                      <tr
                        key={task.id}
                        className="group transition hover:bg-[#FAFAFA] dark:hover:bg-slate-800/40"
                      >
                        <td className="py-3 pr-3">
                          <button
                            type="button"
                            onClick={() => toggleTask(task.id)}
                            aria-label={`Toggle ${task.title}`}
                            className="cursor-pointer"
                          >
                            {task.completed ? (
                              <CheckCircle2 className="h-4.5 w-4.5 text-[#1677EF]" />
                            ) : (
                              <Circle className="h-4.5 w-4.5 text-[#A3A3A3] hover:text-[#1677EF]" />
                            )}
                          </button>
                        </td>
                        <td className="py-3 pr-4">
                          <button
                            type="button"
                            onClick={() => onOpenDetails(task)}
                            className="flex items-center gap-1.5 text-left font-semibold text-[#171717] hover:text-[#1677EF] dark:text-slate-100 cursor-pointer"
                          >
                            {task.pinned && (
                              <Pin className="h-3 w-3 shrink-0 text-[#1677EF]" />
                            )}
                            <span
                              className={
                                task.completed
                                  ? 'text-[#A3A3A3] line-through'
                                  : ''
                              }
                            >
                              {task.title}
                            </span>
                          </button>
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`inline-block rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                              PRIORITY_STYLE[task.priority] ||
                              PRIORITY_STYLE.Medium
                            }`}
                          >
                            {task.priority}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-[#525252] dark:text-slate-400">
                          {task.dueDate || '—'}
                        </td>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E5E7EB] dark:bg-slate-800">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#1677EF] to-[#20C4E8]"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                            <span className="w-8 text-right text-[10px] font-semibold text-[#737373]">
                              {progress}%
                            </span>
                          </div>
                        </td>
                        <td className="relative py-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setMenuId((prev) =>
                                prev === task.id ? null : task.id
                              )
                            }
                            aria-label="More actions"
                            className="rounded-lg p-1.5 text-[#737373] hover:bg-[#F3F4F6] hover:text-[#171717] dark:hover:bg-slate-700 cursor-pointer"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>

                          {menuId === task.id && (
                            <div className="absolute right-0 z-20 mt-1 w-36 rounded-2xl border border-[#E5E7EB] bg-white p-1.5 text-left shadow-xl dark:border-slate-700 dark:bg-slate-900">
                              <button
                                type="button"
                                onClick={() => {
                                  setMenuId(null)
                                  onOpenDetails(task)
                                }}
                                className="block w-full rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-[#FAFAFA] dark:hover:bg-slate-800 cursor-pointer"
                              >
                                View details
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setMenuId(null)
                                  onEditTask(task)
                                }}
                                className="block w-full rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-[#FAFAFA] dark:hover:bg-slate-800 cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setMenuId(null)
                                  toggleTask(task.id)
                                }}
                                className="block w-full rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-[#FAFAFA] dark:hover:bg-slate-800 cursor-pointer"
                              >
                                {task.completed ? 'Reopen' : 'Mark complete'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setMenuId(null)
                                  duplicateTask(task)
                                  showToast({ title: 'Task duplicated', type: 'info' })
                                }}
                                className="block w-full rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-[#FAFAFA] dark:hover:bg-slate-800 cursor-pointer"
                              >
                                Duplicate
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setMenuId(null)
                                  updateTask(task.id, { pinned: !task.pinned })
                                }}
                                className="block w-full rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-[#FAFAFA] dark:hover:bg-slate-800 cursor-pointer"
                              >
                                {task.pinned ? 'Unpin' : 'Pin'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setMenuId(null)
                                  updateTask(task.id, { archived: true })
                                  showToast({ title: 'Task archived', type: 'info' })
                                }}
                                className="block w-full rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-[#FAFAFA] dark:hover:bg-slate-800 cursor-pointer"
                              >
                                Archive
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setMenuId(null)
                                  setDeleteTarget(task)
                                }}
                                className="block w-full rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Layout */}
            <div className="mt-4 space-y-2.5 md:hidden">
              {filteredTasks.map((task) => {
                const progress = getTaskProgress(task)
                return (
                  <div
                    key={task.id}
                    className="rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => toggleTask(task.id)}
                          className="mt-0.5 shrink-0"
                        >
                          {task.completed ? (
                            <CheckCircle2 className="h-4.5 w-4.5 text-[#1677EF]" />
                          ) : (
                            <Circle className="h-4.5 w-4.5 text-[#A3A3A3]" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenDetails(task)}
                          className="text-left min-w-0"
                        >
                          <p
                            className={`text-xs font-semibold ${
                              task.completed
                                ? 'text-[#A3A3A3] line-through'
                                : 'text-[#171717] dark:text-slate-100'
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#737373]">
                            {task.dueDate || 'No due date'} &bull; {progress}%
                          </p>
                        </button>
                      </div>
                      <span
                        className={`shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-semibold ${
                          PRIORITY_STYLE[task.priority] || PRIORITY_STYLE.Medium
                        }`}
                      >
                        {task.priority}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        <div className="mt-4 flex justify-end border-t border-[#E5E7EB] pt-3 dark:border-slate-800">
          <Link
            to="/tasks"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1677EF] hover:underline"
          >
            View All Tasks
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete this task?"
        description={
          deleteTarget
            ? `"${deleteTarget.title}" will be permanently removed.`
            : ''
        }
        confirmLabel="Delete"
      />
    </>
  )
}
