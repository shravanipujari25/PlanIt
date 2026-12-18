import { useState, useMemo } from 'react'
import {
  Inbox,
  Bell,
  CheckCheck,
  Clock,
  Trash2,
  AlertCircle,
  Sparkles,
} from 'lucide-react'
import DashboardLayout from '../layouts/DashboardLayout'
import { usePlanIt } from '../context/PlanItContext'
import { useToast } from '../context/ToastContext'
import EmptyState from '../components/ui/EmptyState'

export default function InboxPage() {
  const {
    notifications,
    tasks,
    markNotificationRead,
    markAllNotificationsRead,
    snoozeNotification,
    dismissNotification,
  } = usePlanIt()
  const { showToast } = useToast()

  const [filter, setFilter] = useState('all')

  const filtered = useMemo(() => {
    if (filter === 'unread') return notifications.filter((n) => !n.read)
    if (filter === 'reminder') return notifications.filter((n) => n.type === 'reminder')
    if (filter === 'overdue') return notifications.filter((n) => n.type === 'overdue')
    if (filter === 'summary') return notifications.filter((n) => n.type === 'summary')
    return notifications
  }, [notifications, filter])

  const handleRequestBrowserPermission = async () => {
    if (typeof Notification === 'undefined') {
      showToast({
        title: 'Browser notifications are not supported here.',
        type: 'error',
      })
      return
    }
    const perm = await Notification.requestPermission()
    showToast({
      title:
        perm === 'granted'
          ? 'Browser notifications enabled'
          : `Notification permission: ${perm}`,
      type: perm === 'granted' ? 'success' : 'info',
    })
  }

  return (
    <DashboardLayout>
      {({ openTaskDetails }) => (
        <div className="space-y-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#171717] dark:text-slate-100">
                Inbox &amp; Notifications
              </h1>
              <p className="text-sm text-[#737373] dark:text-slate-400">
                Stay on top of deadline reminders, overdue alerts, and daily summaries.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRequestBrowserPermission}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#171717] hover:bg-[#FAFAFA] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 cursor-pointer"
              >
                <Bell className="h-3.5 w-3.5 text-[#1677EF]" />
                Enable Browser Alerts
              </button>

              {notifications.some((n) => !n.read) && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1677EF] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1266D4] cursor-pointer"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark All Read
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#E5E7EB] bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
            {[
              { id: 'all', label: 'All' },
              { id: 'unread', label: 'Unread' },
              { id: 'reminder', label: 'Reminders' },
              { id: 'overdue', label: 'Overdue Alerts' },
              { id: 'summary', label: 'Daily Summaries' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  filter === t.id
                    ? 'bg-[#1677EF]/10 text-[#1677EF]'
                    : 'text-[#525252] hover:bg-[#FAFAFA] dark:text-slate-400'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No notifications here"
              description="You're all caught up on your tasks and reminders."
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((n) => {
                const relatedTask = tasks.find((t) => t.id === n.taskId)
                return (
                  <div
                    key={n.id}
                    className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${
                      n.read
                        ? 'border-[#E5E7EB] bg-white dark:border-slate-800 dark:bg-slate-900'
                        : 'border-[#1677EF]/30 bg-[#1677EF]/5 dark:border-[#1677EF]/40 dark:bg-[#1677EF]/10'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">
                        {n.type === 'overdue' ? (
                          <AlertCircle className="h-4.5 w-4.5 text-rose-500" />
                        ) : n.type === 'summary' ? (
                          <Sparkles className="h-4.5 w-4.5 text-[#20C4E8]" />
                        ) : (
                          <Clock className="h-4.5 w-4.5 text-[#1677EF]" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-sm font-bold text-[#171717] dark:text-slate-100">
                            {n.title}
                          </h2>
                          <span className="text-[11px] text-[#A3A3A3]">
                            {n.snoozedUntil || n.timeLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#525252] dark:text-slate-300">
                          {n.message}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {relatedTask && (
                        <button
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id)
                            openTaskDetails(relatedTask)
                          }}
                          className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#1677EF] hover:bg-[#FAFAFA] dark:border-slate-700 dark:bg-slate-800 cursor-pointer"
                        >
                          Open Task
                        </button>
                      )}
                      {!n.read && (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className="rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#525252] hover:bg-white dark:text-slate-300 cursor-pointer"
                        >
                          Mark read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          snoozeNotification(n.id, 30)
                          showToast({ title: 'Snoozed 30m', type: 'info' })
                        }}
                        className="rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#525252] hover:bg-white dark:text-slate-300 cursor-pointer"
                      >
                        Snooze
                      </button>
                      <button
                        type="button"
                        onClick={() => dismissNotification(n.id)}
                        aria-label="Dismiss"
                        className="rounded-xl p-1.5 text-[#A3A3A3] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  )
}
