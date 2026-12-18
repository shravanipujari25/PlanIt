import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { X, GripVertical, RotateCcw } from 'lucide-react'
import { usePlanIt } from '../../context/PlanItContext'

function SortableWidgetRow({ widget, onToggle }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 transition ${
        isDragging
          ? 'z-10 border-[#1677EF] bg-white shadow-lg dark:bg-slate-800'
          : 'border-[#E5E7EB] bg-[#FAFAFA] dark:border-slate-800 dark:bg-slate-800/60'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Reorder ${widget.label}`}
          className="cursor-grab text-[#A3A3A3] hover:text-[#171717] active:cursor-grabbing dark:hover:text-white"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <span className="text-xs font-semibold text-[#171717] dark:text-slate-100">
          {widget.label}
        </span>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={widget.visible}
        aria-label={`Toggle ${widget.label}`}
        onClick={() => onToggle(widget.id)}
        className={`relative h-5 w-9 rounded-full transition-colors cursor-pointer ${
          widget.visible ? 'bg-[#1677EF]' : 'bg-[#D4D4D8] dark:bg-slate-700'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow-2xs transition-transform ${
            widget.visible ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}

export default function CustomizeDrawer({ isOpen, onClose }) {
  const { dashboardPrefs, updateDashboardPrefs, resetDashboardPrefs } =
    usePlanIt()

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  const handleToggle = (id) => {
    const next = dashboardPrefs.widgets.map((w) =>
      w.id === id ? { ...w, visible: !w.visible } : w
    )
    updateDashboardPrefs({ widgets: next })
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = dashboardPrefs.widgets.findIndex((w) => w.id === active.id)
    const newIndex = dashboardPrefs.widgets.findIndex((w) => w.id === over.id)
    if (oldIndex !== -1 && newIndex !== -1) {
      updateDashboardPrefs({
        widgets: arrayMove(dashboardPrefs.widgets, oldIndex, newIndex),
      })
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Customize dashboard"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0F172A]/30 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-[#E5E7EB] bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4 dark:border-slate-800">
              <div>
                <h2 className="text-base font-bold text-[#171717] dark:text-slate-100">
                  Customize Dashboard
                </h2>
                <p className="text-xs text-[#737373] dark:text-slate-400">
                  Show, hide, or drag widgets to reorder.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close customize drawer"
                className="flex h-8 w-8 items-center justify-center rounded-xl text-[#737373] hover:bg-[#F3F4F6] dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-5">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={dashboardPrefs.widgets.map((w) => w.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {dashboardPrefs.widgets.map((widget) => (
                    <SortableWidgetRow
                      key={widget.id}
                      widget={widget}
                      onToggle={handleToggle}
                    />
                  ))}
                </SortableContext>
              </DndContext>
            </div>

            <div className="border-t border-[#E5E7EB] p-4 dark:border-slate-800">
              <button
                type="button"
                onClick={resetDashboardPrefs}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] py-2.5 text-xs font-semibold text-[#171717] transition hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset to Default Layout
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
