import { useState, useMemo, useEffect, useCallback } from 'react'
import { Sparkles, RefreshCw } from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import { usePlanIt } from '../context/PlanItContext'
import {
  getDateRangeBounds,
  isIsoInRange,
  computeStreaks,
} from '../config/gardenAssets'
import { getUnlockedMilestones } from '../config/gardenMilestones'
import { BOTANICAL_ACHIEVEMENTS } from '../config/achievementConfig'
import * as gardenService from '../services/gardenService'
import * as analyticsService from '../services/analyticsService'
import AnalyticsHeader from '../components/analytics/AnalyticsHeader'
import ProductivityStats from '../components/analytics/ProductivityStats'
import ProductivityGarden from '../components/analytics/ProductivityGarden'
import WeeklyRhythmChart from '../components/analytics/WeeklyRhythmChart'
import MonthlyGrowthChart from '../components/analytics/MonthlyGrowthChart'
import ProductivityHeatmap from '../components/analytics/ProductivityHeatmap'
import CategoryDistribution from '../components/analytics/CategoryDistribution'
import PersonalInsights from '../components/analytics/PersonalInsights'
import BotanicalAchievements from '../components/analytics/BotanicalAchievements'
import PlanItWrapped from '../components/analytics/PlanItWrapped'

export default function AnalyticsPage() {
  const { user, tasks, workspaces, focusSessions, rewardedTaskIds } = usePlanIt()

  const [range, setRange] = useState('month') // 'week' | 'month' | 'year' | 'all' | 'custom'
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [wrappedOpen, setWrappedOpen] = useState(false)
  const [gardenState, setGardenState] = useState({
    lifetimeCompleted: rewardedTaskIds.length,
    unlockedMilestones: {},
    unlockedAchievements: {},
  })

  // Personal tasks only (isolated from team projects)
  const personalTasks = useMemo(
    () => tasks.filter((t) => !t.archived && !t.projectId),
    [tasks]
  )

  const { start, end, prevStart, prevEnd } = useMemo(
    () => getDateRangeBounds(range, customStart, customEnd),
    [range, customStart, customEnd]
  )

  const rangedCompleted = useMemo(
    () =>
      personalTasks.filter(
        (t) => t.completed && isIsoInRange(t.completedAt, start, end)
      ),
    [personalTasks, start, end]
  )

  const prevCompletedCount = useMemo(() => {
    if (!prevStart || !prevEnd) return null
    return personalTasks.filter(
      (t) => t.completed && isIsoInRange(t.completedAt, prevStart, prevEnd)
    ).length
  }, [personalTasks, prevStart, prevEnd])

  const rangedActiveCount = useMemo(() => {
    if (!start || !end) return personalTasks.length
    return personalTasks.filter(
      (t) =>
        isIsoInRange(t.dueDate, start, end) ||
        isIsoInRange(t.completedAt, start, end)
    ).length
  }, [personalTasks, start, end])

  const completionRate =
    rangedActiveCount > 0
      ? Math.min(100, Math.round((rangedCompleted.length / rangedActiveCount) * 100))
      : 0

  const rangedFocusMinutes = useMemo(
    () =>
      focusSessions
        .filter((s) => isIsoInRange(s.completedAt, start, end))
        .reduce((sum, s) => sum + (s.durationMinutes || 0), 0),
    [focusSessions, start, end]
  )

  const totalFocusMinutes = useMemo(
    () =>
      focusSessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0),
    [focusSessions]
  )

  const { currentStreak, longestStreak } = useMemo(
    () => computeStreaks(personalTasks),
    [personalTasks]
  )

  // Lifetime garden progression (independent of selected analytics date range)
  const lifetimeTaskSeedCount = Math.max(
    rewardedTaskIds.length,
    personalTasks.filter((t) => t.completed).length
  )

  const [analyticsData, setAnalyticsData] = useState(null)
  const [analyticsError, setAnalyticsError] = useState('')

  const loadAnalyticsAndGarden = useCallback(async () => {
    if (!user?.id) return
    setAnalyticsError('')
    const [analyticsRes, gardenRes] = await Promise.all([
      analyticsService.fetchAnalytics({
        range,
        start: customStart || undefined,
        end: customEnd || undefined,
      }),
      gardenService.fetchGarden(),
    ])

    if (analyticsRes.ok && analyticsRes.data) {
      setAnalyticsData(analyticsRes.data)
    } else {
      setAnalyticsError(analyticsRes.message || 'Could not load analytics.')
    }

    if (gardenRes.ok && gardenRes.data) {
      const g = gardenRes.data
      const unlockedMap = {}
      for (const plant of g.unlockedPlants || []) {
        unlockedMap[plant.key] = plant.unlockedAt
      }
      setGardenState({
        lifetimeCompleted: g.lifetimeStats?.completedTasks ?? lifetimeTaskSeedCount,
        unlockedMilestones: unlockedMap,
        unlockedAchievements: unlockedMap,
      })
    }
  }, [user?.id, range, customStart, customEnd, lifetimeTaskSeedCount])

  useEffect(() => {
    loadAnalyticsAndGarden()
  }, [loadAnalyticsAndGarden, tasks.length])

  const effectiveCompletedCount =
    analyticsData?.taskMetrics?.completedTasks ?? rangedCompleted.length
  const effectiveCompletionRate =
    analyticsData?.taskMetrics?.completionRate ?? completionRate
  const effectiveFocusMinutes =
    analyticsData?.focusMetrics?.totalFocusMinutes ?? rangedFocusMinutes
  const effectiveCurrentStreak =
    analyticsData?.streakMetrics?.currentStreak ?? currentStreak
  const effectiveLongestStreak =
    analyticsData?.streakMetrics?.longestStreak ?? longestStreak

  const lifetimeCompleted = gardenState.lifetimeCompleted
  const unlockedMilestonesCount = getUnlockedMilestones(lifetimeCompleted).length
  const unlockedAchievementsCount = BOTANICAL_ACHIEVEMENTS.filter((ach) => {
    const val =
      ach.type === 'tasks'
        ? lifetimeCompleted
        : ach.type === 'streak'
        ? effectiveLongestStreak
        : totalFocusMinutes
    return val >= ach.target || Boolean(gardenState.unlockedAchievements[ach.id])
  }).length

  const currentMonthIndex = new Date().getMonth()

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* 1. Creative Heading & Date Range Selector */}
        <AnalyticsHeader
          range={range}
          onChangeRange={setRange}
          customStart={customStart}
          customEnd={customEnd}
          onChangeCustomStart={setCustomStart}
          onChangeCustomEnd={setCustomEnd}
          onOpenWrapped={() => setWrappedOpen(true)}
        />

        {analyticsError && (
          <div className="flex items-center justify-between rounded-2xl border-2 border-[#171717] bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            <span>{analyticsError}</span>
            <button
              type="button"
              onClick={loadAnalyticsAndGarden}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#171717] bg-white px-3 py-1 text-xs font-bold text-[#171717] hover:bg-neutral-100 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* 2. Four Compact Productivity Statistics */}
        <ProductivityStats
          completedCount={effectiveCompletedCount}
          prevCompletedCount={prevCompletedCount}
          completionRate={effectiveCompletionRate}
          totalFocusMinutes={effectiveFocusMinutes}
          currentStreak={effectiveCurrentStreak}
        />

        {/* 3 & 4. Large Interactive Productivity Garden + Next Milestone */}
        <ProductivityGarden
          lifetimeCompleted={lifetimeCompleted}
          unlockedDates={gardenState.unlockedMilestones}
          monthIndex={currentMonthIndex}
        />

        {/* 5. Weekly & Monthly Productivity Charts */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <WeeklyRhythmChart personalTasks={personalTasks} />
          <MonthlyGrowthChart
            personalTasks={personalTasks}
            focusSessions={focusSessions}
            start={start}
            end={end}
          />
        </div>

        {/* 6. Yearly Activity Heatmap */}
        <ProductivityHeatmap
          personalTasks={personalTasks}
          focusSessions={focusSessions}
        />

        {/* 7. Category Distribution & Personal Insights */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <CategoryDistribution
            personalTasks={personalTasks}
            workspaces={workspaces}
            focusSessions={focusSessions}
          />
          <PersonalInsights
            personalTasks={personalTasks}
            workspaces={workspaces}
            focusSessions={focusSessions}
            longestStreak={longestStreak}
          />
        </div>

        {/* 8. Botanical Achievement Collection */}
        <BotanicalAchievements
          lifetimeCompleted={lifetimeCompleted}
          longestStreak={longestStreak}
          totalFocusMinutes={totalFocusMinutes}
          unlockedDates={gardenState.unlockedAchievements}
        />

        {/* 9. PlanIt Wrapped Banner */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-3xl border-3 border-[#171717] bg-[#FDE047] p-6 shadow-[0_6px_0_#171717] sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-black tracking-wider text-[#2563EB] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              PlanIt Wrapped
            </span>
            <h2 className="mt-1 text-2xl font-black text-[#171717]">
              Look at everything you&apos;ve grown.
            </h2>
            <p className="mt-1 text-xs font-semibold text-[#525252]">
              Explore your weekly, monthly, and yearly story — and download a privacy-safe recap card.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setWrappedOpen(true)}
            className="shrink-0 rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] hover:bg-[#1D4ED8] cursor-pointer"
          >
            Open My Recap
          </button>
        </section>

        <PlanItWrapped
          isOpen={wrappedOpen}
          onClose={() => setWrappedOpen(false)}
          personalTasks={personalTasks}
          focusSessions={focusSessions}
          longestStreak={longestStreak}
          unlockedMilestonesCount={unlockedMilestonesCount}
          unlockedAchievementsCount={unlockedAchievementsCount}
        />
      </div>
    </AppLayout>
  )
}
