import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import {
  Bell,
  CheckCheck,
  Clock,
  CalendarDays,
  Coffee,
  Sprout,
  Users,
  ShieldCheck,
  Trash2,
  Settings,
  MoreVertical,
  RefreshCw,
  X,
} from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import { useNotifications } from '../context/NotificationContext'
import { useToast } from '../context/ToastContext'

const CATEGORY_TABS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'focus', label: 'Focus' },
  { id: 'garden', label: 'Achievements' },
  { id: 'teams', label: 'Teams' },
]

const PREF_LABELS = [
  { key: 'taskReminders', label: 'Task deadline reminders (24h & 1h)' },
  { key: 'overdueReminders', label: 'Overdue task alerts' },
  { key: 'calendarReminders', label: 'Upcoming calendar event alerts' },
  { key: 'focusNotifications', label: 'Focus session completions' },
  { key: 'coffeeNotifications', label: 'Coffee reward unlocks' },
  { key: 'achievementNotifications', label: 'Productivity Garden & achievements' },
  { key: 'teamInvitations', label: 'Team project invitations' },
  { key: 'teamTaskUpdates', label: 'Team task assignments & completions' },
  { key: 'teamActivityNotifications', label: 'Team membership updates' },
]

function getCategoryMeta(category) {
  switch (category) {
    case 'tasks':
      return { icon: Clock, bg: 'bg-[#FDE047]', color: 'text-[#171717]' }
    case 'calendar':
      return { icon: CalendarDays, bg: 'bg-sky-100', color: 'text-sky-700' }
    case 'focus':
      return { icon: Coffee, bg: 'bg-amber-100', color: 'text-amber-800' }
    case 'garden':
      return { icon: Sprout, bg: 'bg-emerald-100', color: 'text-emerald-700' }
    case 'teams':
      return { icon: Users, bg: 'bg-blue-100', color: 'text-[#2563EB]' }
    case 'security':
      return { icon: ShieldCheck, bg: 'bg-rose-100', color: 'text-rose-700' }
    default:
      return { icon: Bell, bg: 'bg-neutral-100', color: 'text-[#171717]' }
  }
}

function formatRelativeTime(iso) {
  if (!iso) return ''
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000))
  if (diffSec < 60) return 'Just now'
  const mins = Math.floor(diffSec / 60)
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString()
}

function getDateGroup(iso) {
  if (!iso) return 'Earlier'
  const d = new Date(iso)
  const now = new Date()
  const todayStr = now.toDateString()
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (d.toDateString() === todayStr) return 'Today'
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return 'Earlier'
}

