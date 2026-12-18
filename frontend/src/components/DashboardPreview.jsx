import { useState, useEffect } from 'react'
import { motion } from 'motion/react'
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Target,
  BarChart3,
  Settings,
  Bell,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Circle,
  Sparkles,
} from 'lucide-react'
import Logo from './Logo'

const SIDEBAR_ITEMS = [
  { id: 'today', label: 'Today', icon: LayoutDashboard },
  { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Preferences', icon: Settings },
]

const INITIAL_TODAY_TASKS = [
  {
    id: 1,
    title: 'Complete morning planning & priorities',
    tag: 'Routine',
    priority: 'High',
    time: '09:00 AM',
    done: true,
  },
  {
    id: 2,
    title: 'Draft Q2 personal learning roadmap',
    tag: 'Growth',
    priority: 'High',
    time: '11:30 AM',
    done: false,
  },
  {
    id: 3,
    title: 'Read 25 pages of Design Systems book',
    tag: 'Reading',
    priority: 'Medium',
    time: '02:00 PM',
    done: false,
  },
  {
    id: 4,
    title: 'Evening 5km run & hydration log',
    tag: 'Health',
    priority: 'Low',
    time: '06:00 PM',
    done: true,
  },
]

const UPCOMING_TASKS = [
  { title: 'Dentist appointment', when: 'Tomorrow, 10:00 AM', badge: 'Personal' },
  { title: 'Monthly budget review', when: 'Thu, 7:00 PM', badge: 'Finance' },
  { title: 'Weekend hike prep', when: 'Sat, 8:30 AM', badge: 'Wellness' },
]

const REMINDERS = [
  { title: 'Take a 10-min screen break', time: 'In 15 mins' },
  { title: 'Water plants & tidy desk', time: '5:30 PM' },
]

const WEEKLY_BARS = [
  { day: 'Mon', val: 65 },
  { day: 'Tue', val: 82 },
  { day: 'Wed', val: 74 },
  { day: 'Thu', val: 92 },
  { day: 'Fri', val: 78 },
  { day: 'Sat', val: 55 },
  { day: 'Sun', val: 48 },
]

export default function DashboardPreview() {
  const [activeNav, setActiveNav] = useState('today')
  const [tasks, setTasks] = useState(INITIAL_TODAY_TASKS)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [timerRunning, setTimerRunning] = useState(false)

  useEffect(() => {
    if (!timerRunning) return
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(interval)
  }, [timerRunning])

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    )
  }

  const completedCount = tasks.filter((t) => t.done).length
  const completionPct = Math.round((completedCount / tasks.length) * 100)

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const secs = String(secondsLeft % 60).padStart(2, '0')

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-2xl text-center"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1 text-xs font-semibold text-[#1677EF] shadow-2xs">
          <Sparkles className="h-3.5 w-3.5" />
          Interactive Product Preview
        </span>
        <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
          Your entire day, beautifully organized
        </h2>
        <p className="mt-3 text-base text-[#525252] sm:text-lg">
          Explore how PlanIt brings your tasks, focus timer, and daily progress
          into one calm workspace.
        </p>
      </motion.div>

      {/* Dashboard Window */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="mt-12 overflow-hidden rounded-[28px] border border-[#E5E7EB] bg-white shadow-[0_28px_70px_-20px_rgba(15,23,42,0.12)]"
      >
        {/* Browser/App Top Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#FAFAFA] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-rose-400/80" />
            <span className="h-3 w-3 rounded-full bg-amber-400/80" />
            <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
            <span className="ml-3 text-xs font-medium text-[#737373]">
              PlanIt Workspace &mdash; Sample Preview
            </span>
          </div>
          <span className="rounded-full bg-[#1677EF]/10 px-3 py-1 text-[11px] font-semibold text-[#1677EF]">
            Interactive Demo Data
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Sidebar Navigation */}
          <aside className="border-b border-[#E5E7EB] bg-[#FAFAFA]/70 p-4 lg:col-span-3 lg:border-r lg:border-b-0 xl:col-span-2">
            <div className="mb-5 hidden px-2 lg:block">
              <Logo size="sm" textClassName="text-base font-bold" />
            </div>
            <nav aria-label="Dashboard preview navigation" className="flex flex-wrap gap-1.5 lg:flex-col">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon
                const isActive = activeNav === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNav(item.id)}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#1677EF] text-white shadow-xs'
                        : 'text-[#525252] hover:bg-white hover:text-[#171717]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </nav>

            {/* Personal Reminders inside sidebar on lg */}
            <div className="mt-6 hidden rounded-2xl border border-[#E5E7EB] bg-white p-3.5 lg:block">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-[#171717]">
                <Bell className="h-3.5 w-3.5 text-[#1677EF]" />
                Reminders
              </div>
              <div className="space-y-2">
                {REMINDERS.map((r) => (
                  <div
                    key={r.title}
                    className="rounded-xl bg-[#FAFAFA] p-2 text-[11px]"
                  >
                    <p className="font-medium text-[#171717]">{r.title}</p>
                    <p className="mt-0.5 text-[#A3A3A3]">{r.time}</p>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Dashboard Content */}
          <div className="p-5 sm:p-6 lg:col-span-9 xl:col-span-10">
            {/* Top Stats Row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA]/60 p-4">
                <p className="text-xs font-medium text-[#737373]">
                  Today&apos;s Completion
                </p>
                <div className="mt-1.5 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-[#171717]">
                    {completionPct}%
                  </span>
                  <span className="text-xs font-semibold text-[#1677EF]">
                    {completedCount} of {tasks.length} tasks
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#1677EF] to-[#20C4E8] transition-all duration-300"
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA]/60 p-4">
                <p className="text-xs font-medium text-[#737373]">Focus Streak</p>
                <div className="mt-1.5 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-[#171717]">
                    6 Days
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600">
                    +18% vs last week
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#A3A3A3]">
                  3h 40m focused today
                </p>
              </div>

              {/* Interactive Pomodoro Timer */}
              <div className="rounded-2xl border border-[#1677EF]/20 bg-gradient-to-br from-[#1677EF]/5 to-[#20C4E8]/10 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#1677EF]">
                    Pomodoro Focus
                  </p>
                  <span className="text-[11px] font-medium text-[#525252]">
                    Deep Work
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="font-mono text-2xl font-bold tracking-tight text-[#171717]">
                    {mins}:{secs}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTimerRunning((r) => !r)}
                      aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1677EF] text-white shadow-xs transition hover:bg-[#1266D4] cursor-pointer"
                    >
                      {timerRunning ? (
                        <Pause className="h-3.5 w-3.5" />
                      ) : (
                        <Play className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false)
                        setSecondsLeft(25 * 60)
                      }}
                      aria-label="Reset timer"
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#525252] transition hover:bg-[#F3F4F6] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Tasks + Charts Grid */}
            <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
              {/* Today's Tasks (Interactive) */}
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 xl:col-span-7">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#171717]">
                    Today&apos;s Tasks
                  </h3>
                  <span className="text-xs text-[#A3A3A3]">
                    Click a task to toggle
                  </span>
                </div>
                <div className="space-y-2.5">
                  {tasks.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#E5E7EB]/80 bg-[#FAFAFA]/70 px-3.5 py-2.5 text-left transition hover:border-[#1677EF]/40 hover:bg-white cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {task.done ? (
                          <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#1677EF]" />
                        ) : (
                          <Circle className="h-4.5 w-4.5 shrink-0 text-[#A3A3A3]" />
                        )}
                        <div className="min-w-0">
                          <p
                            className={`truncate text-xs font-semibold sm:text-sm ${
                              task.done
                                ? 'text-[#A3A3A3] line-through'
                                : 'text-[#171717]'
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="text-[11px] text-[#A3A3A3]">
                            {task.tag} &bull; {task.time}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-semibold ${
                          task.priority === 'High'
                            ? 'bg-rose-50 text-rose-600'
                            : task.priority === 'Medium'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {task.priority}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Column: Weekly Chart + Upcoming */}
              <div className="flex flex-col gap-5 xl:col-span-5">
                {/* Weekly Productivity Chart */}
                <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#171717]">
                      Weekly Productivity
                    </h3>
                    <span className="text-xs font-medium text-[#1677EF]">
                      Avg 70%
                    </span>
                  </div>
                  <div className="flex h-28 items-end justify-between gap-2 rounded-xl bg-[#FAFAFA] px-3 pt-4 pb-2">
                    {WEEKLY_BARS.map((bar) => (
                      <div
                        key={bar.day}
                        className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                      >
                        <div
                          className="w-full max-w-[22px] rounded-t-md bg-gradient-to-t from-[#1677EF] to-[#20C4E8]"
                          style={{ height: `${bar.val}%` }}
                        />
                        <span className="text-[10px] font-medium text-[#737373]">
                          {bar.day}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Upcoming Tasks */}
                <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4">
                  <h3 className="mb-3 text-sm font-bold text-[#171717]">
                    Upcoming Tasks
                  </h3>
                  <div className="space-y-2">
                    {UPCOMING_TASKS.map((item) => (
                      <div
                        key={item.title}
                        className="flex items-center justify-between rounded-xl bg-[#FAFAFA] px-3 py-2"
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#171717]">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-[#A3A3A3]">
                            {item.when}
                          </p>
                        </div>
                        <span className="rounded-md border border-[#E5E7EB] bg-white px-2 py-0.5 text-[10px] font-medium text-[#525252]">
                          {item.badge}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
