import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { Sun, ArrowRight } from 'lucide-react'

export default function PersonalInsights({
  personalTasks,
  workspaces,
  focusSessions,
  longestStreak,
}) {
  const insights = useMemo(() => {
    const completed = personalTasks.filter((t) => t.completed)
    if (completed.length === 0) return []

    const list = []

    // Most productive day of week
    const dayCounts = {}
    for (const t of completed) {
      if (!t.completedAt) continue
      const d = format(parseISO(t.completedAt.slice(0, 10)), 'EEEE')
      dayCounts[d] = (dayCounts[d] || 0) + 1
    }
    const topDay = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0]
    if (topDay) {
      list.push({
        title: 'Your blooming day',
        text: `${topDay[0]} is when you shine brightest (${topDay[1]} completed tasks).`,
        bg: 'bg-[#FEFCE8]',
      })
    }

    // Most completed category
    const wsCounts = {}
    for (const t of completed) {
      const ws = workspaces.find((w) => w.id === t.workspaceId)
      const name = ws ? ws.name : 'Personal'
      wsCounts[name] = (wsCounts[name] || 0) + 1
    }
    const topWs = Object.entries(wsCounts).sort((a, b) => b[1] - a[1])[0]
    if (topWs) {
      list.push({
        title: 'Favorite garden bed',
        text: `${topWs[0]} receives most of your care with ${topWs[1]} completed tasks.`,
        bg: 'bg-[#F0FDF4]',
      })
    }

    // Longest streak
    if (longestStreak > 0) {
      list.push({
        title: 'Best sunshine streak',
        text: `Your longest streak is ${longestStreak} consecutive ${
          longestStreak === 1 ? 'day' : 'days'
        } of showing up!`,
        bg: 'bg-[#EFF6FF]',
      })
    }

    // Peak focus time of day
    if (focusSessions.length > 0) {
      const buckets = { Morning: 0, Afternoon: 0, Evening: 0 }
      for (const s of focusSessions) {
        if (!s.completedAt) continue
        const hr = new Date(s.completedAt).getHours()
        if (hr < 12) buckets.Morning += 1
        else if (hr < 17) buckets.Afternoon += 1
        else buckets.Evening += 1
      }
      const bestTime = Object.entries(buckets).sort((a, b) => b[1] - a[1])[0]
      list.push({
        title: 'Golden focus window',
        text: `You water your goals most often in the ${bestTime[0].toLowerCase()}.`,
        bg: 'bg-[#FFF1F2]',
      })
    }

    return list
  }, [personalTasks, workspaces, focusSessions, longestStreak])

  return (
    <div className="rounded-3xl border-2 border-[#171717] bg-[#FFFEF5] p-5 shadow-[0_4px_0_#171717]">
      <span className="text-[10px] font-black tracking-wider text-[#2563EB] uppercase">
        Garden Field Notes
      </span>
      <h3 className="text-lg font-black text-[#171717]">
        A little something we noticed...
      </h3>

      {insights.length === 0 ? (
        <div className="mt-4 rounded-2xl border-2 border-dashed border-[#D4D4D8] bg-white p-5 text-center">
          <p className="text-xs font-bold text-[#525252]">
            Complete a few tasks and we&apos;ll jot down encouraging patterns from your garden.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {insights.map((note, idx) => (
            <div
              key={note.title}
              style={{ transform: `rotate(${idx % 2 === 0 ? '-0.6deg' : '0.6deg'})` }}
              className={`rounded-2xl border-2 border-[#171717] ${note.bg} p-3.5 shadow-[0_2px_0_#171717]`}
            >
              <p className="text-[10px] font-black tracking-wider text-[#525252] uppercase">
                {note.title}
              </p>
              <p
                style={{ fontFamily: 'var(--font-handwriting)' }}
                className="mt-1 text-sm font-bold text-[#171717]"
              >
                {note.text}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Focus Session Empty State Callout */}
      {focusSessions.length === 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#171717] bg-[#FEFCE8] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Sun className="h-5 w-5 text-[#F59E0B]" />
            <div>
              <p className="text-xs font-black text-[#171717]">
                A little sunshine goes a long way.
              </p>
              <p className="text-[11px] font-medium text-[#525252]">
                Try a Focus Room session to nourish your garden even faster.
              </p>
            </div>
          </div>
          <Link
            to="/focus"
            className="inline-flex items-center gap-1 rounded-full border-2 border-[#171717] bg-[#2563EB] px-3.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-[#1D4ED8]"
          >
            Focus Room
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      )}
    </div>
  )
}
