import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useMemo,
  useCallback,
} from 'react'
import { useAuth } from './AuthContext'

const DEFAULT_USER = {
  id: '',
  fullName: '',
  email: '',
  avatarId: 'owl',
  memberSince: null,
}
import {
  INITIAL_WORKSPACES,
  DEFAULT_DASHBOARD_PREFS,
  TODAY_ISO,
} from '../data/demoData'
import { GARDEN_MILESTONES } from '../config/gardenMilestones'
import * as taskService from '../services/taskService'
import * as focusService from '../services/focusService'
import { getAccessToken } from '../services/apiClient'
import * as workspaceService from '../services/workspaceService'
import * as goalService from '../services/goalService'
import * as notificationService from '../services/notificationService'
import * as projectService from '../services/projectService'
import * as invitationService from '../services/invitationService'

const DASHBOARD_PREFS_KEY = 'planit_dashboard_prefs'
const PlanItContext = createContext(null)

const VALID_WORKSPACES = ['Personal', 'Work', 'Study', 'Health', 'General']

function toBackendPriority(priority) {
  const lower = String(priority || 'medium').toLowerCase()
  if (lower === 'low' || lower === 'high' || lower === 'medium') return lower
  return 'medium'
}

function toFrontendPriority(priority) {
  const lower = String(priority || 'medium').toLowerCase()
  if (lower === 'low') return 'Low'
  if (lower === 'high') return 'High'
  return 'Medium'
}

function resolveWorkspaceName(workspaceOrId) {
  if (!workspaceOrId) return 'Personal'
  const byId = INITIAL_WORKSPACES.find((w) => w.id === workspaceOrId)
  const candidate = byId ? byId.name : String(workspaceOrId)
  const match = VALID_WORKSPACES.find(
    (w) => w.toLowerCase() === candidate.toLowerCase()
  )
  return match || 'Personal'
}

function resolveWorkspaceId(workspaceName) {
  const match = INITIAL_WORKSPACES.find(
    (w) => w.name.toLowerCase() === String(workspaceName || '').toLowerCase()
  )
  return match ? match.id : 'ws-personal'
}

function combineLocalDateAndTimeToIso(dueDateStr, dueTimeStr) {
  if (!dueDateStr) return null
  const timePart = dueTimeStr && /^\d{2}:\d{2}$/.test(dueTimeStr) ? dueTimeStr : '23:59'
  const local = new Date(`${dueDateStr}T${timePart}:00`)
  if (Number.isNaN(local.getTime())) return null
  return local.toISOString()
}

function splitIsoToLocalDateAndTime(isoStr) {
  if (!isoStr) return { dueDate: '', dueTime: '' }
  const d = new Date(isoStr)
  if (Number.isNaN(d.getTime())) return { dueDate: '', dueTime: '' }
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return {
    dueDate: `${yyyy}-${mm}-${dd}`,
    dueTime: `${hh}:${min}`,
  }
}

function mapBackendTaskToFrontend(doc) {
  const { dueDate, dueTime } = splitIsoToLocalDateAndTime(doc.dueDate)
  const completed = Boolean(doc.completed ?? doc.status === 'completed')
  return {
    id: doc.id,
    title: doc.title,
    description: doc.description || '',
    priority: toFrontendPriority(doc.priority),
    status: doc.status || (completed ? 'completed' : 'pending'),
    completed,
    dueDate,
    dueTime,
    workspace: doc.workspace || 'Personal',
    workspaceId: resolveWorkspaceId(doc.workspace),
    projectId: null,
    assigneeId: null,
    goalId: null,
    tags: [],
    estimatedMinutes: 0,
    actualMinutes: 0,
    reminder: '',
    recurrence: 'None',
    pinned: Boolean(doc.pinned),
    archived: Boolean(doc.archived),
    isOverdue: Boolean(doc.isOverdue),
    isUpcoming: Boolean(doc.isUpcoming),
    dependsOn: [],
    createdAt: doc.createdAt ? doc.createdAt.slice(0, 10) : TODAY_ISO,
    completedAt: doc.completedAt ? doc.completedAt.slice(0, 10) : null,
    subtasks: [],
    history: [],
  }
}

