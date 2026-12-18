import { startOfWeek, addDays, format } from 'date-fns'
import { TODAY_ISO } from '../../data/demoData'

export default function WeeklyPlanner({
  selectedDateISO,
  onSelectDate,
  personalTasks,
  onDropTask,
}) {
  const base = new Date(`${selectedDateISO}T00:00:00`)
  const weekStart = startOfWeek(base, { weekStartsOn: 1 })
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {days.map((day) => {
          const iso = format(day, 'yyyy-MM-dd')
          const isToday = iso === TODAY_ISO
          const isSelected = iso === selectedDateISO
          const dayTasks = personalTasks.filter((t) => t.dueDate === iso)

          return (
            <div
              key={iso}
              onClick={() => onSelectDate(iso)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                const taskId = e.dataTransfer.getData('text/plain')
                if (taskId) onDropTask(taskId, iso)
              }}
              className={`rounded-2xl border-2 p-3 transition cursor-pointer ${
                isSelected
                  ? 'border-[#2563EB] bg-[#EFF6FF]'
                  : isToday
                  ? 'border-[#171717] bg-[#FDE047]/40'
                  : 'border-[#E5E2D4] bg-white hover:border-[#171717]'
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-black text-[#171717]">
                  {format(day, 'EEE, MMM d')}
                </span>
                <span className="rounded-full bg-[#F5F5F0] px-2 py-0.5 text-[10px] font-extrabold text-[#525252]">
                  {dayTasks.length}
                </span>
              </div>

              {dayTasks.length === 0 ? (
                <p className="text-[11px] font-medium italic text-[#A3A3A3]">
                  Open page
                </p>
              ) : (
                <ul className="space-y-1">
                  {dayTasks.slice(0, 3).map((t) => (
                    <li
                      key={t.id}
                      draggable
                      onDragStart={(e) => {
                        e.stopPropagation()
                        e.dataTransfer.setData('text/plain', t.id)
                      }}
                      className={`truncate rounded-lg border border-[#E5E7EB] bg-white px-2 py-1 text-[11px] font-bold ${
                        t.completed ? 'text-[#A3A3A3] line-through' : 'text-[#171717]'
                      }`}
                    >
                      {t.dueTime ? `${t.dueTime} ` : ''}
                      {t.title}
                    </li>
                  ))}
                  {dayTasks.length > 3 && (
                    <li className="text-[10px] font-extrabold text-[#2563EB]">
                      +{dayTasks.length - 3} more
                    </li>
                  )}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
