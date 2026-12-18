import { useMemo } from 'react'
import { format, subDays, eachDayOfInterval } from 'date-fns'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'

export default function MonthlyGrowthChart({
  personalTasks,
  focusSessions,
  start,
  end,
}) {
  const data = useMemo(() => {
    const s = start || subDays(new Date(), 29)
    const e = end || new Date()
    const interval = eachDayOfInterval({ start: s, end: e }).slice(-31)

    return interval.map((d) => {
      const iso = format(d, 'yyyy-MM-dd')
      const tasksCompleted = personalTasks.filter(
        (t) => t.completed && t.completedAt?.slice(0, 10) === iso
      ).length
      const focusMins = focusSessions
        .filter((f) => f.completedAt?.slice(0, 10) === iso)
        .reduce((sum, f) => sum + (f.durationMinutes || 0), 0)

      return {
        date: format(d, 'MMM d'),
        Tasks: tasksCompleted,
        FocusMins: focusMins,
      }
    })
  }, [personalTasks, focusSessions, start, end])

  return (
    <div className="rounded-3xl border-2 border-[#171717] bg-white p-5 shadow-[0_4px_0_#171717]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-black tracking-wider text-[#15803D] uppercase">
            Growing over time
          </span>
          <h3 className="text-lg font-black text-[#171717]">
            Tasks &amp; Focus Trends
          </h3>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-bold text-[#525252]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
            Tasks
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
            Focus (mins)
          </span>
        </div>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gardenTasksGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.32} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="gardenFocusGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22C55E" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#22C55E" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: '#737373', fontWeight: 700 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 10, fill: '#737373', fontWeight: 700 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '14px',
                border: '2px solid #171717',
                fontSize: '12px',
                fontWeight: 700,
              }}
            />
            <Area
              type="monotone"
              dataKey="Tasks"
              stroke="#2563EB"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#gardenTasksGrad)"
            />
            <Area
              type="monotone"
              dataKey="FocusMins"
              stroke="#22C55E"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#gardenFocusGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
