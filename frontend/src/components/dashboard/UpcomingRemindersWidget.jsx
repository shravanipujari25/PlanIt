import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarClock,
  Bell,
  Plus,
  Clock,
  X,
  ArrowRight,
} from 'lucide-react'
import { usePlanIt } from '../../context/PlanItContext'
import { useToast } from '../../context/ToastContext'
import { TODAY_ISO } from '../../data/demoData'
import EmptyState from '../ui/EmptyState'
import Modal from '../ui/Modal'
import Button from '../ui/Button'

export default function UpcomingRemindersWidget({ onOpenDetails }) {
  const {
    tasks,
    workspaces,
    notifications,
    addReminder,
    snoozeNotification,
    dismissNotification,
  } = usePlanIt()
  const { showToast } = useToast()

  const [tab, setTab] = useState('upcoming') // 'upcoming' | 'reminders'
  const [reminderModalOpen, setReminderModalOpen] = useState(false)
  const [reminderTitle, setReminderTitle] = useState('')
  const [reminderTime, setReminderTime] = useState('17:00')

  const upcomingTasks = useMemo(() => {
    return tasks
      .filter((t) => !t.archived && !t.completed && t.dueDate >= TODAY_ISO)
      .sort((a, b) => (a.dueDate > b.dueDate ? 1 : -1))
      .slice(0, 4)
  }, [tasks])

  const reminderItems = useMemo(() => {
    return notifications
      .filter((n) => n.type === 'reminder' || n.type === 'overdue')
      .slice(0, 4)
  }, [notifications])

  const handleCreateReminder = (e) => {
    e.preventDefault()
    if (!reminderTitle.trim()) return
    addReminder({
      title: 'Personal Reminder',
      message: reminderTitle.trim(),
      timeLabel: reminderTime,
    })
    setReminderTitle('')
    setReminderModalOpen(false)
    setTab('reminders')
    showToast({ title: 'Reminder created', type: 'success' })
  }

  return (
    <>
      <div className="flex h-full flex-col rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {/* Header + Tabs */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex rounded-xl bg-[#FAFAFA] p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setTab('upcoming')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                tab === 'upcoming'
                  ? 'bg-white text-[#171717] shadow-2xs dark:bg-slate-700 dark:text-white'
                  : 'text-[#737373] hover:text-[#171717] dark:text-slate-400'
              }`}
            >
              Upcoming
            </button>
            <button
              type="button"
              onClick={() => setTab('reminders')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                tab === 'reminders'
                  ? 'bg-white text-[#171717] shadow-2xs dark:bg-slate-700 dark:text-white'
                  : 'text-[#737373] hover:text-[#171717] dark:text-slate-400'
              }`}
            >
              Reminders
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setReminderModalOpen(true)}
              aria-label="Create reminder"
              title="Create reminder"
              className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#1677EF]/10 text-[#1677EF] hover:bg-[#1677EF]/20 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <Link
              to={tab === 'upcoming' ? '/tasks?filter=upcoming' : '/inbox'}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1677EF] hover:underline"
            >
              View All
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-2.5">
          {tab === 'upcoming' ? (
            upcomingTasks.length === 0 ? (
              <EmptyState
                icon={CalendarClock}
                title="No upcoming deadlines"
                description="All your scheduled tasks are complete."
              />
            ) : (
              upcomingTasks.map((task) => {
                const ws = workspaces.find((w) => w.id === task.workspaceId)
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onOpenDetails(task)}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB]/80 bg-[#FAFAFA]/80 px-3.5 py-2.5 text-left transition hover:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: ws?.color || '#1677EF' }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#171717] dark:text-slate-100">
                          {task.title}
                        </p>
                        <p className="text-[11px] text-[#737373] dark:text-slate-400">
                          {task.dueDate}
                          {task.dueTime ? ` • ${task.dueTime}` : ''}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-semibold ${
                        task.priority === 'High'
                          ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300'
                          : task.priority === 'Medium'
                          ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                          : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </button>
                )
              })
            )
          ) : reminderItems.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No reminders"
              description="Click + above to create a personal reminder."
            />
          ) : (
            reminderItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-[#E5E7EB]/80 bg-[#FAFAFA]/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-[#171717] dark:text-slate-100">
                    {item.message}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#737373] dark:text-slate-400">
                    {item.snoozedUntil || item.timeLabel}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      snoozeNotification(item.id, 30)
                      showToast({ title: 'Snoozed for 30 minutes', type: 'info' })
                    }}
                    title="Snooze 30m"
                    aria-label="Snooze reminder"
                    className="rounded-lg p-1.5 text-[#737373] hover:bg-white hover:text-[#1677EF] dark:hover:bg-slate-700 cursor-pointer"
                  >
                    <Clock className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => dismissNotification(item.id)}
                    title="Dismiss"
                    aria-label="Dismiss reminder"
                    className="rounded-lg p-1.5 text-[#737373] hover:bg-white hover:text-rose-500 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <Modal
        isOpen={reminderModalOpen}
        onClose={() => setReminderModalOpen(false)}
        title="Create Reminder"
        description="Set a quick personal nudge."
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleCreateReminder} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200">
              Reminder Note
            </label>
            <input
              type="text"
              required
              value={reminderTitle}
              onChange={(e) => setReminderTitle(e.target.value)}
              placeholder="e.g., Drink water & stretch"
              className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2.5 text-sm text-[#171717] outline-none focus:border-[#1677EF] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200">
              Time
            </label>
            <input
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2.5 text-sm text-[#171717] outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setReminderModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Add Reminder
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
