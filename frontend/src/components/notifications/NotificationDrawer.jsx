import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  X,
  Bell,
  CheckCheck,
  Clock,
  Trash2,
  AlertCircle,
  Sparkles,
} from 'lucide-react'
import { usePlanIt } from '../../context/PlanItContext'
import EmptyState from '../ui/EmptyState'

export default function NotificationDrawer({
  isOpen,
  onClose,
  onOpenTask,
}) {
  const {
    notifications,
    tasks,
    markNotificationRead,
    markAllNotificationsRead,
    snoozeNotification,
    dismissNotification,
  } = usePlanIt()

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Notifications"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0F172A]/30 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-[#E5E7EB] bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Bell className="h-4.5 w-4.5 text-[#1677EF]" />
                <h2 className="text-base font-bold text-[#171717] dark:text-slate-100">
                  Notifications
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {notifications.some((n) => !n.read) && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#1677EF] hover:bg-[#1677EF]/10 cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close notifications"
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-[#737373] hover:bg-[#F3F4F6] dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {notifications.length === 0 ? (
                <EmptyState
                  icon={Bell}
                  title="All caught up!"
                  description="No new reminders or alerts right now."
                />
              ) : (
                notifications.map((n) => {
                  const relatedTask = tasks.find((t) => t.id === n.taskId)
                  return (
                    <div
                      key={n.id}
                      className={`rounded-2xl border p-3.5 transition ${
                        n.read
                          ? 'border-[#E5E7EB] bg-[#FAFAFA]/70 dark:border-slate-800 dark:bg-slate-800/40'
                          : 'border-[#1677EF]/25 bg-[#1677EF]/5 dark:border-[#1677EF]/30 dark:bg-[#1677EF]/10'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {n.type === 'overdue' ? (
                            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                          ) : n.type === 'summary' ? (
                            <Sparkles className="h-4 w-4 shrink-0 text-[#20C4E8]" />
                          ) : (
                            <Clock className="h-4 w-4 shrink-0 text-[#1677EF]" />
                          )}
                          <span className="text-xs font-bold text-[#171717] dark:text-slate-100">
                            {n.title}
                          </span>
                        </div>
                        <span className="text-[10px] font-medium text-[#A3A3A3]">
                          {n.snoozedUntil || n.timeLabel}
                        </span>
                      </div>

                      <p className="mt-1.5 text-xs leading-relaxed text-[#525252] dark:text-slate-300">
                        {n.message}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {relatedTask && (
                          <button
                            type="button"
                            onClick={() => {
                              markNotificationRead(n.id)
                              onClose()
                              onOpenTask(relatedTask)
                            }}
                            className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1677EF] shadow-2xs border border-[#E5E7EB] hover:bg-[#F9FAFB] dark:border-slate-700 dark:bg-slate-800 cursor-pointer"
                          >
                            Open task
                          </button>
                        )}
                        {!n.read && (
                          <button
                            type="button"
                            onClick={() => markNotificationRead(n.id)}
                            className="rounded-lg px-2 py-1 text-[11px] font-medium text-[#525252] hover:bg-white dark:text-slate-400 cursor-pointer"
                          >
                            Mark read
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => snoozeNotification(n.id, 30)}
                          className="rounded-lg px-2 py-1 text-[11px] font-medium text-[#525252] hover:bg-white dark:text-slate-400 cursor-pointer"
                        >
                          Snooze 30m
                        </button>
                        <button
                          type="button"
                          onClick={() => dismissNotification(n.id)}
                          aria-label="Dismiss notification"
                          className="ml-auto rounded-lg p-1 text-[#A3A3A3] hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <div className="border-t border-[#E5E7EB] p-4 dark:border-slate-800">
              <Link
                to="/inbox"
                onClick={onClose}
                className="flex w-full items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] py-2.5 text-xs font-semibold text-[#171717] transition hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                Open Full Inbox
              </Link>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