function mapBackendFocusSession(doc) {
  return {
    id: doc.id,
    coffeeType: doc.coffeeType || 'cappuccino',
    taskId: doc.linkedTaskId || null,
    title: doc.sessionTitle || 'Focus session',
    durationMinutes: doc.plannedMinutes || 25,
    completedAt: doc.completedAt || doc.startedAt || new Date().toISOString(),
    date: (doc.completedAt || doc.startedAt || new Date().toISOString()).slice(0, 10),
    status: doc.status,
  }
}

function loadDashboardPrefs() {
  try {
    const raw = localStorage.getItem(DASHBOARD_PREFS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        ...DEFAULT_DASHBOARD_PREFS,
        ...parsed,
        widgets: parsed.widgets?.length ? parsed.widgets : DEFAULT_DASHBOARD_PREFS.widgets,
      }
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_DASHBOARD_PREFS
}

const initialState = {
  user: DEFAULT_USER,
  tasks: [],
  workspaces: INITIAL_WORKSPACES,
  goals: [],
  notifications: [],
  focusSessions: [],
  projects: [],
  invitations: [],
  dashboardPrefs: loadDashboardPrefs(),
  selectedDateFilter: null,
  xp: 0,
  rewardedTaskIds: [],
  lastGardenReward: null,
}

function planItReducer(state, action) {
  switch (action.type) {
    case 'RESET_USER_DATA': {
      return {
        ...initialState,
        dashboardPrefs: state.dashboardPrefs,
      }
    }
    case 'SET_HYDRATED_DATA': {
      const tasks = action.payload.tasks || []
      const focusSessions = action.payload.focusSessions || []
      const completedTasks = tasks.filter((t) => t.completed)
      return {
        ...state,
        tasks,
        focusSessions,
        xp: completedTasks.length * 10,
        rewardedTaskIds: completedTasks.map((t) => t.id),
      }
    }
    case 'UPDATE_USER': {
      return { ...state, user: { ...state.user, ...action.payload } }
    }
    case 'ADD_TASK': {
      return { ...state, tasks: [action.payload, ...state.tasks] }
    }
    case 'REPLACE_TASK': {
      const { tempId, task } = action.payload
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === tempId ? task : t)),
      }
    }
    case 'UPDATE_TASK': {
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id ? { ...t, ...action.payload.updates } : t
        ),
      }
    }
    case 'TOGGLE_TASK': {
      const target = state.tasks.find((t) => t.id === action.payload)
      const willComplete = target ? !target.completed : false
      const eligibleForXp =
        willComplete &&
        target &&
        !target.projectId &&
        !state.rewardedTaskIds.includes(target.id)
      const nextRewardedIds = eligibleForXp
        ? [...state.rewardedTaskIds, target.id]
        : state.rewardedTaskIds
      const unlockedMilestone = eligibleForXp
        ? GARDEN_MILESTONES.find((m) => m.threshold === nextRewardedIds.length) || null
        : null

      return {
        ...state,
        xp: eligibleForXp ? state.xp + 10 : state.xp,
        rewardedTaskIds: nextRewardedIds,
        lastGardenReward: eligibleForXp
          ? {
              id: `${target.id}-${nextRewardedIds.length}`,
              lifetimeCount: nextRewardedIds.length,
              unlockedMilestone,
            }
          : state.lastGardenReward,
        tasks: state.tasks.map((t) => {
          if (t.id !== action.payload) return t
          const nextCompleted = !t.completed
          return {
            ...t,
            completed: nextCompleted,
            status: nextCompleted ? 'completed' : 'pending',
            completedAt: nextCompleted ? TODAY_ISO : null,
            history: [
              nextCompleted ? 'Marked completed' : 'Reopened task',
              ...(t.history || []),
            ],
          }
        }),
      }
    }
    case 'TOGGLE_SUBTASK': {
      const { taskId, subtaskId } = action.payload
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== taskId) return t
          return {
            ...t,
            subtasks: (t.subtasks || []).map((st) =>
              st.id === subtaskId ? { ...st, done: !st.done } : st
            ),
          }
        }),
      }
    }
    case 'DELETE_TASK': {
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.payload),
      }
    }
    case 'RESTORE_TASK': {
      if (state.tasks.some((t) => t.id === action.payload.id)) return state
      return { ...state, tasks: [action.payload, ...state.tasks] }
    }
    case 'ADD_WORKSPACE': {
      return { ...state, workspaces: [...state.workspaces, action.payload] }
    }
    case 'UPDATE_WORKSPACE': {
      return {
        ...state,
        workspaces: state.workspaces.map((w) =>
          w.id === action.payload.id ? { ...w, ...action.payload.updates } : w
        ),
      }
    }
    case 'DELETE_WORKSPACE': {
      const { workspaceId, targetWorkspaceId } = action.payload
      return {
        ...state,
        workspaces: state.workspaces.filter((w) => w.id !== workspaceId),
        tasks: state.tasks.map((t) =>
          t.workspaceId === workspaceId
            ? { ...t, workspaceId: targetWorkspaceId || null }
            : t
        ),
      }
    }
    case 'ADD_GOAL': {
      return { ...state, goals: [action.payload, ...state.goals] }
    }
    case 'UPDATE_GOAL': {
      return {
        ...state,
        goals: state.goals.map((g) =>
          g.id === action.payload.id ? { ...g, ...action.payload.updates } : g
        ),
      }
    }
    case 'DELETE_GOAL': {
      return {
        ...state,
        goals: state.goals.filter((g) => g.id !== action.payload),
        tasks: state.tasks.map((t) =>
          t.goalId === action.payload ? { ...t, goalId: null } : t
        ),
      }
    }
    case 'ADD_NOTIFICATION': {
      return {
        ...state,
        notifications: [action.payload, ...state.notifications],
      }
    }
    case 'MARK_NOTIFICATION_READ': {
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, read: true } : n
        ),
      }
    }
    case 'MARK_ALL_NOTIFICATIONS_READ': {
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      }
    }
    case 'SNOOZE_NOTIFICATION': {
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload.id
            ? { ...n, read: true, snoozedUntil: action.payload.untilLabel }
            : n
        ),
      }
    }
    case 'DISMISS_NOTIFICATION': {
      return {
        ...state,
        notifications: state.notifications.filter((n) => n.id !== action.payload),
      }
    }
    case 'ADD_FOCUS_SESSION': {
      return {
        ...state,
        focusSessions: [action.payload, ...state.focusSessions],
      }
    }
    case 'SET_DASHBOARD_PREFS': {
      return {
        ...state,
        dashboardPrefs: { ...state.dashboardPrefs, ...action.payload },
      }
    }
    case 'RESET_DASHBOARD_PREFS': {
      return { ...state, dashboardPrefs: DEFAULT_DASHBOARD_PREFS }
    }
    case 'SET_DATE_FILTER': {
      return { ...state, selectedDateFilter: action.payload }
    }
    case 'ADD_PROJECT': {
      return { ...state, projects: [action.payload, ...state.projects] }
    }
    case 'UPDATE_PROJECT': {
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.payload.id ? { ...p, ...action.payload.updates } : p
        ),
      }
    }
    case 'DELETE_PROJECT': {
      return {
        ...state,
        projects: state.projects.filter((p) => p.id !== action.payload),
        tasks: state.tasks.filter((t) => t.projectId !== action.payload),
        invitations: state.invitations.filter(
          (i) => i.projectId !== action.payload
        ),
      }
    }
    case 'ADD_PROJECT_ACTIVITY': {
      const { projectId, entry } = action.payload
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === projectId
            ? { ...p, activity: [entry, ...(p.activity || [])] }
            : p
        ),
      }
    }
    case 'UPDATE_MEMBER_ROLE': {
      const { projectId, userId, role } = action.payload
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                members: p.members.map((m) =>
                  m.userId === userId ? { ...m, role } : m
                ),
              }
            : p
        ),
      }
    }
    case 'REMOVE_MEMBER': {
      const { projectId, userId } = action.payload
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === projectId
            ? { ...p, members: p.members.filter((m) => m.userId !== userId) }
            : p
        ),
      }
    }
    case 'ADD_INVITATIONS': {
      return {
        ...state,
        invitations: [...action.payload, ...state.invitations],
      }
    }
    case 'UPDATE_INVITATION': {
      return {
        ...state,
        invitations: state.invitations.map((inv) =>
          inv.id === action.payload.id
            ? { ...inv, ...action.payload.updates }
            : inv
        ),
      }
    }
    case 'ACCEPT_INVITATION': {
      const { invitationId, member } = action.payload
      const targetInv = state.invitations.find((i) => i.id === invitationId)
      return {
        ...state,
        invitations: state.invitations.map((inv) =>
          inv.id === invitationId ? { ...inv, status: 'Accepted' } : inv
        ),
        projects: targetInv
          ? state.projects.map((p) =>
              p.id === targetInv.projectId
                ? {
                    ...p,
                    members: p.members.some((m) => m.userId === member.userId)
                      ? p.members
                      : [...p.members, member],
                    activity: [
                      {
                        id: `act-${Date.now()}`,
                        text: `${member.fullName} accepted invitation as ${targetInv.role}`,
                        time: 'Just now',
                      },
                      ...(p.activity || []),
                    ],
                  }
                : p
            )
          : state.projects,
      }
    }
    case 'ADD_TASK_COMMENT': {
      const { taskId, comment } = action.payload
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === taskId
            ? { ...t, comments: [...(t.comments || []), comment] }
            : t
        ),
      }
    }
    default:
      return state
  }
}

