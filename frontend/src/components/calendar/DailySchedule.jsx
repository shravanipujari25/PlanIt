import { format } from 'date-fns'
import { TODAY_ISO } from '../../data/demoData'
import CalendarTaskCard from './CalendarTaskCard'

function getSlot(dueTime) {
  if (!dueTime) return 'unscheduled'
  const hour = Number(dueTime.split(':')[0])
  if (Number.isNaN(hour)) return 'unscheduled'
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  return 'evening'
}

export default function DailySchedule({
  selectedDateISO,
  tasks,
  workspaces,
  onToggle,
  onOpenDetails,
  onEdit,
  onPin,
  onDuplicate,
  onArchive,
  onDelete,
  onReschedule,
}) {
  const isToday = selectedDateISO === TODAY_ISO
  const currentTimeStr = format(new Date(), 'h:mm a')

  const groups = [
    { id: 'morning', label: 'Morning', items: tasks.filter((t) => getSlot(t.dueTime) === 'morning') },
    { id: 'afternoon', label: 'Afternoon', items: tasks.filter((t) => getSlot(t.dueTime) === 'afternoon') },
    { id: 'evening', label: 'Evening', items: tasks.filter((t) => getSlot(t.dueTime) === 'evening') },
    { id: 'unscheduled', label: 'Unscheduled', items: tasks.filter((t) => getSlot(t.dueTime) === 'unscheduled') },
  ]

  return (
    <div className="space-y-4">
      {isToday && (
        <div className="flex items-center gap-2 rounded-full border border-[#2563EB] bg-[#EFF6FF] px-3 py-1 text-[11px] font-extrabold text-[#2563EB] w-fit">
          <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
          Current time: {currentTimeStr}
        </div>
      )}

      {groups.map((g) => (
        <div key={g.id} className="border-l-2 border-[#E5E2D4] pl-4">
          <h4 className="mb-2 text-xs font-black tracking-wide text-[#525252] uppercase">
            {g.label}
          </h4>
          {g.items.length === 0 ? (
            <p className="text-[11px] font-medium italic text-[#A3A3A3]">
              Nothing planned here.
            </p>
          ) : (
            <div className="space-y-2">
              {g.items.map((task) => (
                <CalendarTaskCard
                  key={task.id}
                  task={task}
                  workspace={workspaces.find((w) => w.id === task.workspaceId)}
                  onToggle={onToggle}
                  onOpenDetails={onOpenDetails}
                  onEdit={onEdit}
                  onPin={onPin}
                  onDuplicate={onDuplicate}
                  onArchive={onArchive}
                  onDelete={onDelete}
                  onReschedule={onReschedule}
                />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
