import { Link } from 'react-router-dom'
import { format, startOfWeek, addDays } from 'date-fns'
import { Flame, CalendarDays, FolderKanban, TrendingUp } from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
} from 'recharts'
import { usePlanIt } from '../../context/PlanItContext'
import { TODAY_ISO } from '../../data/demoData'

export function MiniCalendarWidget() {
  const { tasks } = usePlanIt()
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  return (
    <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-[#1677EF]" />
          <h3 className="text-sm font-bold text-[#171717] dark:text-slate-100">
            Mini Calendar
          </h3>
        </div>
        <Link to="/calendar" className="text-xs font-semibold text-[#1677EF] hover:underline">
          Open Calendar
        </Link>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day) => {
          const iso = format(day, 'yyyy-MM-dd')
          const isToday = iso === TODAY_ISO
          const count = tasks.filter((t) => !t.archived && t.dueDate === iso).length
          return (
            <div
              key={iso}
              className={`flex flex-col items-center rounded-2xl py-2 text-xs ${
                isToday
                  ? 'bg-[#1677EF] text-white'
                  : 'bg-[#FAFAFA] text-[#171717] dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <span className="text-[10px] opacity-75">{format(day, 'EEE')}</span>
              <span className="mt-0.5 font-bold">{format(day, 'd')}</span>
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-current opacity-60">
                {count > 0 ? '' : null}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function WeeklyProductivityWidget() {
  const { tasks } = usePlanIt()
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const data = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(weekStart, i)
    const iso = format(d, 'yyyy-MM-dd')
    const completed = tasks.filter(
      (t) => t.completed && t.completedAt === iso
    ).length
    return { day: format(d, 'EEE'), completed }
  })

  return (
    <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center gap-2">
        <TrendingUp className="h-4 w-4 text-[#1677EF]" />
        <h3 className="text-sm font-bold text-[#171717] dark:text-slate-100">
          Weekly Productivity
        </h3>
      </div>
      <div className="h-36 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip />
            <Bar dataKey="completed" fill="#1677EF" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export function WorkspaceProgressWidget() {
  const { workspaces, tasks } = usePlanIt()

  return (
    <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center gap-2">
        <FolderKanban className="h-4 w-4 text-[#1677EF]" />
        <h3 className="text-sm font-bold text-[#171717] dark:text-slate-100">
          Workspace Progress
        </h3>
      </div>
      <div className="space-y-3">
        {workspaces.map((ws) => {
          const wsTasks = tasks.filter((t) => !t.archived && t.workspaceId === ws.id)
          const done = wsTasks.filter((t) => t.completed).length
          const pct = wsTasks.length ? Math.round((done / wsTasks.length) * 100) : 0
          return (
            <div key={ws.id}>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#171717] dark:text-slate-200">{ws.name}</span>
                <span className="text-[#737373]">
                  {done}/{wsTasks.length} ({pct}%)
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB] dark:bg-slate-800">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${pct}%`, backgroundColor: ws.color }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function CompletionStreakWidget() {
  const { stats } = usePlanIt()
  const streakDays = stats.completedTodayCount > 0 ? 5 : 4

  return (
    <div className="flex items-center justify-between rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div>
        <p className="text-xs font-semibold text-[#737373] dark:text-slate-400">
          Completion Streak
        </p>
        <p className="mt-1 text-2xl font-extrabold text-[#171717] dark:text-slate-100">
          {streakDays} Days
        </p>
        <p className="mt-0.5 text-xs text-[#737373] dark:text-slate-400">
          Consistent daily momentum
        </p>
      </div>
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 dark:bg-amber-950/40">
        <Flame className="h-6 w-6" />
      </div>
    </div>
  )
}
