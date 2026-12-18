import { useState, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
} from '@dnd-kit/core'
import {
  CalendarDays,
  UserPlus,
  Plus,
  CheckCircle2,
  Circle,
  RotateCw,
  Ban,
  Trash2,
  History,
  ListTodo,
} from 'lucide-react'
import DashboardLayout from '../layouts/DashboardLayout'
import InviteMembersModal from '../components/projects/InviteMembersModal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'
import { usePlanIt, getTaskProgress } from '../context/PlanItContext'
import { useToast } from '../context/ToastContext'
import { getWorkspaceIcon } from '../utils/workspaceIcons'
import { getAvatarById } from '../constants/avatars'
import { TODAY_ISO } from '../data/demoData'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'board', label: 'Board' },
  { id: 'members', label: 'Members' },
  { id: 'activity', label: 'Activity' },
  { id: 'settings', label: 'Settings' },
]

const INVITE_STATUS_STYLE = {
  Pending: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  Accepted: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  Declined: 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300',
  Expired: 'bg-neutral-100 text-neutral-600 dark:bg-slate-800 dark:text-slate-400',
  Revoked: 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300',
}

function BoardCard({ task, members, onOpenDetails }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: task.id })
  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined
  const assignee = members.find((m) => m.userId === task.assigneeId)
  const avatar = assignee ? getAvatarById(assignee.avatarId) : null

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onOpenDetails(task)}
      className={`cursor-grab rounded-2xl border border-[#E5E7EB] bg-white p-3.5 shadow-2xs transition hover:border-[#1677EF]/50 active:cursor-grabbing dark:border-slate-700 dark:bg-slate-800 ${
        isDragging ? 'opacity-75 shadow-lg ring-2 ring-[#1677EF]' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold text-[#1677EF]">
          {task.priority}
        </span>
        {assignee && avatar && (
          <span
            title={assignee.fullName}
            className="text-xs"
          >
            {avatar.emoji}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-xs font-bold text-[#171717] dark:text-slate-100">
        {task.title}
      </p>
      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB] dark:bg-slate-700">
        <div
          className="h-full rounded-full bg-[#1677EF]"
          style={{ width: `${getTaskProgress(task)}%` }}
        />
      </div>
    </div>
  )
}

function BoardColumn({ id, title, tasks, members, onOpenDetails }) {
  const { setNodeRef, isOver } = useDroppable({ id })
  return (
    <div
      ref={setNodeRef}
      className={`min-h-[260px] rounded-3xl border p-4 transition ${
        isOver
          ? 'border-[#1677EF] bg-[#1677EF]/5'
          : 'border-[#E5E7EB] bg-[#FAFAFA] dark:border-slate-800 dark:bg-slate-900/60'
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wide text-[#525252] dark:text-slate-300">
          {title}
        </h3>
        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-[#171717] dark:bg-slate-800 dark:text-slate-200">
          {tasks.length}
        </span>
      </div>
      <div className="space-y-2.5">
        {tasks.map((task) => (
          <BoardCard
            key={task.id}
            task={task}
            members={members}
            onOpenDetails={onOpenDetails}
          />
        ))}
      </div>
    </div>
  )
}

export default function ProjectDetailsPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const {
    user,
    projects,
    tasks,
    invitations,
    toggleTask,
    updateTask,
    updateProject,
    deleteProject,
    updateMemberRole,
    removeMember,
    resendInvitation,
    revokeInvitation,
  } = usePlanIt()
  const { showToast } = useToast()

  const project = projects.find((p) => p.id === projectId)
  const [activeTab, setActiveTab] = useState('overview')
  const [inviteOpen, setInviteOpen] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  // Task filters
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [assigneeFilter, setAssigneeFilter] = useState('all')

  // Settings edit state
  const [editName, setEditName] = useState(project?.name || '')
  const [editDesc, setEditDesc] = useState(project?.description || '')
  const [editDeadline, setEditDeadline] = useState(project?.deadline || '')

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

  const projectTasks = useMemo(
    () => tasks.filter((t) => !t.archived && t.projectId === projectId),
    [tasks, projectId]
  )

  const projectInvites = useMemo(
    () => invitations.filter((i) => i.projectId === projectId),
    [invitations, projectId]
  )

  const filteredTasks = useMemo(() => {
    let list = projectTasks
    if (statusFilter === 'completed') list = list.filter((t) => t.completed)
    if (statusFilter === 'pending') list = list.filter((t) => !t.completed)
    if (priorityFilter !== 'All') {
      list = list.filter((t) => t.priority === priorityFilter)
    }
    if (assigneeFilter !== 'all') {
      list = list.filter((t) => t.assigneeId === assigneeFilter)
    }
    return list
  }, [projectTasks, statusFilter, priorityFilter, assigneeFilter])

  if (!project) {
    return (
      <DashboardLayout>
        <div className="rounded-3xl border border-[#E5E7EB] bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-xl font-bold">Project not found</h1>
          <Link
            to="/projects"
            className="mt-4 inline-block text-sm font-semibold text-[#1677EF] hover:underline"
          >
            Back to All Projects
          </Link>
        </div>
      </DashboardLayout>
    )
  }

  const Icon = getWorkspaceIcon(project.icon)
  const completedCount = projectTasks.filter((t) => t.completed).length
  const pendingCount = projectTasks.length - completedCount
  const overdueCount = projectTasks.filter(
    (t) => !t.completed && t.dueDate && t.dueDate < TODAY_ISO
  ).length
  const progressPct =
    projectTasks.length > 0
      ? Math.round((completedCount / projectTasks.length) * 100)
      : 0

  const currentMember = (project.members || []).find(
    (m) => m.userId === user.id
  )
  const canManageMembers = currentMember?.role === 'Owner'
  const canManageTasks =
    currentMember?.role === 'Owner' || currentMember?.role === 'Editor'

  const handleBoardDragEnd = async (event) => {
    const { active, over } = event
    if (!over) return
    const col = over.id
    if (col === 'completed') {
      await updateTask(active.id, {
        completed: true,
        status: 'completed',
        completedAt: TODAY_ISO,
      })
    } else if (col === 'in_progress') {
      await updateTask(active.id, {
        completed: false,
        status: 'in_progress',
        completedAt: null,
      })
    } else {
      await updateTask(active.id, {
        completed: false,
        status: 'pending',
        completedAt: null,
      })
    }
  }

  const handleSaveSettings = async (e) => {
    e.preventDefault()
    if (!editName.trim()) return
    await updateProject(project.id, {
      name: editName.trim(),
      description: editDesc.trim(),
      deadline: editDeadline,
    })
    showToast({ title: 'Project settings saved', type: 'success' })
  }

  return (
    <DashboardLayout>
      {({ openCreateTask, openTaskDetails }) => (
        <div className="space-y-6">
          {/* Project Header Card */}
          <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div className="flex items-start gap-4">
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
                  style={{
                    backgroundColor: `${project.color}18`,
                    color: project.color,
                  }}
                >
                  <Icon className="h-7 w-7" />
                </div>
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-[#171717] dark:text-slate-100">
                    {project.name}
                  </h1>
                  <p className="mt-1 text-sm text-[#737373] dark:text-slate-400">
                    {project.description}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#525252] dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-[#1677EF]" />
                      Deadline: {project.deadline}
                    </span>
                    <span>
                      Progress: <strong className="text-[#1677EF]">{progressPct}%</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Member Avatars */}
                <div className="flex -space-x-2">
                  {(project.members || []).map((m) => {
                    const av = getAvatarById(m.avatarId)
                    return (
                      <div
                        key={m.userId}
                        title={`${m.fullName} (${m.role})`}
                        className={`relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-white dark:border-slate-900 ${av.pastelBg}`}
                      >
                        <img
                          src={av.image}
                          alt={m.fullName}
                          className="h-full w-full object-cover"
                        />
                        <span aria-hidden="true" className="absolute text-sm">
                          {av.emoji}
                        </span>
                      </div>
                    )
                  })}
                </div>

                {project.type === 'team' && canManageMembers && (
                  <button
                    type="button"
                    onClick={() => setInviteOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2 text-xs font-semibold text-[#171717] hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    <UserPlus className="h-3.5 w-3.5 text-[#1677EF]" />
                    Invite Members
                  </button>
                )}

                {canManageTasks && (
                  <button
                    type="button"
                    onClick={() => openCreateTask(TODAY_ISO, project.id)}
                    className="inline-flex items-center gap-1.5 rounded-2xl bg-[#1677EF] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#1266D4] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Add Task
                  </button>
                )}
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB] dark:bg-slate-800">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%`, backgroundColor: project.color }}
              />
            </div>

            {/* Navigation Tabs */}
            <div className="mt-5 flex flex-wrap gap-1.5 border-t border-[#E5E7EB] pt-4 dark:border-slate-800">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#1677EF]/10 text-[#1677EF]'
                      : 'text-[#525252] hover:bg-[#FAFAFA] dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Tasks', val: projectTasks.length },
                { label: 'Completed', val: completedCount },
                { label: 'Pending', val: pendingCount },
                { label: 'Overdue', val: overdueCount },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <p className="text-xs font-semibold text-[#737373]">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#171717] dark:text-slate-100">
                    {stat.val}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#E5E7EB] bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="all">Status: All</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                </select>

                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="All">Priority: All</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>

                <select
                  value={assigneeFilter}
                  onChange={(e) => setAssigneeFilter(e.target.value)}
                  className="rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="all">Assignee: Everyone</option>
                  {(project.members || []).map((m) => (
                    <option key={m.userId} value={m.userId}>
                      {m.fullName}
                    </option>
                  ))}
                </select>
              </div>

              {filteredTasks.length === 0 ? (
                <EmptyState
                  icon={ListTodo}
                  title="No project tasks match"
                  description="Create a task for this project or adjust your filters."
                  actionLabel="Add Project Task"
                  onAction={() => openCreateTask(TODAY_ISO, project.id)}
                />
              ) : (
                <div className="space-y-2.5">
                  {filteredTasks.map((task) => {
                    const assignee = (project.members || []).find(
                      (m) => m.userId === task.assigneeId
                    )
                    return (
                      <div
                        key={task.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            type="button"
                            onClick={() => toggleTask(task.id)}
                            className="shrink-0 cursor-pointer"
                          >
                            {task.completed ? (
                              <CheckCircle2 className="h-5 w-5 text-[#1677EF]" />
                            ) : (
                              <Circle className="h-5 w-5 text-[#A3A3A3]" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => openTaskDetails(task)}
                            className="text-left min-w-0 cursor-pointer"
                          >
                            <p
                              className={`truncate text-sm font-bold ${
                                task.completed
                                  ? 'text-[#A3A3A3] line-through'
                                  : 'text-[#171717] dark:text-slate-100'
                              }`}
                            >
                              {task.title}
                            </p>
                            <p className="text-[11px] text-[#737373]">
                              {task.dueDate} &bull;{' '}
                              {assignee ? assignee.fullName : 'Unassigned'}
                            </p>
                          </button>
                        </div>

                        <span className="rounded-lg bg-[#FAFAFA] px-2.5 py-1 text-[11px] font-semibold text-[#525252] dark:bg-slate-800 dark:text-slate-300">
                          {task.priority}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'board' && (
            <DndContext sensors={sensors} onDragEnd={handleBoardDragEnd}>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <BoardColumn
                  id="pending"
                  title="Pending"
                  tasks={projectTasks.filter(
                    (t) => !t.completed && t.status !== 'in_progress'
                  )}
                  members={project.members || []}
                  onOpenDetails={openTaskDetails}
                />
                <BoardColumn
                  id="in_progress"
                  title="In Progress"
                  tasks={projectTasks.filter(
                    (t) => !t.completed && t.status === 'in_progress'
                  )}
                  members={project.members || []}
                  onOpenDetails={openTaskDetails}
                />
                <BoardColumn
                  id="completed"
                  title="Completed"
                  tasks={projectTasks.filter((t) => t.completed)}
                  members={project.members || []}
                  onOpenDetails={openTaskDetails}
                />
              </div>
            </DndContext>
          )}

          {activeTab === 'members' && (
            <div className="space-y-5">
              {/* Accepted Members */}
              <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <h2 className="mb-4 text-sm font-bold text-[#171717] dark:text-slate-100">
                  Accepted Members ({(project.members || []).length})
                </h2>
                <div className="space-y-2.5">
                  {(project.members || []).map((m) => {
                    const av = getAvatarById(m.avatarId)
                    return (
                      <div
                        key={m.userId}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB]/80 bg-[#FAFAFA] px-4 py-3 dark:border-slate-800 dark:bg-slate-800/50"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl ${av.pastelBg}`}
                          >
                            <img
                              src={av.image}
                              alt={m.fullName}
                              className="h-full w-full object-cover"
                            />
                            <span aria-hidden="true" className="absolute text-base">
                              {av.emoji}
                            </span>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#171717] dark:text-slate-100">
                              {m.fullName}
                            </p>
                            <p className="text-[11px] text-[#737373]">
                              {m.email}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {canManageMembers && m.userId !== user.id ? (
                            <>
                              <select
                                value={m.role}
                                onChange={(e) =>
                                  updateMemberRole(
                                    project.id,
                                    m.userId,
                                    e.target.value
                                  )
                                }
                                className="rounded-xl border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                              >
                                <option value="Owner">Owner</option>
                                <option value="Editor">Editor</option>
                                <option value="Member">Member</option>
                              </select>
                              <button
                                type="button"
                                onClick={() =>
                                  removeMember(project.id, m.userId)
                                }
                                aria-label={`Remove ${m.fullName}`}
                                className="rounded-lg p-1.5 text-[#737373] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          ) : (
                            <span className="rounded-lg bg-[#1677EF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#1677EF]">
                              {m.role}
                            </span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Invitations */}
              {project.type === 'team' && (
                <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#171717] dark:text-slate-100">
                      Invitations ({projectInvites.length})
                    </h2>
                    {canManageMembers && (
                      <button
                        type="button"
                        onClick={() => setInviteOpen(true)}
                        className="text-xs font-semibold text-[#1677EF] hover:underline cursor-pointer"
                      >
                        + Send Invite
                      </button>
                    )}
                  </div>

                  {projectInvites.length === 0 ? (
                    <p className="text-xs text-[#737373]">
                      No invitations sent for this project yet.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {projectInvites.map((inv) => (
                        <div
                          key={inv.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB]/80 bg-[#FAFAFA] px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-800/50"
                        >
                          <div>
                            <p className="font-bold text-[#171717] dark:text-slate-100">
                              {inv.email}
                            </p>
                            <p className="text-[11px] text-[#737373]">
                              Role: {inv.role} &bull;{' '}
                              <Link
                                to={`/invite/${inv.token}`}
                                className="text-[#1677EF] hover:underline"
                              >
                                Preview invite link
                              </Link>
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                                INVITE_STATUS_STYLE[inv.status] ||
                                INVITE_STATUS_STYLE.Pending
                              }`}
                            >
                              {inv.status}
                            </span>

                            {canManageMembers && inv.status === 'Pending' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    resendInvitation(inv.id)
                                    showToast({
                                      title: 'Invitation resent (demo mode)',
                                      type: 'info',
                                    })
                                  }}
                                  title="Resend"
                                  className="rounded-lg p-1.5 text-[#737373] hover:bg-white hover:text-[#1677EF] cursor-pointer"
                                >
                                  <RotateCw className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    revokeInvitation(inv.id)
                                    showToast({
                                      title: 'Invitation revoked',
                                      type: 'info',
                                    })
                                  }}
                                  title="Revoke"
                                  className="rounded-lg p-1.5 text-[#737373] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                                >
                                  <Ban className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#171717] dark:text-slate-100">
                <History className="h-4 w-4 text-[#1677EF]" />
                Project Activity
              </h2>
              <div className="space-y-3">
                {(project.activity || []).map((act) => (
                  <div
                    key={act.id}
                    className="flex items-center justify-between rounded-2xl bg-[#FAFAFA] px-4 py-3 text-xs dark:bg-slate-800/50"
                  >
                    <span className="font-medium text-[#171717] dark:text-slate-200">
                      {act.text}
                    </span>
                    <span className="text-[11px] text-[#A3A3A3]">
                      {act.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="space-y-4 rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <h2 className="text-base font-bold text-[#171717] dark:text-slate-100">
                Project Settings
              </h2>
              <div className="max-w-md space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Project Name
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2.5 text-sm outline-none focus:border-[#1677EF] dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="w-full resize-none rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2.5 text-sm outline-none dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={editDeadline}
                    onChange={(e) => setEditDeadline(e.target.value)}
                    className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2.5 text-sm outline-none dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] pt-4 dark:border-slate-800">
                {canManageMembers ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteOpen(true)}
                    className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    Delete Project
                  </button>
                ) : (
                  <span />
                )}

                <button
                  type="submit"
                  className="rounded-2xl bg-[#1677EF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1266D4] cursor-pointer"
                >
                  Save Settings
                </button>
              </div>
            </form>
          )}

          <InviteMembersModal
            isOpen={inviteOpen}
            onClose={() => setInviteOpen(false)}
            project={project}
          />

          <ConfirmDialog
            isOpen={confirmDeleteOpen}
            onClose={() => setConfirmDeleteOpen(false)}
            onConfirm={async () => {
              await deleteProject(project.id)
              setConfirmDeleteOpen(false)
              showToast({ title: 'Project deleted', type: 'info' })
              navigate('/projects')
            }}
            title="Delete this project?"
            description={`"${project.name}" and its project tasks will be removed.`}
            confirmLabel="Delete Project"
          />
        </div>
      )}
    </DashboardLayout>
  )
}
