import { useMemo, useEffect, useState, useCallback } from 'react'
import { motion } from 'motion/react'
import { format, startOfWeek, addDays } from 'date-fns'
import { ArrowDown, RefreshCw } from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts'
import AppLayout from '../layouts/AppLayout'
import AlarmClockIllustration from '../components/dashboard/AlarmClockIllustration'
import StatsCards from '../components/dashboard/StatsCards'
import TodaysTasksSection from '../components/dashboard/TodaysTasksSection'
import { usePlanIt } from '../context/PlanItContext'
import { useAuth } from '../context/AuthContext'
import { TODAY_ISO } from '../data/demoData'
import * as dashboardService from '../services/dashboardService'

function getGreetingPrefix() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function DashboardPage() {
  const { user, tasks } = usePlanIt()
  const { authStatus } = useAuth()
  const firstName = user.fullName.split(' ')[0] || user.fullName || 'there'
  const greeting = getGreetingPrefix()
  const [dashboardError, setDashboardError] = useState('')
  const [dashboardSummary, setDashboardSummary] = useState(null)

  const loadDashboard = useCallback(async () => {
    if (authStatus !== 'authenticated' || !user?.id) return
    setDashboardError('')
    const res = await dashboardService.fetchDashboard()
    if (res.ok && res.data) {
      setDashboardSummary(res.data)
    } else if (res.status !== 408 && res.status !== 401) {
      setDashboardError(res.message || 'Could not load dashboard summary.')
    }
  }, [authStatus, user?.id])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard, tasks.length])

  // Compact Weekly Activity Chart ("Look at you grow!") with yellow highlight for today
  const weeklyData = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 })
    const personalTasks = tasks.filter((t) => !t.archived && !t.projectId)
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i)
      const iso = format(d, 'yyyy-MM-dd')
      const count = personalTasks.filter(
        (t) => t.completed && t.completedAt === iso
      ).length
      return {
        day: format(d, 'EEE'),
        Completed: count,
        isToday: iso === TODAY_ISO,
      }
    })
  }, [tasks])

  const scrollToToday = () => {
    const el = document.getElementById('todays-tasks')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <AppLayout>
      {({ openCreateTask, openEditTask, openTaskDetails }) => (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-7"
        >
          {/* Yellow Editorial Greeting Banner */}
          <div className="flex flex-col items-center justify-between gap-6 rounded-[32px] border-2 border-[#171717] bg-[#FDE047] p-6 shadow-[0_7px_0_#171717] sm:flex-row sm:p-8">
            <div>
              <h1 className="text-3xl font-black tracking-tight text-[#171717] sm:text-4xl">
                {greeting}, {firstName}!
              </h1>
              <p className="mt-1.5 text-sm font-semibold text-[#171717]/80 sm:text-base">
                {dashboardSummary
                  ? `You have ${dashboardSummary.todayCompletedCount} of ${dashboardSummary.todayTotalCount} tasks done today (${dashboardSummary.completionPercentage}% overall).`
                  : 'Ready to turn your to-dos into ta-das?'}
              </p>
              <button
                type="button"
                onClick={scrollToToday}
                className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-white px-5 py-2.5 text-xs font-extrabold text-[#171717] shadow-[0_3px_0_#171717] transition hover:bg-[#2563EB] hover:text-white cursor-pointer"
              >
                Let&apos;s get going
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>

            <AlarmClockIllustration />
          </div>

          {dashboardError && (
            <div className="flex items-center justify-between rounded-2xl border-2 border-[#171717] bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              <span>{dashboardError}</span>
              <button
                type="button"
                onClick={loadDashboard}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#171717] bg-white px-3 py-1 text-xs font-bold text-[#171717] hover:bg-neutral-100 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          )}

          {/* Your little wins (4 Compact Performance Cards + Period Filter) */}
          <StatsCards />

          {/* Today's Tasks + Look at you grow! Chart */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <TodaysTasksSection
                onCreateTask={openCreateTask}
                onOpenDetails={openTaskDetails}
                onEditTask={openEditTask}
              />
            </div>

            {/* Weekly Activity Chart */}
            <section className="flex flex-col justify-between rounded-[28px] border-2 border-[#171717] bg-white p-5 shadow-[0_6px_0_#171717] sm:p-6 lg:col-span-5">
              <div>
                <h2 className="text-lg font-black text-[#171717]">
                  Look at you grow!
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#737373]">
                  Completed personal tasks this week
                </p>
              </div>

              <div className="mt-5 h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <XAxis
                      dataKey="day"
                      tick={{ fontSize: 11, fontWeight: 700, fill: '#525252' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#737373' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip />
                    <Bar dataKey="Completed" radius={[8, 8, 0, 0]} maxBarSize={32}>
                      {weeklyData.map((entry) => (
                        <Cell
                          key={entry.day}
                          fill={entry.isToday ? '#FDE047' : '#2563EB'}
                          stroke="#171717"
                          strokeWidth={1.5}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
        </motion.div>
      )}
    </AppLayout>
  )
}