// eslint-disable-next-line react-refresh/only-export-components
export function getTaskProgress(task) {
  const subs = task.subtasks || []
  if (subs.length === 0) return task.completed ? 100 : 0
  const done = subs.filter((s) => s.done).length
  return Math.round((done / subs.length) * 100)
}

export function PlanItProvider({ children }) {
  const { currentUser, authStatus } = useAuth()
  const [state, dispatch] = useReducer(planItReducer, initialState)

  const refreshTasks = useCallback(async () => {
    if (
      authStatus !== 'authenticated' ||
      !currentUser?.id ||
      !getAccessToken()
    ) {
      return
    }
    const [tasksRes, focusRes] = await Promise.all([
      taskService.fetchTasks({ limit: 100, archived: 'all' }),
      focusService.fetchFocusSessions({ limit: 50 }),
    ])
    const mappedTasks =
      tasksRes.ok && Array.isArray(tasksRes.data?.tasks)
        ? tasksRes.data.tasks.map(mapBackendTaskToFrontend)
        : []
    const mappedSessions =
      focusRes.ok && Array.isArray(focusRes.data?.sessions)
        ? focusRes.data.sessions.map(mapBackendFocusSession)
        : []
    dispatch({
      type: 'SET_HYDRATED_DATA',
      payload: { tasks: mappedTasks, focusSessions: mappedSessions },
    })
  }, [authStatus, currentUser?.id])

  useEffect(() => {
    dispatch({ type: 'RESET_USER_DATA' })
    if (
      authStatus !== 'authenticated' ||
      !currentUser?.id ||
      !getAccessToken()
    ) {
      return
    }
    dispatch({ type: 'UPDATE_USER', payload: currentUser })
    let active = true
    Promise.all([
      taskService.fetchTasks({ limit: 100, archived: 'all' }),
      focusService.fetchFocusSessions({ limit: 50 }),
    ]).then(([tasksRes, focusRes]) => {
      if (!active) return
      const mappedTasks =
        tasksRes.ok && Array.isArray(tasksRes.data?.tasks)
          ? tasksRes.data.tasks.map(mapBackendTaskToFrontend)
          : []
      const mappedSessions =
        focusRes.ok && Array.isArray(focusRes.data?.sessions)
          ? focusRes.data.sessions.map(mapBackendFocusSession)
          : []
      dispatch({
        type: 'SET_HYDRATED_DATA',
        payload: { tasks: mappedTasks, focusSessions: mappedSessions },
      })
    })
    return () => {
      active = false
    }
  }, [authStatus, currentUser?.id])

  useEffect(() => {
    if (currentUser?.id) {
      dispatch({ type: 'UPDATE_USER', payload: currentUser })
    }
  }, [currentUser])

  useEffect(() => {
    try {
      localStorage.setItem(
        DASHBOARD_PREFS_KEY,
        JSON.stringify(state.dashboardPrefs)
      )
    } catch {
      // Ignore storage errors
    }
  }, [state.dashboardPrefs])

  // Task actions
  const updateUser = useCallback((updates) => {
    dispatch({ type: 'UPDATE_USER', payload: updates })
  }, [])

  const addTask = useCallback(async (taskInput) => {
    const dueIso = combineLocalDateAndTimeToIso(
      taskInput.dueDate || TODAY_ISO,
      taskInput.dueTime || ''
    )
    const payload = {
      title: taskInput.title.trim(),
      description: taskInput.description?.trim() || '',
      priority: toBackendPriority(taskInput.priority),
      dueDate: dueIso,
      workspace: resolveWorkspaceName(taskInput.workspace || taskInput.workspaceId),
      pinned: Boolean(taskInput.pinned),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    }
    const res = await taskService.createTask(payload)
    if (!res.ok || !res.data?.task) {
      throw new Error(res.message || 'Failed to create task')
    }
    const created = mapBackendTaskToFrontend(res.data.task)
    dispatch({ type: 'ADD_TASK', payload: created })
    return created
  }, [])

  const updateTask = useCallback(async (id, updates) => {
    const backendUpdates = {}
    if (updates.title !== undefined) backendUpdates.title = String(updates.title).trim()
    if (updates.description !== undefined)
      backendUpdates.description = String(updates.description).trim()
    if (updates.priority !== undefined)
      backendUpdates.priority = toBackendPriority(updates.priority)
    if (updates.dueDate !== undefined || updates.dueTime !== undefined) {
      const existing = state.tasks.find((t) => t.id === id)
      const nextDate = updates.dueDate !== undefined ? updates.dueDate : existing?.dueDate
      const nextTime = updates.dueTime !== undefined ? updates.dueTime : existing?.dueTime
      backendUpdates.dueDate = nextDate
        ? combineLocalDateAndTimeToIso(nextDate, nextTime)
        : null
    }
    if (updates.workspace !== undefined || updates.workspaceId !== undefined) {
      backendUpdates.workspace = resolveWorkspaceName(
        updates.workspace || updates.workspaceId
      )
    }
    if (updates.pinned !== undefined) backendUpdates.pinned = Boolean(updates.pinned)
    if (updates.archived !== undefined)
      backendUpdates.archived = Boolean(updates.archived)

    dispatch({ type: 'UPDATE_TASK', payload: { id, updates } })
    if (Object.keys(backendUpdates).length > 0) {
      const res = await taskService.updateTask(id, backendUpdates)
      if (res.ok && res.data?.task) {
        dispatch({
          type: 'REPLACE_TASK',
          payload: { tempId: id, task: mapBackendTaskToFrontend(res.data.task) },
        })
      }
    }
  }, [state.tasks])

  const toggleTask = useCallback(
    async (id) => {
      const existing = state.tasks.find((t) => t.id === id)
      if (!existing) return
      const willComplete = !existing.completed
      dispatch({ type: 'TOGGLE_TASK', payload: id })
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
      const res = willComplete
        ? await taskService.completeTask(id, tz)
        : await taskService.reopenTask(id)
      if (res.ok && res.data?.task) {
        dispatch({
          type: 'REPLACE_TASK',
          payload: { tempId: id, task: mapBackendTaskToFrontend(res.data.task) },
        })
      }
    },
    [state.tasks]
  )

  const toggleSubtask = useCallback((taskId, subtaskId) => {
    dispatch({ type: 'TOGGLE_SUBTASK', payload: { taskId, subtaskId } })
  }, [])

  const duplicateTask = useCallback(
    async (task) => {
      return addTask({
        title: `${task.title} (Copy)`,
        description: task.description,
        priority: task.priority,
        dueDate: task.dueDate,
        dueTime: task.dueTime,
        workspace: task.workspace || task.workspaceId,
        pinned: task.pinned,
      })
    },
    [addTask]
  )

  const deleteTask = useCallback(async (id) => {
    dispatch({ type: 'DELETE_TASK', payload: id })
    await taskService.deleteTask(id)
  }, [])

  const restoreTask = useCallback(
    async (task) => {
      try {
        await addTask({
          title: task.title,
          description: task.description,
          priority: task.priority,
          dueDate: task.dueDate,
          dueTime: task.dueTime,
          workspace: task.workspace || task.workspaceId,
          pinned: task.pinned,
        })
      } catch {
        dispatch({ type: 'RESTORE_TASK', payload: task })
      }
    },
    [addTask]
  )

  // Workspace actions
  const addWorkspace = useCallback(async (wsInput) => {
    const newWs = {
      id: `ws-${Date.now()}`,
      name: wsInput.name.trim(),
      icon: wsInput.icon || 'Folder',
      color: wsInput.color || '#1677EF',
      goalTarget: Number(wsInput.goalTarget) || 5,
    }
    dispatch({ type: 'ADD_WORKSPACE', payload: newWs })
    await workspaceService.createWorkspace(newWs)
    return newWs
  }, [])

  const updateWorkspace = useCallback(async (id, updates) => {
    dispatch({ type: 'UPDATE_WORKSPACE', payload: { id, updates } })
    await workspaceService.updateWorkspace(id, updates)
  }, [])

  const deleteWorkspace = useCallback(async (workspaceId, targetWorkspaceId = null) => {
    dispatch({
      type: 'DELETE_WORKSPACE',
      payload: { workspaceId, targetWorkspaceId },
    })
    await workspaceService.deleteWorkspace(workspaceId, { targetWorkspaceId })
  }, [])

  // Goal actions
  const addGoal = useCallback(async (goalInput) => {
    const newGoal = {
      id: `goal-${Date.now()}`,
      title: goalInput.title.trim(),
      description: goalInput.description?.trim() || '',
      targetDate: goalInput.targetDate || TODAY_ISO,
      completed: false,
      milestones: goalInput.milestones || [],
    }
    dispatch({ type: 'ADD_GOAL', payload: newGoal })
    await goalService.createGoal(newGoal)
    return newGoal
  }, [])

  const updateGoal = useCallback(async (id, updates) => {
    dispatch({ type: 'UPDATE_GOAL', payload: { id, updates } })
    await goalService.updateGoal(id, updates)
  }, [])

  const deleteGoal = useCallback(async (id) => {
    dispatch({ type: 'DELETE_GOAL', payload: id })
    await goalService.deleteGoal(id)
  }, [])

  // Notification actions
  const addReminder = useCallback((reminder) => {
    const item = {
      id: `notif-${Date.now()}`,
      type: 'reminder',
      title: reminder.title || 'Personal Reminder',
      message: reminder.message,
      taskId: reminder.taskId || null,
      timeLabel: reminder.timeLabel || 'Scheduled',
      read: false,
      snoozedUntil: null,
    }
    dispatch({ type: 'ADD_NOTIFICATION', payload: item })
  }, [])

  const markNotificationRead = useCallback(async (id) => {
    dispatch({ type: 'MARK_NOTIFICATION_READ', payload: id })
    await notificationService.markNotificationRead(id)
  }, [])

  const markAllNotificationsRead = useCallback(async () => {
    dispatch({ type: 'MARK_ALL_NOTIFICATIONS_READ' })
    await notificationService.markAllNotificationsRead()
  }, [])

  const snoozeNotification = useCallback(async (id, minutes = 30) => {
    dispatch({
      type: 'SNOOZE_NOTIFICATION',
      payload: { id, untilLabel: `Snoozed ${minutes}m` },
    })
    await notificationService.snoozeNotification(id, minutes)
  }, [])

  const dismissNotification = useCallback(async (id) => {
    dispatch({ type: 'DISMISS_NOTIFICATION', payload: id })
    await notificationService.dismissNotification(id)
  }, [])

  const addFocusSession = useCallback((session) => {
    dispatch({ type: 'ADD_FOCUS_SESSION', payload: session })
  }, [])

  const updateDashboardPrefs = useCallback((updates) => {
    dispatch({ type: 'SET_DASHBOARD_PREFS', payload: updates })
  }, [])

  const resetDashboardPrefs = useCallback(() => {
    dispatch({ type: 'RESET_DASHBOARD_PREFS' })
  }, [])

  const setDateFilter = useCallback((dateStr) => {
    dispatch({ type: 'SET_DATE_FILTER', payload: dateStr })
  }, [])

  // Project & Team actions
  const addProject = useCallback(
    async (projectInput) => {
      const newProject = {
        id: `proj-${Date.now()}`,
        name: projectInput.name.trim(),
        description: projectInput.description?.trim() || '',
        type: projectInput.type || 'personal',
        deadline: projectInput.deadline || TODAY_ISO,
        color: projectInput.color || '#1677EF',
        icon: projectInput.icon || 'Folder',
        ownerId: state.user.id,
        members: [
          {
            userId: state.user.id,
            fullName: state.user.fullName,
            email: state.user.email,
            avatarId: state.user.avatarId,
            role: 'Owner',
          },
        ],
        activity: [
          {
            id: `act-${Date.now()}`,
            text: `${state.user.fullName} created ${projectInput.name.trim()}`,
            time: 'Just now',
          },
        ],
      }
      dispatch({ type: 'ADD_PROJECT', payload: newProject })
      await projectService.createProject(newProject)
      return newProject
    },
    [state.user]
  )

  const updateProject = useCallback(async (id, updates) => {
    dispatch({ type: 'UPDATE_PROJECT', payload: { id, updates } })
    await projectService.updateProject(id, updates)
  }, [])

  const deleteProject = useCallback(async (id) => {
    dispatch({ type: 'DELETE_PROJECT', payload: id })
    await projectService.deleteProject(id)
  }, [])

  const updateMemberRole = useCallback(async (projectId, userId, role) => {
    dispatch({ type: 'UPDATE_MEMBER_ROLE', payload: { projectId, userId, role } })
    await projectService.updateMemberRole(projectId, userId, role)
  }, [])

  const removeMember = useCallback(async (projectId, userId) => {
    dispatch({ type: 'REMOVE_MEMBER', payload: { projectId, userId } })
    await projectService.removeMember(projectId, userId)
  }, [])

  const sendInvitations = useCallback(
    async ({ projectId, projectName, emails, role, message }) => {
      const created = emails.map((email, idx) => ({
        id: `inv-${Date.now()}-${idx}`,
        token: `tok-${Date.now()}-${idx}`,
        projectId,
        projectName,
        inviterName: state.user.fullName,
        email,
        role,
        status: 'Pending',
        message: message || '',
        createdAt: TODAY_ISO,
        expiresAt: TODAY_ISO,
      }))
      dispatch({ type: 'ADD_INVITATIONS', payload: created })
      await invitationService.inviteMembers(projectId, created)
      return created
    },
    [state.user.fullName]
  )

  const resendInvitation = useCallback(async (invitationId) => {
    dispatch({
      type: 'UPDATE_INVITATION',
      payload: { id: invitationId, updates: { status: 'Pending' } },
    })
    await invitationService.resendInvitation(invitationId)
  }, [])

  const revokeInvitation = useCallback(async (invitationId) => {
    dispatch({
      type: 'UPDATE_INVITATION',
      payload: { id: invitationId, updates: { status: 'Revoked' } },
    })
    await invitationService.revokeInvitation(invitationId)
  }, [])

  const acceptInvitationByToken = useCallback(
    async (token) => {
      const inv = state.invitations.find((i) => i.token === token)
      if (!inv) return { ok: false, reason: 'invalid' }
      dispatch({
        type: 'ACCEPT_INVITATION',
        payload: {
          invitationId: inv.id,
          member: {
            userId: state.user.id,
            fullName: state.user.fullName,
            email: state.user.email,
            avatarId: state.user.avatarId,
            role: inv.role,
          },
        },
      })
      await invitationService.acceptInvitation(token)
      return { ok: true, projectId: inv.projectId }
    },
    [state.invitations, state.user]
  )

  const declineInvitationByToken = useCallback(
    async (token) => {
      const inv = state.invitations.find((i) => i.token === token)
      if (!inv) return { ok: false }
      dispatch({
        type: 'UPDATE_INVITATION',
        payload: { id: inv.id, updates: { status: 'Declined' } },
      })
      await invitationService.declineInvitation(token)
      return { ok: true }
    },
    [state.invitations]
  )

  const addTaskComment = useCallback(
    (taskId, text) => {
      const comment = {
        id: `c-${Date.now()}`,
        authorName: state.user.fullName,
        avatarId: state.user.avatarId,
        text: text.trim(),
        createdAt: 'Just now',
      }
      dispatch({ type: 'ADD_TASK_COMMENT', payload: { taskId, comment } })
    },
    [state.user]
  )

  // Derived statistics from centralized state
  // Personal dashboard stats include only personal tasks + team tasks assigned to current user
  const stats = useMemo(() => {
    const activeTasks = state.tasks.filter((t) => !t.archived)
    const personalVisibleTasks = activeTasks.filter(
      (t) => !t.projectId || t.assigneeId === state.user.id
    )
    const completed = personalVisibleTasks.filter((t) => t.completed)
    const pending = personalVisibleTasks.filter((t) => !t.completed)
    const overdue = pending.filter((t) => t.dueDate && t.dueDate < TODAY_ISO)
    const upcoming = pending.filter((t) => t.dueDate && t.dueDate > TODAY_ISO)
    const todayTasks = personalVisibleTasks.filter(
      (t) => t.dueDate === TODAY_ISO
    )
    const completedToday = personalVisibleTasks.filter(
      (t) => t.completed && t.completedAt === TODAY_ISO
    )
    const completionRate =
      personalVisibleTasks.length > 0
        ? Math.round((completed.length / personalVisibleTasks.length) * 100)
        : 0
    const unreadNotifications = state.notifications.filter((n) => !n.read)

    return {
      activeTasks: personalVisibleTasks,
      allActiveTasks: activeTasks,
      completedCount: completed.length,
      pendingCount: pending.length,
      overdueCount: overdue.length,
      upcomingCount: upcoming.length,
      completionRate,
      todayTasks,
      completedTodayCount: completedToday.length,
      unreadNotificationsCount: unreadNotifications.length,
    }
  }, [state.tasks, state.notifications, state.user.id])

  return (
    <PlanItContext.Provider
      value={{
        ...state,
        stats,
        refreshTasks,
        updateUser,
        addTask,
        updateTask,
        toggleTask,
        toggleSubtask,
        duplicateTask,
        deleteTask,
        restoreTask,
        addWorkspace,
        updateWorkspace,
        deleteWorkspace,
        addGoal,
        updateGoal,
        deleteGoal,
        addReminder,
        markNotificationRead,
        markAllNotificationsRead,
        snoozeNotification,
        dismissNotification,
        addFocusSession,
        updateDashboardPrefs,
        resetDashboardPrefs,
        setDateFilter,
        addProject,
        updateProject,
        deleteProject,
        updateMemberRole,
        removeMember,
        sendInvitations,
        resendInvitation,
        revokeInvitation,
        acceptInvitationByToken,
        declineInvitationByToken,
        addTaskComment,
      }}
    >
      {children}
    </PlanItContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlanIt() {
  const ctx = useContext(PlanItContext)
  if (!ctx) throw new Error('usePlanIt must be used within PlanItProvider')
  return ctx
}
