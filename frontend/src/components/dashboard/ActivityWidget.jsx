import { useState, useMemo } from 'react'
import { motion } from 'motion/react'
import { usePlanIt } from '../../context/PlanItContext'

function ProgressRing({ radius, stroke, progress, color, trackColor }) {
  const normalizedRadius = radius - stroke / 2
  const circumference = normalizedRadius * 2 * Math.PI
  const clamped = Math.min(100, Math.max(0, progress))
  const strokeDashoffset = circumference - (clamped / 100) * circumference

  return (
    <g>
      <circle
        stroke={trackColor}
        fill="transparent"
        strokeWidth={stroke}
        r={normalizedRadius}
        cx="90"
        cy="90"
      />
      <motion.circle
        stroke={color}
        fill="transparent"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${circumference} ${circumference}`}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        r={normalizedRadius}
        cx="90"
        cy="90"
        transform="rotate(-90 90 90)"
      />
    </g>
  )
}

export default function ActivityWidget() {
  const { stats, goals, focusSessions, dashboardPrefs } = usePlanIt()
  const [period, setPeriod] = useState('daily') // 'daily' | 'weekly'
  const [nowMs] = useState(() => Date.now())

  const metrics = useMemo(() => {
    const isWeekly = period === 'weekly'
    const multiplier = isWeekly ? 7 : 1

    // 1. Focus time progress (Yellow)
    const windowMs = multiplier * 24 * 3600 * 1000
    const focusMinutes = focusSessions
      .filter((s) => nowMs - new Date(s.completedAt).getTime() <= windowMs)
      .reduce((sum, s) => sum + (s.durationMinutes || 0), 0)
    const focusTarget = (dashboardPrefs.dailyFocusTargetMinutes || 120) * multiplier
    const focusPct =
      focusTarget > 0 ? Math.min(100, Math.round((focusMinutes / focusTarget) * 100)) : 0

    // 2. Task completion vs target (Cyan)
    const completedTasks = isWeekly
      ? stats.completedCount
      : stats.completedTodayCount
    const taskTarget = (dashboardPrefs.dailyTaskTarget || 6) * multiplier
    const taskPct =
      taskTarget > 0 ? Math.min(100, Math.round((completedTasks / taskTarget) * 100)) : 0

    // 3. Personal goal progress (Blue)
    const totalGoals = goals.length
    const completedGoals = goals.filter((g) => g.completed).length
    const goalPct =
      totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0

    return {
      focusMinutes,
      focusTarget,
      focusPct,
      completedTasks,
      taskTarget,
      taskPct,
      completedGoals,
      totalGoals,
      goalPct,
    }
  }, [period, focusSessions, dashboardPrefs, stats, goals, nowMs])

  return (
    <div className="flex h-full flex-col justify-between rounded-3xl border border-neutral-800 bg-[#171717] p-5 text-white shadow-xs">
      {/* Header + Daily / Weekly Tabs */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-white">Activity</h2>
          <p className="text-[11px] text-neutral-400">
            Focus, tasks &amp; goal rings
          </p>
        </div>

        <div className="flex rounded-xl bg-neutral-800 p-1">
          {['daily', 'weekly'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setPeriod(tab)}
              className={`rounded-lg px-3 py-1 text-[11px] font-semibold capitalize transition cursor-pointer ${
                period === tab
                  ? 'bg-neutral-700 text-white'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Rings + Accessible Numerical Labels */}
      <div className="my-3 flex flex-col items-center justify-between gap-5 sm:flex-row">
        <div className="relative flex items-center justify-center shrink-0">
          <svg
            width="180"
            height="180"
            viewBox="0 0 180 180"
            role="img"
            aria-label={`Activity rings: Focus ${metrics.focusPct}%, Tasks ${metrics.taskPct}%, Goals ${metrics.goalPct}%`}
          >
            {/* Outer: Yellow (Focus Time) */}
            <ProgressRing
              radius={78}
              stroke={12}
              progress={metrics.focusPct}
              color="#FFF29A"
              trackColor="rgba(255, 242, 154, 0.16)"
            />
            {/* Middle: Cyan (Task Completion) */}
            <ProgressRing
              radius={58}
              stroke={12}
              progress={metrics.taskPct}
              color="#20C4E8"
              trackColor="rgba(32, 196, 232, 0.16)"
            />
            {/* Inner: Blue (Goal Progress) */}
            <ProgressRing
              radius={38}
              stroke={12}
              progress={metrics.goalPct}
              color="#1677EF"
              trackColor="rgba(22, 119, 239, 0.2)"
            />
          </svg>
        </div>

        <div className="w-full flex-1 space-y-3">
          <div className="flex items-center justify-between rounded-2xl bg-neutral-800/70 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FFF29A]" />
              <div>
                <p className="text-xs font-semibold text-white">Focus Time</p>
                <p className="text-[11px] text-neutral-400">
                  {metrics.focusMinutes}m / {metrics.focusTarget}m
                </p>
              </div>
            </div>
            <span className="text-sm font-bold text-[#FFF29A]">
              {metrics.focusPct}%
            </span>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-neutral-800/70 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#20C4E8]" />
              <div>
                <p className="text-xs font-semibold text-white">
                  Task Completion
                </p>
                <p className="text-[11px] text-neutral-400">
                  {metrics.completedTasks} / {metrics.taskTarget} tasks
                </p>
              </div>
            </div>
            <span className="text-sm font-bold text-[#20C4E8]">
              {metrics.taskPct}%
            </span>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-neutral-800/70 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#1677EF]" />
              <div>
                <p className="text-xs font-semibold text-white">Goal Progress</p>
                <p className="text-[11px] text-neutral-400">
                  {metrics.completedGoals} / {metrics.totalGoals} goals
                </p>
              </div>
            </div>
            <span className="text-sm font-bold text-[#3B93FF]">
              {metrics.goalPct}%
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
