import { Check, Pin } from 'lucide-react'
import TaskActionMenu from './TaskActionMenu'
import { getTaskProgress } from '../../context/PlanItContext'
import { TODAY_ISO } from '../../data/demoData'

const PRIORITY_DOT = {
  High: 'bg-[#2563EB]',
  Medium: 'bg-[#FDE047] border border-[#171717]',
  Low: 'bg-emerald-400',
}

export default function TableCommandView({
  tasks,
  workspaces,
  onToggle,
  onOpenDetails,
  onEdit,
  onPin,
  onDuplicate,
  onArchive,
  onDelete,
}) {
  return (
    <div className="overflow-x-auto rounded-3xl border border-[#E5E7EB] bg-white shadow-xs">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-[#E5E7EB] bg-[#F5F5F0]/70 text-[11px] font-extrabold text-[#525252] uppercase">
            <th className="w-10 px-4 py-3">Done</th>
            <th className="px-4 py-3">Mission</th>
            <th className="px-4 py-3">Workspace</th>
            <th className="px-4 py-3">Priority</th>
            <th className="px-4 py-3">Due</th>
            <th className="w-32 px-4 py-3">Progress</th>
            <th className="w-24 px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E5E7EB]">
          {tasks.map((task) => {
            const ws = workspaces.find((w) => w.id === task.workspaceId)
            const progress = getTaskProgress(task)
            const isOverdue =
              !task.completed && task.dueDate && task.dueDate < TODAY_ISO

            return (
              <tr
                key={task.id}
                className="transition hover:bg-[#F5F5F0]/50"
              >
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onToggle(task)}
                    aria-label={`Toggle ${task.title}`}
                    className={`flex h-5 w-5 items-center justify-center rounded-md border-2 border-[#171717] cursor-pointer ${
                      task.completed ? 'bg-[#2563EB] text-white' : 'bg-white'
                    }`}
                  >
                    {task.completed && <Check className="h-3 w-3 stroke-[3]" />}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onOpenDetails(task)}
                    className="flex items-center gap-1.5 text-left font-bold text-[#171717] hover:text-[#2563EB] cursor-pointer"
                  >
                    {task.pinned && <Pin className="h-3 w-3 text-[#2563EB]" />}
                    <span
                      className={
                        task.completed ? 'text-[#A3A3A3] line-through' : ''
                      }
                    >
                      {task.title}
                    </span>
                  </button>
                </td>
                <td className="px-4 py-3">
                  {ws ? (
                    <span
                      className="rounded-md px-2 py-0.5 text-[10px] font-bold"
                      style={{
                        backgroundColor: `${ws.color}18`,
                        color: ws.color,
                      }}
                    >
                      {ws.name}
                    </span>
                  ) : (
                    <span className="text-[#A3A3A3]">—</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#171717]">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        PRIORITY_DOT[task.priority] || PRIORITY_DOT.Medium
                      }`}
                    />
                    {task.priority}
                  </span>
                </td>
                <td
                  className={`px-4 py-3 font-semibold ${
                    isOverdue ? 'text-rose-600' : 'text-[#525252]'
                  }`}
                >
                  {task.dueDate || '—'}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E5E7EB]">
                      <div
                        className="h-full rounded-full bg-[#2563EB]"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-[#737373]">
                      {progress}%
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center justify-end">
                    <TaskActionMenu
                      task={task}
                      onOpenDetails={onOpenDetails}
                      onEdit={onEdit}
                      onPin={onPin}
                      onDuplicate={onDuplicate}
                      onArchive={onArchive}
                      onDelete={onDelete}
                    />
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