export default function Notifications() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const {
    notifications,
    unreadCount,
    preferences,
    loading,
    error,
    refresh,
    markAsRead,
    markAsUnread,
    markAllAsRead,
    deleteNotification,
    clearNotifications,
    savePreferences,
  } = useNotifications()

  const [filter, setFilter] = useState('all')
  const [openMenuId, setOpenMenuId] = useState(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [confirmClearAll, setConfirmClearAll] = useState(false)

  const filtered = useMemo(() => {
    if (filter === 'all') return notifications
    if (filter === 'unread') return notifications.filter((n) => !n.isRead)
    return notifications.filter((n) => n.category === filter)
  }, [notifications, filter])

  const grouped = useMemo(() => {
    const groups = { Today: [], Yesterday: [], Earlier: [] }
    for (const item of filtered) {
      groups[getDateGroup(item.createdAt)].push(item)
    }
    return groups
  }, [filtered])

  const handleOpenNotification = async (item) => {
    if (!item.isRead) {
      await markAsRead(item.id)
    }
    if (item.actionPath && item.actionPath.startsWith('/')) {
      navigate(item.actionPath)
    }
  }

  const handleTogglePref = async (key) => {
    if (!preferences) return
    const nextVal = !preferences[key]
    const res = await savePreferences({ [key]: nextVal })
    if (!res.ok) {
      showToast({ title: 'Could not save preference', type: 'error' })
    }
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#2563EB]">
              NOTIFICATION CENTER {unreadCount > 0 ? `· ${unreadCount} UNREAD` : ''}
            </p>
            <h1 className="mt-1 text-3xl font-black tracking-tight text-[#171717] sm:text-4xl">
              Your little updates
            </h1>
            <p className="mt-1 text-sm font-semibold text-neutral-500">
              Stay in the loop with everything happening in your PlanIt world.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#FDE047] px-4 py-2 text-xs font-extrabold text-[#171717] shadow-[0_3px_0_#171717] cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all as read
              </button>
            )}
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-white px-4 py-2 text-xs font-extrabold text-[#171717] hover:bg-neutral-50 cursor-pointer"
            >
              <Settings className="h-3.5 w-3.5" />
              Preferences
            </button>
            {notifications.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-white px-4 py-2 text-xs font-extrabold text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          {CATEGORY_TABS.map((tab) => {
            const active = filter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-full border-2 border-[#171717] px-4 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-[0_3px_0_#171717]'
                    : 'bg-white text-[#171717] hover:bg-neutral-50'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {error && (
          <div className="flex items-center justify-between rounded-2xl border-2 border-[#171717] bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => refresh()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#171717] bg-white px-3 py-1 text-xs font-extrabold text-[#171717] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-[24px] bg-neutral-200/70"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-[32px] border-2 border-dashed border-[#171717] bg-white p-12 text-center">
            <Bell className="mx-auto h-10 w-10 text-[#2563EB]" />
            <h2 className="mt-3 text-xl font-black text-[#171717]">
              {filter === 'unread'
                ? 'No unread notifications. Enjoy the little things!'
                : "You're all caught up!"}
            </h2>
            <p className="mt-1 text-sm font-medium text-neutral-500">
              New reminders, milestones and updates will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {['Today', 'Yesterday', 'Earlier'].map((groupName) => {
              const items = grouped[groupName]
              if (!items || items.length === 0) return null
              return (
                <section key={groupName} className="space-y-3">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">
                    {groupName}
                  </h2>
                  <div className="space-y-2.5">
                    {items.map((item) => {
                      const meta = getCategoryMeta(item.category)
                      const Icon = meta.icon
                      return (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`relative flex items-start justify-between gap-4 rounded-[22px] border-2 border-[#171717] p-4 transition ${
                            item.isRead
                              ? 'bg-white'
                              : 'bg-[#FFFEF5] shadow-[0_4px_0_#171717]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleOpenNotification(item)}
                            className="flex flex-1 items-start gap-3.5 text-left cursor-pointer"
                          >
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#171717] ${meta.bg} ${meta.color}`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start gap-2">
                                {!item.isRead && (
                                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#2563EB]" />
                                )}
                                <p className="break-words text-sm font-extrabold text-[#171717]">
                                  {item.title}
                                </p>
                              </div>
                              <p className="mt-0.5 break-words text-xs font-medium text-neutral-600">
                                {item.message}
                              </p>
                              <p className="mt-1.5 text-[11px] font-bold text-neutral-400">
                                {formatRelativeTime(item.createdAt)}
                              </p>
                            </div>
                          </button>

                          <div className="relative shrink-0">
                            <button
                              type="button"
                              aria-label="Notification actions"
                              onClick={() =>
                                setOpenMenuId(openMenuId === item.id ? null : item.id)
                              }
                              className="flex h-10 w-10 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 cursor-pointer"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>
                            {openMenuId === item.id && (
                              <div className="absolute right-0 top-8 z-20 w-44 rounded-2xl border-2 border-[#171717] bg-white p-1.5 shadow-[0_4px_0_#171717]">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null)
                                    if (item.isRead) markAsUnread(item.id)
                                    else markAsRead(item.id)
                                  }}
                                  className="w-full rounded-xl px-3 py-2 text-left text-xs font-bold hover:bg-neutral-100 cursor-pointer"
                                >
                                  {item.isRead ? 'Mark as unread' : 'Mark as read'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null)
                                    deleteNotification(item.id)
                                  }}
                                  className="w-full rounded-xl px-3 py-2 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                                >
                                  Delete notification
                                </button>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>
                </section>
              )
            })}
          </div>
        )}
      </div>

      {/* Preferences Modal */}
      <AnimatePresence>
        {settingsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-[28px] border-2 border-[#171717] bg-[#FFFEF5] p-5 sm:p-6 shadow-[0_8px_0_#171717] space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-[#171717]">
                  Notification Preferences
                </h2>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  className="rounded-full border-2 border-[#171717] bg-white p-1.5 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs font-medium text-neutral-500">
                Account security alerts always remain enabled.
              </p>
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {PREF_LABELS.map((p) => {
                  const enabled = Boolean(preferences?.[p.key])
                  return (
                    <label
                      key={p.key}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white px-4 py-2.5 cursor-pointer"
                    >
                      <span className="text-xs font-bold text-[#171717]">
                        {p.label}
                      </span>
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={() => handleTogglePref(p.key)}
                        className="h-4 w-4 accent-[#2563EB]"
                      />
                    </label>
                  )
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Clear Confirmation Modal */}
      <AnimatePresence>
        {confirmClearAll && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-sm rounded-[28px] border-2 border-[#171717] bg-white p-6 shadow-[0_8px_0_#171717] space-y-4"
            >
              <h3 className="text-lg font-black text-[#171717]">
                Clear notifications?
              </h3>
              <p className="text-xs font-medium text-neutral-600">
                Choose whether to remove only read notifications or clear your entire notification history.
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await clearNotifications('read')
                    setConfirmClearAll(false)
                  }}
                  className="rounded-full border-2 border-[#171717] bg-[#FDE047] px-4 py-2 text-xs font-extrabold cursor-pointer"
                >
                  Clear Read Only
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await clearNotifications('all')
                    setConfirmClearAll(false)
                  }}
                  className="rounded-full border-2 border-rose-600 bg-rose-50 px-4 py-2 text-xs font-extrabold text-rose-700 cursor-pointer"
                >
                  Clear All Notifications
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="rounded-full border border-neutral-300 px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AppLayout>
  )
}
