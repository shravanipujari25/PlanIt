import { useState, useMemo } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { format, addDays } from 'date-fns'
import { ChevronDown, Plus, X, Check, Sparkles, Loader2 } from 'lucide-react'
import Modal from '../ui/Modal'
import TaskStickyPreview from './TaskStickyPreview'
import { usePlanIt } from '../../context/PlanItContext'
import { useToast } from '../../context/ToastContext'
import { TODAY_ISO } from '../../data/demoData'

function PriorityIllustration({ level, selected }) {
  if (level === 'Low') {
    return (
      <motion.svg
        animate={selected ? { y: [0, -3, 0] } : undefined}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        viewBox="0 0 32 32"
        className="h-7 w-7"
        fill="none"
      >
        <path
          d="M7 25C7 14 14 7 25 7C25 18 18 25 7 25Z"
          fill="#34D399"
          stroke="#171717"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M7 25L18 14" stroke="#171717" strokeWidth="2.5" strokeLinecap="round" />
      </motion.svg>
    )
  }

  if (level === 'Medium') {
    return (
      <motion.svg
        animate={selected ? { scale: [1, 1.12, 1] } : undefined}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        viewBox="0 0 32 32"
        className="h-7 w-7"
        fill="none"
      >
        <path
          d="M18 3L7 17H16L14 29L25 15H16L18 3Z"
          fill="#FDE047"
          stroke="#171717"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </motion.svg>
    )
  }

  // High: Rocket
  return (
    <motion.svg
      animate={selected ? { y: [0, -3, 0], x: [0, 1.5, 0] } : undefined}
      transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      viewBox="0 0 32 32"
      className="h-7 w-7"
      fill="none"
    >
      <path
        d="M16 4C21 9 23 15 21 22H11C9 15 11 9 16 4Z"
        fill="#2563EB"
        stroke="#171717"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="14" r="3" fill="#FDE047" stroke="#171717" strokeWidth="2" />
      <path d="M11 22L8 27M21 22L24 27M16 22V28" stroke="#171717" strokeWidth="2.5" strokeLinecap="round" />
    </motion.svg>
  )
}

const PRIORITY_CARDS = [
  {
    id: 'Low',
    sub: 'Take it easy.',
    activeClass: 'border-[#171717] bg-[#DCFCE7] shadow-[0_3px_0_#171717]',
  },
  {
    id: 'Medium',
    sub: "Let's do this.",
    activeClass: 'border-[#171717] bg-[#FDE047] shadow-[0_3px_0_#171717]',
  },
  {
    id: 'High',
    sub: 'On a mission.',
    activeClass: 'border-[#171717] bg-[#DBEAFE] shadow-[0_3px_0_#171717]',
  },
]

