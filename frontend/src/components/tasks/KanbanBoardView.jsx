import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
} from '@dnd-kit/core'
import { CalendarDays } from 'lucide-react'
import TaskActionMenu from './TaskActionMenu'
import { getTaskProgress } from '../../context/PlanItContext'

const NOTE_ACCENT = {
  Low: 'bg-[#DCFCE7]',
  Medium: 'bg-[#FFF9C4]',
  High: 'bg-[#DBEAFE]',
}

function StickyNoteCard({
  task,
  workspace,
  onOpenDetails,
  onEdit,
  onPin,
  onDuplicate,
  onArchive,
  onDelete,
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: task.id })

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onOpenDetails(task)}
      className={`relative cursor-grab rounded-2xl border-2 border-[#171717] p-3.5 transition active:cursor-grabbing ${
        NOTE_ACCENT[task.priority] || 'bg-white'
      } ${
        isDragging
          ? 'z-30 rotate-2 scale-105 shadow-[0_12px_24px_rgba(23,23,23,0.2)]'
          : 'shadow-[0_4px_0_#171717] hover:-translate-y-0.5'
      }`}
    >
      {/* Decorative Masking Tape */}
      <div
        aria-hidden="true"
        className="mx-auto -mt-5 mb-2 h-3 w-12 rounded-xs border border-[#171717] bg-white/90"
      />

      <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold">
        <span className="rounded-md border border-[#171717] bg-white px-2 py-0.5">
          {task.priority}
        </span>
        <div className="flex items-center gap-1">
          {task.dueDate && (
            <span className="inline-flex items-center gap-1 text-[#525252]">
              <CalendarDays className="h-3 w-3" />
              {task.dueDate}
            </span>
          )}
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
      </div>

      <p
        className={`mt-2 text-xs font-extrabold text-[#171717] ${
          task.completed ? 'line-through opacity-60' : ''
        }`}
      >
        {task.title}
      </p>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        {workspace ? (
          <span className="text-[10px] font-bold text-[#525252]">
            {workspace.name}
          </span>
        ) : (
          <span />
        )}
        <span className="text-[10px] font-black text-[#2563EB]">
          {getTaskProgress(task)}%
        </span>
      </div>
    </div>
  )
}

function BoardColumn({
  id,
  title,
  badgeColor,
  tasks,
  workspaces,
  onOpenDetails,
  onEdit,
  onPin,
  onDuplicate,
  onArchive,
  onDelete,
}) {
  const { setNodeRef, isOver } = useDroppable({ id })

  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[300px] flex-col rounded-3xl border-2 p-4 transition ${
        isOver
          ? 'border-[#2563EB] bg-[#EFF6FF]'
          : 'border-[#E5E7EB] bg-white'
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${badgeColor}`} />
          <h3 className="text-xs font-black tracking-wide text-[#171717] uppercase">
            {title}
          </h3>
        </div>
        <span className="rounded-full bg-[#F5F5F0] px-2.5 py-0.5 text-[11px] font-extrabold text-[#171717]">
          {tasks.length}
        </span>
      </div>

      <div className="space-y-3">
        {tasks.map((task) => (
          <StickyNoteCard
            key={task.id}
            task={task}
            workspace={workspaces.find((w) => w.id === task.workspaceId)}
            onOpenDetails={onOpenDetails}
            onEdit={onEdit}
            onPin={onPin}
            onDuplicate={onDuplicate}
            onArchive={onArchive}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  )
}

export default function KanbanBoardView({
  tasks,
  workspaces,
  onMoveStatus,
  onOpenDetails,
  onEdit,
  onPin,
  onDuplicate,
  onArchive,
  onDelete,
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

  const handleDragEnd = (event) => {
    const { active, over } = event
    if (!over) return
    onMoveStatus(active.id, over.id)
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <BoardColumn
          id="pending"
          title="To Do"
          badgeColor="bg-[#171717]"
          tasks={tasks.filter(
            (t) => !t.completed && t.status !== 'in_progress'
          )}
          workspaces={workspaces}
          onOpenDetails={onOpenDetails}
          onEdit={onEdit}
          onPin={onPin}
          onDuplicate={onDuplicate}
          onArchive={onArchive}
          onDelete={onDelete}
        />
        <BoardColumn
          id="in_progress"
          title="In Progress"
          badgeColor="bg-[#FDE047]"
          tasks={tasks.filter(
            (t) => !t.completed && t.status === 'in_progress'
          )}
          workspaces={workspaces}
          onOpenDetails={onOpenDetails}
          onEdit={onEdit}
          onPin={onPin}
          onDuplicate={onDuplicate}
          onArchive={onArchive}
          onDelete={onDelete}
        />
        <BoardColumn
          id="completed"
          title="Completed"
          badgeColor="bg-emerald-500"
          tasks={tasks.filter((t) => t.completed)}
          workspaces={workspaces}
          onOpenDetails={onOpenDetails}
          onEdit={onEdit}
          onPin={onPin}
          onDuplicate={onDuplicate}
          onArchive={onArchive}
          onDelete={onDelete}
        />
      </div>
    </DndContext>
  )
}
