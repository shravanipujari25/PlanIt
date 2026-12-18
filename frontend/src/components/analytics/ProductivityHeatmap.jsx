import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { format, subDays } from 'date-fns'

export default function ProductivityHeatmap({ personalTasks, focusSessions }) {
  const navigate = useNavigate()

  // 26 weeks (~6 months / 182 days) of rounded botanical leaf cells
  const cells = useMemo(() => {
    const totalDays = 182
    return Array.from({ length: totalDays }, (_, i) => {
      const d = subDays(new Date(), totalDays - 1 - i)
      const iso = format(d, 'yyyy-MM-dd')
      const count = personalTasks.filter(
        (t) => t.completed && t.completedAt?.slice(0, 10) === iso
      ).length
      const focusMins = focusSessions
        .filter((f) => f.completedAt?.slice(0, 10) === iso)
        .reduce((sum, f) => sum + (f.durationMinutes || 0), 0)

      return {
        iso,
        label: format(d, 'MMM d, yyyy'),
        count,
        focusMins,
      }
    })
  }, [personalTasks, focusSessions])

  const getCellColor = (count) => {
    if (count === 0) return 'bg-[#F5F5F0] border-[#E5E7EB]'
    if (count === 1) return 'bg-[#BBF7D0] border-[#4ADE80]'
    if (count === 2) return 'bg-[#4ADE80] border-[#16A34A]'
    return 'bg-[#15803D] border-[#171717]'
  }

  return (
    <section className="rounded-3xl border-2 border-[#171717] bg-[#FFFEF5] p-5 shadow-[0_4px_0_#171717]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-black tracking-wider text-[#2563EB] uppercase">
            Seeds of consistency
          </span>
          <h3 className="text-lg font-black text-[#171717]">
            Little efforts, every day.
          </h3>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#737373]">
          <span>Less</span>
          <span className="h-3 w-3 rounded-tl-lg rounded-br-lg border border-[#E5E7EB] bg-[#F5F5F0]" />
          <span className="h-3 w-3 rounded-tl-lg rounded-br-lg border border-[#4ADE80] bg-[#BBF7D0]" />
          <span className="h-3 w-3 rounded-tl-lg rounded-br-lg border border-[#16A34A] bg-[#4ADE80]" />
          <span className="h-3 w-3 rounded-tl-lg rounded-br-lg border border-[#171717] bg-[#15803D]" />
          <span>More</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="grid min-w-[640px] grid-flow-col grid-rows-7 gap-1.5">
          {cells.map((cell) => (
            <button
              key={cell.iso}
              type="button"
              onClick={() => navigate(`/calendar?date=${cell.iso}`)}
              title={`${cell.label} — ${cell.count} completed${
                cell.focusMins > 0 ? `, ${cell.focusMins}m focus` : ''
              }`}
              aria-label={`${cell.label}: ${cell.count} completed tasks`}
              className={`h-4 w-4 rounded-tl-lg rounded-br-lg border transition hover:scale-125 cursor-pointer ${getCellColor(
                cell.count
              )}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