export default function TaskFormModal({
  isOpen,
  onClose,
  initialTask = null,
  defaultDate = TODAY_ISO,
  defaultWorkspaceId = '',
  defaultProjectId = '',
}) {
  const { workspaces, projects, goals, tasks, addTask, updateTask } =
    usePlanIt()
  const { showToast } = useToast()
  const isEditing = Boolean(initialTask)

  const [title, setTitle] = useState(initialTask?.title || '')
  const [description, setDescription] = useState(
    initialTask?.description || ''
  )
  const [priority, setPriority] = useState(initialTask?.priority || 'Medium')
  const [dueDate, setDueDate] = useState(initialTask?.dueDate || defaultDate)
  const [dueTime, setDueTime] = useState(initialTask?.dueTime || '')

  // Expandable More Options
  const [showMore, setShowMore] = useState(
    Boolean(initialTask || defaultProjectId)
  )
  const [workspaceId, setWorkspaceId] = useState(
    initialTask?.workspaceId || defaultWorkspaceId || ''
  )
  const [projectId, setProjectId] = useState(
    initialTask?.projectId || defaultProjectId || ''
  )
  const [assigneeId, setAssigneeId] = useState(initialTask?.assigneeId || '')
  const [subtasks, setSubtasks] = useState(initialTask?.subtasks || [])
  const [newSubtask, setNewSubtask] = useState('')
  const [tagsText, setTagsText] = useState(
    (initialTask?.tags || []).join(', ')
  )
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    initialTask?.estimatedMinutes || ''
  )
  const [reminder, setReminder] = useState(initialTask?.reminder || '')
  const [recurrence, setRecurrence] = useState(
    initialTask?.recurrence || 'None'
  )
  const [goalId, setGoalId] = useState(initialTask?.goalId || '')
  const [dependsOn, setDependsOn] = useState(initialTask?.dependsOn || [])

  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [animationPhase, setAnimationPhase] = useState('idle') // 'idle' | 'plane' | 'eraser'

  const selectedProject = projects.find((p) => p.id === projectId)
  const availableDeps = tasks.filter(
    (t) => !t.archived && t.id !== initialTask?.id
  )

  // Quick date shortcuts
  const todayStr = TODAY_ISO
  const tomorrowStr = useMemo(
    () => format(addDays(new Date(), 1), 'yyyy-MM-dd'),
    []
  )
  const nextWeekStr = useMemo(
    () => format(addDays(new Date(), 7), 'yyyy-MM-dd'),
    []
  )

  // Unsaved changes detection in edit mode
  const hasUnsavedChanges =
    isEditing &&
    (title !== (initialTask?.title || '') ||
      description !== (initialTask?.description || '') ||
      priority !== (initialTask?.priority || 'Medium') ||
      dueDate !== (initialTask?.dueDate || defaultDate) ||
      dueTime !== (initialTask?.dueTime || ''))

  const handleAddSubtask = () => {
    const trimmed = newSubtask.trim()
    if (!trimmed) return
    setSubtasks((prev) => [
      ...prev,
      { id: `st-${Date.now()}`, title: trimmed, done: false },
    ])
    setNewSubtask('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('Please give your plan a title.')
      return
    }
    setError('')
    setIsSaving(true)

    try {
      const tags = tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)

      const payload = {
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate,
        dueTime,
        workspaceId: workspaceId || null,
        projectId: projectId || null,
        assigneeId:
          selectedProject?.type === 'team' ? assigneeId || null : null,
        subtasks,
        tags,
        estimatedMinutes: estimatedMinutes ? Number(estimatedMinutes) : 0,
        reminder,
        recurrence,
        goalId: goalId || null,
        dependsOn,
      }

      if (isEditing) {
        await updateTask(initialTask.id, payload)
        setAnimationPhase('eraser')
        setTimeout(() => {
          showToast({
            title: "Plans updated. You're back on track!",
            type: 'success',
          })
          setAnimationPhase('idle')
          onClose()
        }, 550)
      } else {
        await addTask(payload)
        setAnimationPhase('plane')
        setTimeout(() => {
          showToast({ title: 'New mission unlocked!', type: 'success' })
          setAnimationPhase('idle')
          onClose()
        }, 650)
      }
    } catch {
      setError('Something went wrong while saving the task.')
      setIsSaving(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-4xl">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column (~65%): Interactive Stationery Form */}
        <div className="lg:col-span-7">
          {/* Creative Header */}
          <div className="mb-5 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="relative inline-block text-2xl font-black tracking-tight text-[#171717] sm:text-3xl">
                {isEditing ? 'A little change of plans.' : 'Make a little plan.'}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 14"
                  className="mt-1 h-2.5 w-44"
                  fill="none"
                >
                  <motion.path
                    d="M3 8C55 2 140 12 217 5"
                    stroke="#FDE047"
                    strokeWidth="6"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.6 }}
                  />
                </svg>
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#737373] sm:text-sm">
                {isEditing
                  ? 'Adjust. Refocus. Keep going.'
                  : 'Big things begin with small to-dos.'}
              </p>
            </div>

            {hasUnsavedChanges && (
              <span className="rounded-full border border-[#2563EB]/30 bg-[#EFF6FF] px-3 py-1 text-[11px] font-extrabold text-[#2563EB]">
                Unsaved changes
              </span>
            )}
          </div>

          {/* Mobile Compact Preview */}
          <div className="mb-5 lg:hidden">
            <TaskStickyPreview
              title={title}
              description={description}
              priority={priority}
              dueDate={dueDate}
              dueTime={dueTime}
              animationPhase={animationPhase}
              compact
            />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Notebook-style Task Title */}
            <div>
              <label
                htmlFor="task-title"
                className="mb-1 block text-xs font-extrabold text-[#171717]"
              >
                What&apos;s on your mind? <span className="text-rose-500">*</span>
              </label>
              <div
                className={`flex items-center rounded-2xl border-2 bg-[#FFFDF7] px-4 py-2.5 transition ${
                  error
                    ? 'border-rose-500'
                    : hasUnsavedChanges && title !== initialTask?.title
                    ? 'border-[#2563EB] ring-4 ring-[#2563EB]/10'
                    : 'border-[#171717] focus-within:border-[#2563EB] focus-within:ring-4 focus-within:ring-[#2563EB]/10'
                }`}
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(transparent, transparent 27px, #E5E7EB 28px)',
                }}
              >
                <input
                  id="task-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="Write your next little win..."
                  className="w-full bg-transparent text-sm font-bold text-[#171717] placeholder:font-medium placeholder:text-[#A3A3A3] focus:outline-none"
                />
                {title.trim().length > 0 && (
                  <span className="ml-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                )}
              </div>
              {error && (
                <p role="alert" className="mt-1 text-xs font-bold text-rose-600">
                  {error}
                </p>
              )}
            </div>

            {/* Optional Description */}
            <div>
              <label
                htmlFor="task-desc"
                className="mb-1 block text-xs font-extrabold text-[#171717]"
              >
                Little notes (optional)
              </label>
              <textarea
                id="task-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Any helpful details or steps..."
                className={`w-full resize-none rounded-2xl border-2 bg-white px-4 py-2.5 text-xs font-medium text-[#171717] outline-none transition ${
                  hasUnsavedChanges &&
                  description !== (initialTask?.description || '')
                    ? 'border-[#2563EB]'
                    : 'border-[#171717] focus:border-[#2563EB]'
                }`}
              />
            </div>

            {/* Creative Priority Selection Cards */}
            <div>
              <span className="mb-1.5 block text-xs font-extrabold text-[#171717]">
                How urgent is it?
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {PRIORITY_CARDS.map((card) => {
                  const selected = priority === card.id
                  return (
                    <motion.button
                      key={card.id}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setPriority(card.id)}
                      className={`flex flex-col items-center rounded-2xl border-2 p-2.5 text-center transition cursor-pointer ${
                        selected
                          ? card.activeClass
                          : 'border-[#E5E7EB] bg-[#F5F5F0] hover:border-[#171717]/40'
                      }`}
                    >
                      <PriorityIllustration level={card.id} selected={selected} />
                      <span className="mt-1 text-xs font-black text-[#171717]">
                        {card.id}
                      </span>
                      <span className="text-[10px] font-semibold text-[#525252]">
                        {card.sub}
                      </span>
                    </motion.button>
                  )
                })}
              </div>
            </div>

            {/* Date & Time with Quick Shortcuts */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#171717]">
                  When should it happen?
                </span>
                <div className="flex gap-1.5">
                  {[
                    { label: 'Today', val: todayStr },
                    { label: 'Tomorrow', val: tomorrowStr },
                    { label: 'Next Week', val: nextWeekStr },
                  ].map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setDueDate(s.val)}
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold transition cursor-pointer ${
                        dueDate === s.val
                          ? 'border-[#171717] bg-[#FDE047] text-[#171717]'
                          : 'border-[#E5E7EB] bg-[#F5F5F0] text-[#525252] hover:border-[#171717]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  id="task-date"
                  type="date"
                  aria-label="Due Date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-2xl border-2 border-[#171717] bg-white px-3 py-2 text-xs font-bold text-[#171717] outline-none focus:border-[#2563EB]"
                />
                <input
                  id="task-time"
                  type="time"
                  aria-label="Due Time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  className="w-full rounded-2xl border-2 border-[#171717] bg-white px-3 py-2 text-xs font-bold text-[#171717] outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            {/* Expandable More Options Accordion */}
            <div className="overflow-hidden rounded-2xl border-2 border-[#171717]/15 bg-[#F5F5F0]">
              <button
                type="button"
                onClick={() => setShowMore((p) => !p)}
                aria-expanded={showMore}
                className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-extrabold text-[#171717] cursor-pointer"
              >
                <span>More options</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    showMore ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {showMore && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden border-t border-[#E5E7EB]"
                  >
                    <div className="space-y-3 p-4">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                            Workspace
                          </label>
                          <select
                            value={workspaceId}
                            onChange={(e) => setWorkspaceId(e.target.value)}
                            className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold outline-none"
                          >
                            <option value="">No workspace</option>
                            {workspaces.map((ws) => (
                              <option key={ws.id} value={ws.id}>
                                {ws.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                            Linked Personal Goal
                          </label>
                          <select
                            value={goalId}
                            onChange={(e) => setGoalId(e.target.value)}
                            className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold outline-none"
                          >
                            <option value="">None</option>
                            {goals.map((g) => (
                              <option key={g.id} value={g.id}>
                                {g.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                            Project
                          </label>
                          <select
                            value={projectId}
                            onChange={(e) => {
                              setProjectId(e.target.value)
                              setAssigneeId('')
                            }}
                            className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold outline-none"
                          >
                            <option value="">Personal Task</option>
                            {projects.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} ({p.type})
                              </option>
                            ))}
                          </select>
                        </div>

                        {selectedProject?.type === 'team' && (
                          <div>
                            <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                              Assignee
                            </label>
                            <select
                              value={assigneeId}
                              onChange={(e) => setAssigneeId(e.target.value)}
                              className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold outline-none"
                            >
                              <option value="">Unassigned</option>
                              {(selectedProject.members || []).map((m) => (
                                <option key={m.userId} value={m.userId}>
                                  {m.fullName}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                            Est. Minutes
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={estimatedMinutes}
                            onChange={(e) => setEstimatedMinutes(e.target.value)}
                            placeholder="30"
                            className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                            Reminder
                          </label>
                          <input
                            type="time"
                            value={reminder}
                            onChange={(e) => setReminder(e.target.value)}
                            className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                            Recurrence
                          </label>
                          <select
                            value={recurrence}
                            onChange={(e) => setRecurrence(e.target.value)}
                            className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold outline-none"
                          >
                            <option value="None">None</option>
                            <option value="Daily">Daily</option>
                            <option value="Weekly">Weekly</option>
                            <option value="Monthly">Monthly</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                          Tags
                        </label>
                        <input
                          type="text"
                          value={tagsText}
                          onChange={(e) => setTagsText(e.target.value)}
                          placeholder="Design, Focus, Study"
                          className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold outline-none"
                        />
                      </div>

                      {/* Subtasks */}
                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                          Subtasks
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newSubtask}
                            onChange={(e) => setNewSubtask(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                handleAddSubtask()
                              }
                            }}
                            placeholder="Add a subtask..."
                            className="flex-1 rounded-xl border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleAddSubtask}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#2563EB] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add
                          </button>
                        </div>
                        {subtasks.length > 0 && (
                          <ul className="mt-2 space-y-1">
                            {subtasks.map((st) => (
                              <li
                                key={st.id}
                                className="flex items-center justify-between rounded-xl bg-white px-3 py-1.5 text-xs font-semibold"
                              >
                                <span className="truncate">{st.title}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSubtasks((p) =>
                                      p.filter((x) => x.id !== st.id)
                                    )
                                  }
                                  className="text-[#A3A3A3] hover:text-rose-500 cursor-pointer"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      {availableDeps.length > 0 && (
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                            Depends On
                          </label>
                          <select
                            value={dependsOn[0] || ''}
                            onChange={(e) =>
                              setDependsOn(
                                e.target.value ? [e.target.value] : []
                              )
                            }
                            className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold outline-none"
                          >
                            <option value="">No dependency</option>
                            {availableDeps.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-col-reverse justify-end gap-2.5 pt-2 sm:flex-row">
              <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                className="rounded-full border-2 border-[#171717] bg-white px-5 py-2.5 text-xs font-extrabold text-[#171717] transition hover:bg-[#F5F5F0] cursor-pointer"
              >
                Cancel
              </button>
              <motion.button
                type="submit"
                disabled={isSaving}
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#171717] bg-[#2563EB] px-6 py-2.5 text-xs font-extrabold text-white shadow-[0_4px_0_#171717] transition hover:bg-[#1D4ED8] disabled:opacity-70 cursor-pointer"
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4 text-[#FDE047]" />
                )}
                <span>{isEditing ? 'Save Changes' : 'Create my task'}</span>
              </motion.button>
            </div>
          </form>
        </div>

        {/* Right Column (~35%): Live Sticky-Note Preview */}
        <div className="hidden lg:col-span-5 lg:block">
          <TaskStickyPreview
            title={title}
            description={description}
            priority={priority}
            dueDate={dueDate}
            dueTime={dueTime}
            animationPhase={animationPhase}
          />
        </div>
      </div>
    </Modal>
  )
}
