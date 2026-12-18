import { useMemo } from 'react'
import { format, startOfWeek, addDays, subWeeks } from 'date-fns'
import { motion } from 'motion/react'

export default function WeeklyRhythmChart({ personalTasks }) {
  const { days, maxVal, bestDay, prevTotal, currTotal } = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 })
    const prevStart = subWeeks(start, 1)

    const list = Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i)
      const pd = addDays(prevStart, i)
      const iso = format(d, 'yyyy-MM-dd')
      const piso = format(pd, 'yyyy-MM-dd')

      const count = personalTasks.filter(
        (t) => t.completed && t.completedAt?.slice(0, 10) === iso
      ).length
      const prevCount = personalTasks.filter(
        (t) => t.completed && t.completedAt?.slice(0, 10) === piso
      ).length

      return {
        label: format(d, 'EEE'),
        fullDay: format(d, 'EEEE'),
        count,
        prevCount,
      }
    })

    const currSum = list.reduce((sum, x) => sum + x.count, 0)
    const prevSum = list.reduce((sum, x) => sum + x.prevCount, 0)

    const peak = Math.max(...list.map((x) => x.count), 1)
    const top = list.reduce(
      (best, cur) => (cur.count > best.count ? cur : best),
      list[0]
    )

    return {
      days: list,
      maxVal: peak,
      bestDay: top.count > 0 ? top : null,
      prevTotal: prevSum,
      currTotal: currSum,
    }
  }, [personalTasks])

  const diff = currTotal - prevTotal

  return (
    <div className="flex flex-col justify-between rounded-3xl border-2 border-[#171717] bg-[#FFFEF5] p-5 shadow-[0_4px_0_#171717]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="text-[10px] font-black tracking-wider text-[#2563EB] uppercase">
            Your weekly rhythm
          </span>
          <h3 className="text-lg font-black text-[#171717]">
            Blooming through the week
          </h3>
        </div>
        <span className="rounded-full border border-[#171717] bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#171717]">
          {diff >= 0 ? `+${diff}` : diff} vs last week
        </span>
      </div>

      {/* Botanical Stem Bar Chart */}
      <div className="mt-6 grid h-44 grid-cols-7 items-end gap-2 border-b-2 border-[#171717] pb-2">
        {days.map((d) => {
          const heightPct = d.count > 0 ? Math.max(18, Math.round((d.count / maxVal) * 100)) : 8
          const isBest = bestDay && bestDay.label === d.label

          return (
            <div
              key={d.label}
              className="group relative flex h-full flex-col items-center justify-end"
            >
              {/* Hover Tooltip */}
              <div className="pointer-events-none absolute -top-9 z-20 hidden whitespace-nowrap rounded-xl border-2 border-[#171717] bg-white px-2 py-1 text-[10px] font-black text-[#171717] shadow-[0_2px_0_#171717] group-hover:block">
                {d.fullDay}: {d.count} ({d.prevCount} prev)
              </div>

              {/* Blooming Flower / Star on Best Day */}
              {isBest && (
                <span
                  title="Most productive day!"
                  className="mb-1 text-sm text-[#F59E0B]"
                >
                  🌸
                </span>
              )}

              {/* Stem Bar */}
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${heightPct}%` }}
                transition={{ type: 'spring', stiffness: 160, damping: 20 }}
                className={`relative w-5 rounded-t-full border-2 border-[#171717] sm:w-7 ${
                  isBest
                    ? 'bg-[#FDE047]'
                    : d.count > 0
                    ? 'bg-[#4ADE80]'
                    : 'bg-[#E5E7EB]'
                }`}
              >
                {d.count > 0 && (
                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-black text-[#171717]">
                    {d.count}
                  </span>
                )}
              </motion.div>
            </div>
          )
        })}
      </div>

      <div className="mt-2 grid grid-cols-7 gap-2 text-center text-[11px] font-extrabold text-[#525252]">
        {days.map((d) => (
          <span key={d.label}>{d.label}</span>
        ))}
      </div>

      <p
        style={{ fontFamily: 'var(--font-handwriting)' }}
        className="mt-3 text-sm font-bold text-[#171717]"
      >
        {bestDay
          ? `${bestDay.fullDay} was your day to bloom with ${bestDay.count} completed ${bestDay.count === 1 ? 'task' : 'tasks'}!`
          : 'Complete a task this week to see your stems grow!'}
      </p>
    </div>
  )
}
