import { useState, useMemo, useRef, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  Search,
  Plus,
  SlidersHorizontal,
  LayoutList,
  Kanban,
  Table2,
  Clock,
  X,
} from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import ChallengeBanner from '../components/tasks/ChallengeBanner'
import MissionCard from '../components/tasks/MissionCard'
import LittleVictories from '../components/tasks/LittleVictories'
import EmptyStateIllustration from '../components/tasks/EmptyStateIllustration'
import KanbanBoardView from '../components/tasks/KanbanBoardView'
import TableCommandView from '../components/tasks/TableCommandView'
import TimelineJourneyView from '../components/tasks/TimelineJourneyView'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { usePlanIt } from '../context/PlanItContext'
import { useToast } from '../context/ToastContext'
import { TODAY_ISO } from '../data/demoData'

const STATUS_TABS = [
  { id: 'all', label: 'All Tasks' },
  { id: 'today', label: 'Today' },
  { id: 'pending', label: 'Pending' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'archived', label: 'Archived' },
]

export default function MyTasksPage() {
  const [searchParams] = useSearchParams()
  const initialFilter = searchParams.get('filter') || 'all'
  const initialWorkspace = searchParams.get('workspace') || 'all'

  const {
    tasks,
    workspaces,
    rewardedTaskIds,
    toggleTask,
    updateTask,
    duplicateTask,
    deleteTask,
    restoreTask,
  } = usePlanIt()
  const { showToast } = useToast()

  const [statusTab, setStatusTab] = useState(initialFilter)
  const [workspaceFilter, setWorkspaceFilter] = useState(initialWorkspace)
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('dueDate')
  const [viewMode, setViewMode] = useState('list') // 'list' | 'kanban' | 'table' | 'timeline'
  const [filterOpen, setFilterOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const celebratedRef = useRef(false)
  const filterRef = useRef(null)

  useEffect(() => {
    const handleClick = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setFilterOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const personalTasks = useMemo(
    () => tasks.filter((t) => !t.projectId),
    [tasks]
  )

  const counts = useMemo(() => {
    const active = personalTasks.filter((t) => !t.archived)
    return {
      all: active.length,
      today: active.filter((t) => t.dueDate === TODAY_ISO).length,
      pending: active.filter((t) => !t.completed).length,
      in_progress: active.filter((t) => !t.completed && t.status === 'in_progress').length,
      completed: active.filter((t) => t.completed).length,
      overdue: active.filter((t) => !t.completed && t.dueDate && t.dueDate < TODAY_ISO).length,
      upcoming: active.filter((t) => !t.completed && t.dueDate && t.dueDate > TODAY_ISO).length,
      archived: personalTasks.filter((t) => t.archived).length,
    }
  }, [personalTasks])

  const filteredTasks = useMemo(() => {
    let list = personalTasks

    if (statusTab === 'archived') {
      list = list.filter((t) => t.archived)
    } else {
      list = list.filter((t) => !t.archived)
      if (statusTab === 'today') list = list.filter((t) => t.dueDate === TODAY_ISO)
      if (statusTab === 'pending') list = list.filter((t) => !t.completed)
      if (statusTab === 'in_progress') {
        list = list.filter((t) => !t.completed && t.status === 'in_progress')
      }
      if (statusTab === 'completed') list = list.filter((t) => t.completed)
      if (statusTab === 'overdue') {
        list = list.filter((t) => !t.completed && t.dueDate && t.dueDate < TODAY_ISO)
      }
      if (statusTab === 'upcoming') {
        list = list.filter((t) => !t.completed && t.dueDate && t.dueDate > TODAY_ISO)
      }
    }

    if (workspaceFilter !== 'all') {
      list = list.filter((t) => t.workspaceId === workspaceFilter)
    }
    if (priorityFilter !== 'All') {
      list = list.filter((t) => t.priority === priorityFilter)
    }
    if (dateFrom) {
      list = list.filter((t) => t.dueDate && t.dueDate >= dateFrom)
    }
    if (dateTo) {
      list = list.filter((t) => t.dueDate && t.dueDate <= dateTo)
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description || '').toLowerCase().includes(q) ||
          (t.tags || []).some((tag) => tag.toLowerCase().includes(q))
      )
    }

    const priorityRank = { High: 0, Medium: 1, Low: 2 }
    return [...list].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
      if (sortBy === 'priority') {
        return (priorityRank[a.priority] ?? 1) - (priorityRank[b.priority] ?? 1)
      }
      if (sortBy === 'title') return a.title.localeCompare(b.title)
      if (sortBy === 'createdAt') {
        return (b.createdAt || '').localeCompare(a.createdAt || '')
      }
      return (a.dueDate || '9999').localeCompare(b.dueDate || '9999')
    })
  }, [
    personalTasks,
    statusTab,
    workspaceFilter,
    priorityFilter,
    dateFrom,
    dateTo,
    search,
    sortBy,
  ])

  const handleToggle = async (task) => {
    const wasIncomplete = !task.completed
    await toggleTask(task.id)

    if (wasIncomplete) {
      const todays = personalTasks.filter(
        (t) => !t.archived && t.dueDate === TODAY_ISO
      )
      const nowAllDone =
        todays.length > 0 &&
        todays.every((t) => (t.id === task.id ? true : t.completed))
      if (nowAllDone && !celebratedRef.current) {
        celebratedRef.current = true
        showToast({ title: 'You absolutely crushed it!', type: 'success' })
      }
    }
  }

  const handleKanbanMove = async (taskId, targetCol) => {
    if (targetCol === 'completed') {
      await updateTask(taskId, {
        completed: true,
        status: 'completed',
        completedAt: TODAY_ISO,
      })
      showToast({ title: 'Mission completed!', type: 'success' })
    } else if (targetCol === 'in_progress') {
      await updateTask(taskId, {
        completed: false,
        status: 'in_progress',
        completedAt: null,
      })
    } else {
      await updateTask(taskId, {
        completed: false,
        status: 'pending',
        completedAt: null,
      })
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    const copy = { ...deleteTarget }
    await deleteTask(deleteTarget.id)
    setDeleteTarget(null)
    showToast({
      title: 'Mission removed',
      type: 'info',
      actionLabel: 'Undo',
      onAction: () => restoreTask(copy),
    })
  }

  const clearFilters = () => {
    setWorkspaceFilter('all')
    setPriorityFilter('All')
    setDateFrom('')
    setDateTo('')
    setSearch('')
  }

  const activeFilterChips = []
  if (workspaceFilter !== 'all') {
    const wsName = workspaces.find((w) => w.id === workspaceFilter)?.name
    activeFilterChips.push({
      key: 'ws',
      label: `Workspace: ${wsName || workspaceFilter}`,
      onRemove: () => setWorkspaceFilter('all'),
    })
  }
  if (priorityFilter !== 'All') {
    activeFilterChips.push({
      key: 'pri',
      label: `Priority: ${priorityFilter}`,
      onRemove: () => setPriorityFilter('All'),
    })
  }
  if (dateFrom || dateTo) {
    activeFilterChips.push({
      key: 'date',
      label: `Dates: ${dateFrom || '...'} → ${dateTo || '...'}`,
      onRemove: () => {
        setDateFrom('')
        setDateTo('')
      },
    })
  }

  const showGroupedCompleted =
    viewMode === 'list' && (statusTab === 'all' || statusTab === 'today')
  const incompleteList = showGroupedCompleted
    ? filteredTasks.filter((t) => !t.completed)
    : filteredTasks
  const completedList = showGroupedCompleted
    ? filteredTasks.filter((t) => t.completed)
    : []

  const emptyVariant = search.trim()
    ? 'search'
    : statusTab === 'pending'
    ? 'pending'
    : statusTab === 'overdue'
    ? 'overdue'
    : statusTab === 'archived'
    ? 'archived'
    : 'default'

  return (
    <AppLayout>
      {({ openCreateTask, openEditTask, openTaskDetails }) => (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-5"
        >
          {/* Compact Editorial Header */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="text-[11px] font-extrabold tracking-widest text-[#2563EB] uppercase">
                Your Task Playground
              </span>
              <h1 className="mt-1 text-3xl font-black tracking-tight text-[#171717] sm:text-4xl">
                Ready, set,{' '}
                <span className="relative inline-block">
                  <span className="relative z-10">get it done.</span>
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.5, delay: 0.15 }}
                    style={{ originX: 0 }}
                    className="absolute right-0 bottom-1 left-0 h-2.5 rounded-full bg-[#2563EB]/25"
                  />
                </span>
              </h1>
              <p className="mt-1 text-xs font-medium text-[#737373] sm:text-sm">
                Turn your little to-dos into big ta-das.
              </p>
            </div>

            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => openCreateTask()}
              className="inline-flex items-center gap-2 self-start rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_4px_0_#171717] transition hover:bg-[#1D4ED8] sm:self-auto cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              New Task
            </motion.button>
          </div>

          {/* Compact Yellow Challenge Banner */}
          <ChallengeBanner />

          {/* Segmented Navigation Bar with Motion layoutId */}
          <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-[#E5E7EB] bg-white p-1.5 shadow-2xs">
            {STATUS_TABS.map((tab) => {
              const active = statusTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusTab(tab.id)}
                  className={`relative flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                    active ? 'text-white' : 'text-[#525252] hover:text-[#171717]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="myTasksStatusPill"
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-[#171717]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                  <span
                    className={`relative z-10 rounded-full px-1.5 py-0.5 text-[10px] ${
                      active
                        ? 'bg-[#FDE047] text-[#171717]'
                        : 'bg-[#F5F5F0] text-[#737373]'
                    }`}
                  >
                    {counts[tab.id] ?? 0}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Simplified Search + View Switcher + Filter Popover */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Search Input */}
              <div className="flex flex-1 min-w-[210px] items-center gap-2 rounded-2xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 shadow-2xs focus-within:border-[#2563EB]">
                <Search className="h-4 w-4 text-[#A3A3A3]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Find a little mission..."
                  aria-label="Search tasks"
                  className="w-full bg-transparent text-xs font-semibold text-[#171717] outline-none sm:text-sm"
                />
              </div>

              <div className="flex items-center gap-2">
                {/* Filter Popover Button */}
                <div ref={filterRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setFilterOpen((p) => !p)}
                    className="inline-flex items-center gap-1.5 rounded-2xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-xs font-extrabold text-[#171717] shadow-2xs hover:border-[#171717] cursor-pointer"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#2563EB]" />
                    Filters
                    {activeFilterChips.length > 0 && (
                      <span className="rounded-full bg-[#2563EB] px-1.5 py-0.5 text-[10px] text-white">
                        {activeFilterChips.length}
                      </span>
                    )}
                  </button>

                  <AnimatePresence>
                    {filterOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                        className="absolute right-0 z-30 mt-2 w-72 space-y-3 rounded-3xl border-2 border-[#171717] bg-white p-4 shadow-[0_6px_0_#171717]"
                      >
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                            Workspace
                          </label>
                          <select
                            value={workspaceFilter}
                            onChange={(e) => setWorkspaceFilter(e.target.value)}
                            className="w-full rounded-xl border border-[#E5E7EB] bg-[#F5F5F0] px-3 py-2 text-xs font-semibold outline-none"
                          >
                            <option value="all">All Workspaces</option>
                            {workspaces.map((w) => (
                              <option key={w.id} value={w.id}>
                                {w.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                            Priority
                          </label>
                          <select
                            value={priorityFilter}
                            onChange={(e) => setPriorityFilter(e.target.value)}
                            className="w-full rounded-xl border border-[#E5E7EB] bg-[#F5F5F0] px-3 py-2 text-xs font-semibold outline-none"
                          >
                            <option value="All">All Priorities</option>
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                              From
                            </label>
                            <input
                              type="date"
                              value={dateFrom}
                              onChange={(e) => setDateFrom(e.target.value)}
                              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F5F5F0] px-2 py-1.5 text-[11px] outline-none"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                              To
                            </label>
                            <input
                              type="date"
                              value={dateTo}
                              onChange={(e) => setDateTo(e.target.value)}
                              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F5F5F0] px-2 py-1.5 text-[11px] outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                            Sort By
                          </label>
                          <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="w-full rounded-xl border border-[#E5E7EB] bg-[#F5F5F0] px-3 py-2 text-xs font-semibold outline-none"
                          >
                            <option value="dueDate">Deadline</option>
                            <option value="priority">Priority</option>
                            <option value="createdAt">Creation Date</option>
                            <option value="title">Title</option>
                          </select>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* View Switcher */}
                <div className="flex rounded-2xl border border-[#E5E7EB] bg-white p-1 shadow-2xs">
                  {[
                    { id: 'list', icon: LayoutList, label: 'List' },
                    { id: 'kanban', icon: Kanban, label: 'Board' },
                    { id: 'table', icon: Table2, label: 'Table' },
                    { id: 'timeline', icon: Clock, label: 'Timeline' },
                  ].map((v) => {
                    const Icon = v.icon
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setViewMode(v.id)}
                        title={v.label}
                        className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                          viewMode === v.id
                            ? 'bg-[#2563EB] text-white'
                            : 'text-[#525252] hover:bg-[#F5F5F0]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">{v.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeFilterChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeFilterChips.map((chip) => (
                  <span
                    key={chip.key}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#171717] bg-[#FDE047]/60 px-3 py-1 text-[11px] font-bold text-[#171717]"
                  >
                    {chip.label}
                    <button
                      type="button"
                      onClick={chip.onRemove}
                      aria-label={`Remove ${chip.label}`}
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-extrabold text-[#2563EB] hover:underline cursor-pointer"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>

          {/* Views */}
          {filteredTasks.length === 0 && viewMode !== 'kanban' ? (
            <EmptyStateIllustration
              variant={emptyVariant}
              onAction={() => openCreateTask()}
            />
          ) : viewMode === 'kanban' ? (
            <KanbanBoardView
              tasks={filteredTasks}
              workspaces={workspaces}
              onMoveStatus={handleKanbanMove}
              onOpenDetails={openTaskDetails}
              onEdit={openEditTask}
              onPin={(t) => updateTask(t.id, { pinned: !t.pinned })}
              onDuplicate={(t) => {
                duplicateTask(t)
                showToast({ title: 'Mission duplicated', type: 'info' })
              }}
              onArchive={(t) => {
                updateTask(t.id, { archived: !t.archived })
                showToast({
                  title: t.archived
                    ? 'Mission restored'
                    : 'Tucked away in Archive',
                  type: 'info',
                })
              }}
              onDelete={setDeleteTarget}
            />
          ) : viewMode === 'table' ? (
            <TableCommandView
              tasks={filteredTasks}
              workspaces={workspaces}
              onToggle={handleToggle}
              onOpenDetails={openTaskDetails}
              onEdit={openEditTask}
              onPin={(t) => updateTask(t.id, { pinned: !t.pinned })}
              onDuplicate={(t) => {
                duplicateTask(t)
                showToast({ title: 'Mission duplicated', type: 'info' })
              }}
              onArchive={(t) => {
                updateTask(t.id, { archived: !t.archived })
                showToast({
                  title: t.archived
                    ? 'Mission restored'
                    : 'Tucked away in Archive',
                  type: 'info',
                })
              }}
              onDelete={setDeleteTarget}
            />
          ) : viewMode === 'timeline' ? (
            <TimelineJourneyView
              tasks={filteredTasks}
              onOpenDetails={openTaskDetails}
              onEdit={openEditTask}
              onPin={(t) => updateTask(t.id, { pinned: !t.pinned })}
              onDuplicate={(t) => {
                duplicateTask(t)
                showToast({ title: 'Mission duplicated', type: 'info' })
              }}
              onArchive={(t) => {
                updateTask(t.id, { archived: !t.archived })
                showToast({
                  title: t.archived
                    ? 'Mission restored'
                    : 'Tucked away in Archive',
                  type: 'info',
                })
              }}
              onDelete={setDeleteTarget}
            />
          ) : (
            <div>
              {incompleteList.length === 0 && completedList.length > 0 ? (
                <EmptyStateIllustration
                  variant={statusTab === 'today' ? 'today_done' : 'pending'}
                />
              ) : (
                <div className="space-y-2.5">
                  <AnimatePresence initial={false}>
                    {incompleteList.map((task) => (
                      <MissionCard
                        key={task.id}
                        task={task}
                        workspace={workspaces.find(
                          (w) => w.id === task.workspaceId
                        )}
                        isNewReward={!rewardedTaskIds.includes(task.id)}
                        onToggle={handleToggle}
                        onOpenDetails={openTaskDetails}
                        onEdit={openEditTask}
                        onPin={(t) => updateTask(t.id, { pinned: !t.pinned })}
                        onDuplicate={(t) => {
                          duplicateTask(t)
                          showToast({ title: 'Mission duplicated', type: 'info' })
                        }}
                        onArchive={(t) => {
                          updateTask(t.id, { archived: !t.archived })
                          showToast({
                            title: t.archived
                              ? 'Mission restored'
                              : 'Tucked away in Archive',
                            type: 'info',
                          })
                        }}
                        onDelete={setDeleteTarget}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}

              {/* Little Victories (Collapsible Completed Section) */}
              <LittleVictories
                tasks={completedList}
                onToggle={handleToggle}
                onOpenDetails={openTaskDetails}
              />
            </div>
          )}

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
        </motion.div>
      )}
    </AppLayout>
  )
}
