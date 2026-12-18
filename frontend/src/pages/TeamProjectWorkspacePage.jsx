import { useState, useEffect, useCallback, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  UserPlus,
  Users,
  Activity as ActivityIcon,
  Settings,
  LayoutGrid,
  Kanban,
  Trash2,
  LogOut,
  Crown,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
} from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import Avatar from '../components/ui/Avatar'
import InviteMembersModal from '../components/teams/InviteMembersModal'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import * as teamService from '../services/teamService'

const KANBAN_COLUMNS = [
  { id: 'todo', label: 'To Do', bg: 'bg-[#FFFEF5]' },
  { id: 'in_progress', label: 'In Progress', bg: 'bg-blue-50/70' },
  { id: 'completed', label: 'Completed', bg: 'bg-emerald-50/70' },
]

export default function TeamProjectWorkspacePage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { currentUser, authStatus } = useAuth()
  const { showToast } = useToast()

  const [tab, setTab] = useState('board') // 'overview' | 'board' | 'members' | 'activity' | 'settings'
  const [project, setProject] = useState(null)
  const [members, setMembers] = useState([])
  const [tasks, setTasks] = useState([])
  const [activity, setActivity] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [inviteOpen, setInviteOpen] = useState(false)

  // Task filters & creation
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskPriority, setNewTaskPriority] = useState('medium')
  const [newTaskAssignee, setNewTaskAssignee] = useState('')
  const [newTaskDueDate, setNewTaskDueDate] = useState('')
  const [creatingTask, setCreatingTask] = useState(false)

  // Owner settings form
  const [settingsForm, setSettingsForm] = useState({
    name: '',
    description: '',
    status: 'active',
  })

  const loadWorkspace = useCallback(async () => {
    if (authStatus !== 'authenticated' || !currentUser?.id || !projectId) return
    setLoading(true)
    setError('')
    const [projRes, tasksRes, statsRes, actRes] = await Promise.all([
      teamService.fetchTeamProject(projectId),
      teamService.fetchTeamTasks(projectId),
      teamService.fetchProjectStats(projectId),
      teamService.fetchProjectActivity(projectId),
    ])
    setLoading(false)

    if (!projRes.ok || !projRes.data?.project) {
      setError(projRes.message || 'Project not found or access denied.')
      return
    }
    const p = projRes.data.project
    setProject(p)
    setMembers(p.members || [])
    setSettingsForm({
      name: p.name,
      description: p.description || '',
      status: p.status || 'active',
    })
    if (tasksRes.ok && tasksRes.data?.tasks) setTasks(tasksRes.data.tasks)
    if (statsRes.ok && statsRes.data?.stats) setStats(statsRes.data.stats)
    if (actRes.ok && actRes.data?.activity) setActivity(actRes.data.activity)
  }, [authStatus, currentUser?.id, projectId])

  useEffect(() => {
    setProject(null)
    setTasks([])
    setMembers([])
    loadWorkspace()
  }, [loadWorkspace, currentUser?.avatarId, currentUser?.fullName])

  const isOwner = project?.myRole === 'owner'

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false
      if (
        search.trim() &&
        !t.title.toLowerCase().includes(search.trim().toLowerCase())
      ) {
        return false
      }
      return true
    })
  }, [tasks, priorityFilter, search])

  const handleCreateTask = async (e) => {
    e.preventDefault()
    if (!newTaskTitle.trim() || creatingTask) return
    setCreatingTask(true)
    const res = await teamService.createTeamTask(projectId, {
      title: newTaskTitle.trim(),
      priority: newTaskPriority,
      assignedTo: newTaskAssignee || null,
      dueDate: newTaskDueDate || null,
    })
    setCreatingTask(false)
    if (res.ok && res.data?.task) {
      setNewTaskTitle('')
      setNewTaskDueDate('')
      setNewTaskAssignee('')
      showToast({ title: 'Team task added', type: 'success' })
      loadWorkspace()
    } else {
      showToast({ title: res.message || 'Could not create task', type: 'error' })
    }
  }

  const handleStatusChange = async (task, nextStatus) => {
    const prevTasks = tasks
    setTasks((cur) =>
      cur.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    )
    const res = await teamService.updateTeamTaskStatus(projectId, task.id, nextStatus)
    if (!res.ok) {
      setTasks(prevTasks)
      showToast({ title: res.message || 'Permission denied', type: 'error' })
    } else {
      loadWorkspace()
    }
  }

  const handleAssign = async (taskId, assignedTo) => {
    const res = await teamService.assignTeamTask(projectId, taskId, assignedTo || null)
    if (res.ok) {
      loadWorkspace()
    } else {
      showToast({ title: res.message || 'Could not assign task', type: 'error' })
    }
  }

  const handleDeleteTask = async (taskId) => {
    const res = await teamService.deleteTeamTask(projectId, taskId)
    if (res.ok) {
      showToast({ title: 'Task deleted', type: 'info' })
      loadWorkspace()
    } else {
      showToast({ title: res.message || 'Could not delete task', type: 'error' })
    }
  }

  const handleRemoveMember = async (userId) => {
    const res = await teamService.removeProjectMember(projectId, userId)
    if (res.ok) {
      showToast({ title: 'Member removed', type: 'info' })
      loadWorkspace()
    } else {
      showToast({ title: res.message || 'Could not remove member', type: 'error' })
    }
  }

  const handleTransferOwnership = async (newOwnerId) => {
    const res = await teamService.transferProjectOwnership(projectId, newOwnerId)
    if (res.ok) {
      showToast({ title: 'Ownership transferred', type: 'success' })
      loadWorkspace()
    } else {
      showToast({ title: res.message || 'Could not transfer ownership', type: 'error' })
    }
  }

  const handleLeaveProject = async () => {
    const res = await teamService.leaveTeamProject(projectId)
    if (res.ok) {
      showToast({ title: 'You left the project', type: 'info' })
      navigate('/projects')
    } else {
      showToast({ title: res.message || 'Could not leave project', type: 'error' })
    }
  }

  const handleSaveSettings = async (e) => {
    e.preventDefault()
    const res = await teamService.updateTeamProject(projectId, settingsForm)
    if (res.ok) {
      showToast({ title: 'Project updated', type: 'success' })
      loadWorkspace()
    } else {
      showToast({ title: res.message || 'Could not update project', type: 'error' })
    }
  }

  const handleDeleteProject = async () => {
    const res = await teamService.deleteTeamProject(projectId)
    if (res.ok) {
      showToast({ title: 'Project deleted', type: 'info' })
      navigate('/projects')
    } else {
      showToast({ title: res.message || 'Could not delete project', type: 'error' })
    }
  }

  return (
    <AppLayout>
      {loading && !project ? (
        <div className="py-16 text-center text-sm font-bold text-neutral-500">
          Loading workspace...
        </div>
      ) : error ? (
        <div className="rounded-[28px] border-2 border-[#171717] bg-white p-8 text-center space-y-4">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-500" />
          <p className="text-base font-bold text-[#171717]">{error}</p>
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="rounded-full border-2 border-[#171717] bg-[#FDE047] px-5 py-2 text-xs font-extrabold cursor-pointer"
          >
            Back to Team Projects
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col justify-between gap-4 rounded-[28px] border-2 border-[#171717] bg-white p-5 shadow-[0_5px_0_#171717] sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/projects')}
                className="rounded-full border-2 border-[#171717] bg-[#FFFEF5] p-2 hover:bg-neutral-100 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black text-[#171717]">
                    {project?.name}
                  </h1>
                  <span className="rounded-full border border-[#171717] bg-[#FDE047] px-2.5 py-0.5 text-[10px] font-extrabold uppercase">
                    {project?.myRole}
                  </span>
                </div>
                {project?.description && (
                  <p className="text-xs font-medium text-neutral-500">
                    {project.description}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {isOwner ? (
                <button
                  type="button"
                  onClick={() => setInviteOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-[#2563EB] px-4 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Invite Members
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleLeaveProject}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-white px-4 py-2 text-xs font-extrabold text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Leave Project
                </button>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'board', label: 'Task Board', icon: Kanban },
              { id: 'overview', label: 'Overview', icon: LayoutGrid },
              { id: 'members', label: `Members (${members.length})`, icon: Users },
              { id: 'activity', label: 'Activity', icon: ActivityIcon },
              ...(isOwner
                ? [{ id: 'settings', label: 'Settings', icon: Settings }]
                : []),
            ].map((item) => {
              const Icon = item.icon
              const active = tab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-2 rounded-full border-2 border-[#171717] px-4 py-2 text-xs font-extrabold transition cursor-pointer ${
                    active
                      ? 'bg-[#FDE047] text-[#171717] shadow-[0_3px_0_#171717]'
                      : 'bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              )
            })}
          </div>

          {/* TASK BOARD */}
          {tab === 'board' && (
            <div className="space-y-5">
              <form
                onSubmit={handleCreateTask}
                className="flex flex-col gap-2.5 rounded-[24px] border-2 border-[#171717] bg-white p-4 sm:flex-row sm:items-center"
              >
                <input
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Add a shared team task..."
                  className="flex-1 rounded-full border border-neutral-300 px-4 py-2 text-sm font-medium focus:border-[#2563EB] focus:outline-none"
                />
                <select
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value)}
                  className="rounded-full border border-neutral-300 bg-white px-3 py-2 text-xs font-bold"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <select
                  value={newTaskAssignee}
                  onChange={(e) => setNewTaskAssignee(e.target.value)}
                  className="rounded-full border border-neutral-300 bg-white px-3 py-2 text-xs font-bold"
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.userId} value={m.userId}>
                      {m.fullName}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={newTaskDueDate}
                  onChange={(e) => setNewTaskDueDate(e.target.value)}
                  className="rounded-full border border-neutral-300 bg-white px-3 py-2 text-xs font-bold"
                />
                <button
                  type="submit"
                  disabled={creatingTask || !newTaskTitle.trim()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#2563EB] px-4 py-2 text-xs font-extrabold text-white shadow-[0_2px_0_#171717] disabled:opacity-60 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Task
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search team tasks..."
                    className="w-full rounded-full border border-neutral-300 bg-white py-2 pl-9 pr-4 text-xs font-semibold"
                  />
                </div>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="rounded-full border border-neutral-300 bg-white px-3.5 py-2 text-xs font-bold"
                >
                  <option value="all">All Priorities</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {KANBAN_COLUMNS.map((col) => {
                  const colTasks = filteredTasks.filter((t) => t.status === col.id)
                  return (
                    <div
                      key={col.id}
                      className={`rounded-[26px] border-2 border-[#171717] ${col.bg} p-4 space-y-3`}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-black text-[#171717]">
                          {col.label}
                        </h3>
                        <span className="rounded-full border border-[#171717] bg-white px-2.5 py-0.5 text-xs font-extrabold">
                          {colTasks.length}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {colTasks.length === 0 ? (
                          <p className="rounded-2xl border border-dashed border-neutral-300 bg-white/60 p-4 text-center text-xs font-semibold text-neutral-400">
                            No tasks here
                          </p>
                        ) : (
                          colTasks.map((t) => {
                            const canManage =
                              isOwner || t.createdBy === currentUser?.id
                            return (
                              <div
                                key={t.id}
                                className="rounded-2xl border-2 border-[#171717] bg-white p-3.5 shadow-[0_3px_0_#171717] space-y-2.5"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="min-w-0 break-words text-sm font-extrabold text-[#171717]">
                                    {t.title}
                                  </p>
                                  {canManage && (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteTask(t.id)}
                                      className="text-neutral-400 hover:text-red-600 cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold uppercase">
                                  <span className="rounded-full bg-[#F5F5F0] px-2 py-0.5">
                                    {t.priority}
                                  </span>
                                  {t.dueDate && (
                                    <span
                                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${
                                        t.isOverdue
                                          ? 'bg-red-100 text-red-700'
                                          : 'bg-blue-50 text-[#2563EB]'
                                      }`}
                                    >
                                      <Clock className="h-2.5 w-2.5" />
                                      {new Date(t.dueDate).toLocaleDateString()}
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-1 border-t border-neutral-100">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    {t.assignee && (
                                      <Avatar
                                        avatarId={t.assignee.avatarId}
                                        alt={t.assignee.fullName}
                                        className="h-5 w-5 border border-[#171717]"
                                      />
                                    )}
                                    {canManage ? (
                                      <select
                                        value={t.assignedTo || ''}
                                        onChange={(e) => handleAssign(t.id, e.target.value)}
                                        className="max-w-[120px] truncate rounded-full border border-neutral-200 bg-[#FFFEF5] px-2 py-1 text-[11px] font-bold"
                                      >
                                        <option value="">Unassigned</option>
                                        {members.map((m) => (
                                          <option key={m.userId} value={m.userId}>
                                            {m.fullName}
                                          </option>
                                        ))}
                                      </select>
                                    ) : (
                                      <span className="truncate text-[11px] font-semibold text-neutral-500">
                                        {t.assignee ? t.assignee.fullName : 'Unassigned'}
                                      </span>
                                    )}
                                  </div>

                                  <select
                                    value={t.status}
                                    onChange={(e) => handleStatusChange(t, e.target.value)}
                                    className="rounded-full border border-[#171717] bg-[#FDE047] px-2.5 py-1 text-[11px] font-extrabold"
                                  >
                                    <option value="todo">To Do</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="completed">Completed</option>
                                  </select>
                                </div>
                              </div>
                            )
                          })
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && stats && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  { label: 'Total Tasks', value: stats.totalTasks },
                  { label: 'To Do', value: stats.pendingTasks },
                  { label: 'In Progress', value: stats.inProgressTasks },
                  { label: 'Completed', value: stats.completedTasks },
                  { label: 'Overdue', value: stats.overdueTasks },
                  { label: 'Progress', value: `${stats.completionPercentage}%` },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-2xl border-2 border-[#171717] bg-white p-4 shadow-[0_3px_0_#171717]"
                  >
                    <p className="text-[11px] font-extrabold uppercase text-neutral-500">
                      {s.label}
                    </p>
                    <p className="mt-1 text-2xl font-black text-[#171717]">
                      {s.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-[26px] border-2 border-[#171717] bg-white p-5">
                <h3 className="text-base font-black text-[#171717]">
                  Task Distribution by Member
                </h3>
                <div className="mt-4 space-y-3">
                  {(stats.memberDistribution || []).map((m) => (
                    <div
                      key={m.userId}
                      className="flex items-center justify-between rounded-2xl border border-neutral-200 px-4 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar
                          avatarId={m.avatarId}
                          alt={m.fullName}
                          className="h-9 w-9 border border-[#171717]"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#171717]">
                            {m.fullName}
                          </p>
                          <p className="text-[11px] font-semibold uppercase text-neutral-500">
                            {m.role}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-extrabold text-[#171717]">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        {m.completedAssigned} / {m.totalAssigned} completed
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MEMBERS */}
          {tab === 'members' && (
            <div className="rounded-[26px] border-2 border-[#171717] bg-white p-5 space-y-3">
              {members.map((m) => (
                <div
                  key={m.userId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <Avatar
                      avatarId={m.avatarId}
                      alt={m.fullName}
                      className="h-9 w-9 border border-[#171717]"
                    />
                    <div>
                      <p className="text-sm font-extrabold text-[#171717]">
                        {m.fullName}
                      </p>
                      <p className="text-xs font-medium capitalize text-neutral-500">
                        {m.role}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-[#171717] bg-[#F5F5F0] px-3 py-1 text-[11px] font-extrabold uppercase">
                      {m.role}
                    </span>
                    {isOwner && m.role !== 'owner' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleTransferOwnership(m.userId)}
                          title="Transfer ownership"
                          className="inline-flex items-center gap-1 rounded-full border border-neutral-300 px-3 py-1 text-xs font-bold hover:bg-amber-50 cursor-pointer"
                        >
                          <Crown className="h-3.5 w-3.5 text-amber-600" />
                          Make Owner
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(m.userId)}
                          className="rounded-full border border-red-200 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          Remove
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ACTIVITY */}
          {tab === 'activity' && (
            <div className="rounded-[26px] border-2 border-[#171717] bg-white p-5 space-y-3">
              {activity.length === 0 ? (
                <p className="text-sm font-medium text-neutral-500">
                  No project activity recorded yet.
                </p>
              ) : (
                activity.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-100 bg-[#FFFEF5] px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar
                        avatarId={a.actor?.avatarId || 'owl'}
                        alt={a.actor?.fullName}
                        className="h-7 w-7 border border-[#171717]"
                      />
                      <p className="text-xs font-semibold text-[#171717]">
                        <strong>{a.actor?.fullName || 'Teammate'}</strong>{' '}
                        {a.action.replace(/_/g, ' ')}
                        {a.metadata?.title ? `: "${a.metadata.title}"` : ''}
                      </p>
                    </div>
                    <span className="text-[11px] font-medium text-neutral-400">
                      {a.createdAt ? new Date(a.createdAt).toLocaleString() : ''}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* SETTINGS (OWNER ONLY) */}
          {tab === 'settings' && isOwner && (
            <form
              onSubmit={handleSaveSettings}
              className="rounded-[26px] border-2 border-[#171717] bg-white p-6 space-y-4 max-w-xl"
            >
              <h3 className="text-lg font-black text-[#171717]">Project Settings</h3>
              <div>
                <label className="text-xs font-extrabold uppercase text-neutral-600">
                  Name
                </label>
                <input
                  required
                  value={settingsForm.name}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, name: e.target.value })
                  }
                  className="mt-1 w-full rounded-2xl border-2 border-[#171717] px-4 py-2 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="text-xs font-extrabold uppercase text-neutral-600">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={settingsForm.description}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      description: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-2xl border-2 border-[#171717] px-4 py-2 text-sm font-medium"
                />
              </div>
              <div>
                <label className="text-xs font-extrabold uppercase text-neutral-600">
                  Status
                </label>
                <select
                  value={settingsForm.status}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, status: e.target.value })
                  }
                  className="mt-1 w-full rounded-2xl border-2 border-[#171717] bg-white px-4 py-2 text-sm font-semibold"
                >
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={handleDeleteProject}
                  className="rounded-full border-2 border-red-600 px-4 py-2 text-xs font-extrabold text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  Delete Project
                </button>
                <button
                  type="submit"
                  className="rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] cursor-pointer"
                >
                  Save Settings
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <InviteMembersModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        project={project}
        onUpdated={loadWorkspace}
      />
    </AppLayout>
  )
}
