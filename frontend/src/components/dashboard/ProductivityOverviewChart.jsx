import { useState, useMemo } from 'react'
import { format, startOfWeek, addDays } from 'date-fns'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { usePlanIt } from '../../context/PlanItContext'
import { TODAY_ISO } from '../../data/demoData'

export default function ProductivityOverviewChart() {
  const { stats } = usePlanIt()
  const [range, setRange] = useState('weekly') // 'daily' | 'weekly' | 'monthly'
  const [chartType, setChartType] = useState('bar') // 'bar' | 'line'

  const chartData = useMemo(() => {
    const myTasks = stats.activeTasks

    if (range === 'daily') {
      const todayDone = myTasks.filter(
        (t) => t.completed && t.completedAt === TODAY_ISO
      ).length
      return [
        { label: 'Morning', Completed: Math.min(todayDone, 1) },
        { label: 'Afternoon', Completed: Math.max(0, todayDone - 1) },
        { label: 'Evening', Completed: 0 },
      ]
    }

    if (range === 'monthly') {
      return [
        { label: 'Week 1', Completed: 5 },
        { label: 'Week 2', Completed: 7 },
        { label: 'Week 3', Completed: 6 },
        { label: 'This Week', Completed: stats.completedCount },
      ]
    }

    // Weekly
    const start = startOfWeek(new Date(), { weekStartsOn: 1 })
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i)
      const iso = format(d, 'yyyy-MM-dd')
      const count = myTasks.filter(
        (t) => t.completed && t.completedAt === iso
      ).length
      return { label: format(d, 'EEE'), Completed: count }
    })
  }, [range, stats.activeTasks, stats.completedCount])

  return (
    <div className="flex h-full flex-col justify-between rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#171717] dark:text-slate-100">
            Productivity Overview
          </h2>
          <p className="text-xs text-[#737373] dark:text-slate-400">
            Your personal completed task trend
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-xl bg-[#FAFAFA] p-1 dark:bg-slate-800">
            {['daily', 'weekly', 'monthly'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRange(tab)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize transition cursor-pointer ${
                  range === tab
                    ? 'bg-white text-[#171717] shadow-2xs dark:bg-slate-700 dark:text-white'
                    : 'text-[#737373] hover:text-[#171717] dark:text-slate-400'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setChartType((p) => (p === 'bar' ? 'line' : 'bar'))}
            className="rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-2.5 py-1.5 text-[11px] font-semibold text-[#525252] hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
          >
            {chartType === 'bar' ? 'Line' : 'Bar'}
          </button>
        </div>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' ? (
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="Completed" fill="#1677EF" radius={[8, 8, 0, 0]} maxBarSize={36} />
            </BarChart>
          ) : (
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="Completed"
                stroke="#1677EF"
                strokeWidth={3}
                dot={{ r: 4, fill: '#1677EF' }}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  )
}
