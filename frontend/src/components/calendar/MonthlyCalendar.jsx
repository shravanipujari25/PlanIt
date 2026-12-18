import { useMemo } from 'react'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  setMonth,
  setYear,
} from 'date-fns'
import { motion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { TODAY_ISO } from '../../data/demoData'
import DiaryPageTransition from './DiaryPageTransition'
import MonthlyChapterHeader from './MonthlyChapterHeader'
import { SeasonalStickyNote } from './SeasonalDecorations'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export default function MonthlyCalendar({
  theme,
  cursorDate,
  onChangeCursorDate,
  selectedDateISO,
  onSelectDate,
  personalTasks,
  moods,
  stickers,
  onDropTask,
}) {
  const monthStart = startOfMonth(cursorDate)
  const monthEnd = endOfMonth(cursorDate)
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })

  const days = useMemo(() => {
    const list = []
    let cur = gridStart
    while (cur <= gridEnd) {
      list.push(cur)
      cur = addDays(cur, 1)
    }
    return list
  }, [gridStart, gridEnd])

  const currentYear = cursorDate.getFullYear()
  const years = Array.from({ length: 7 }, (_, i) => currentYear - 3 + i)

  return (
    <div className="space-y-4">
      {/* Monthly Chapter Introduction */}
      {theme && <MonthlyChapterHeader theme={theme} year={currentYear} />}

      {/* Month & Year Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <select
            aria-label="Select month"
            value={cursorDate.getMonth()}
            onChange={(e) =>
              onChangeCursorDate(setMonth(cursorDate, Number(e.target.value)))
            }
            className="rounded-xl border-2 border-[#171717] bg-white px-2.5 py-1 text-xs font-extrabold text-[#171717] outline-none cursor-pointer"
          >
            {MONTHS.map((m, idx) => (
              <option key={m} value={idx}>
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label="Select year"
            value={currentYear}
            onChange={(e) =>
              onChangeCursorDate(setYear(cursorDate, Number(e.target.value)))
            }
            className="rounded-xl border-2 border-[#171717] bg-white px-2.5 py-1 text-xs font-extrabold text-[#171717] outline-none cursor-pointer"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChangeCursorDate(subMonths(cursorDate, 1))}
            aria-label="Previous month"
            className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-[#171717] bg-white text-[#171717] hover:bg-[#FDE047] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onChangeCursorDate(addMonths(cursorDate, 1))}
            aria-label="Next month"
            className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-[#171717] bg-white text-[#171717] hover:bg-[#FDE047] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Weekday Headings */}
      <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-black tracking-wider text-[#737373] uppercase">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar Cells with Page Turn Transition */}
      <DiaryPageTransition pageKey={format(cursorDate, 'yyyy-MM')}>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((day) => {
            const iso = format(day, 'yyyy-MM-dd')
            const isToday = iso === TODAY_ISO
            const isSelected = iso === selectedDateISO
            const inMonth = isSameMonth(day, cursorDate)
            const dayTasks = personalTasks.filter((t) => t.dueDate === iso)
            const allCompleted =
              dayTasks.length > 0 && dayTasks.every((t) => t.completed)
            const hasOverdue = dayTasks.some(
              (t) => !t.completed && iso < TODAY_ISO
            )
            const hasMood = Boolean(moods[iso])
            const hasStickers = (stickers[iso] || []).length > 0

            return (
              <button
                key={iso}
                type="button"
                onClick={() => onSelectDate(iso)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  const taskId = e.dataTransfer.getData('text/plain')
                  if (taskId) onDropTask(taskId, iso)
                }}
                aria-label={`${format(day, 'MMMM d, yyyy')}, ${dayTasks.length} tasks`}
                style={
                  isToday && theme
                    ? {
                        backgroundColor: theme.todayBg,
                        color: theme.todayText,
                      }
                    : inMonth && theme
                    ? { borderColor: theme.borderColor }
                    : undefined
                }
                className={`relative flex min-h-[62px] flex-col items-center justify-between rounded-2xl border p-1.5 transition cursor-pointer ${
                  isToday
                    ? 'border-[#171717] shadow-[0_2px_0_#171717]'
                    : inMonth
                    ? 'bg-white hover:border-[#171717]'
                    : 'border-transparent bg-[#F5F5F0]/50 opacity-45'
                }`}
              >
                {/* Animated Hand-Drawn Circle on Selected Date */}
                {isSelected && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 60 60"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    fill="none"
                  >
                    <motion.ellipse
                      cx="30"
                      cy="30"
                      rx="26"
                      ry="26"
                      stroke={theme?.primaryColor || '#2563EB'}
                      strokeWidth="3"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.35 }}
                    />
                  </svg>
                )}

                <div className="flex w-full items-center justify-between px-0.5">
                  <span className="text-xs font-black text-[#171717]">
                    {format(day, 'd')}
                  </span>

                  {/* Golden Achievement Star Sticker when all day's tasks completed */}
                  {allCompleted ? (
                    <span title="All tasks completed!" className="text-[11px] text-[#2563EB]">
                      ★
                    </span>
                  ) : hasMood || hasStickers ? (
                    <span
                      title="Has diary note or mood"
                      className="h-1.5 w-1.5 rounded-full bg-rose-400"
                    />
                  ) : null}
                </div>

                {/* Task Indicators */}
                {dayTasks.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-0.5">
                    {dayTasks.slice(0, 3).map((t) => (
                      <span
                        key={t.id}
                        className={`h-1.5 w-1.5 rounded-full ${
                          t.completed
                            ? 'bg-emerald-500'
                            : hasOverdue
                            ? 'bg-rose-500'
                            : t.priority === 'High'
                            ? 'bg-[#2563EB]'
                            : 'bg-[#171717]'
                        }`}
                      />
                    ))}
                    {dayTasks.length > 3 && (
                      <span className="text-[9px] font-black text-[#2563EB]">
                        +{dayTasks.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </DiaryPageTransition>

      {/* Seasonal Sticky Note */}
      {theme && <SeasonalStickyNote theme={theme} />}
    </div>
  )
}
