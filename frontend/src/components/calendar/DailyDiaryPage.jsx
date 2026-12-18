import { format } from 'date-fns'
import { motion } from 'motion/react'
import { Plus } from 'lucide-react'
import { TODAY_ISO } from '../../data/demoData'
import DiaryPageTransition from './DiaryPageTransition'
import CalendarTaskCard from './CalendarTaskCard'
import DailySchedule from './DailySchedule'
import MoodTracker from './MoodTracker'
import JournalEditor from './JournalEditor'
import SeasonalStickerPicker from './SeasonalStickerPicker'
import { SeasonalEmptyStateSvg } from './SeasonalIllustrations'

export default function DailyDiaryPage({
  theme,
  view,
  selectedDateISO,
  dayTasks,
  workspaces,
  mood,
  journalText,
  stickers,
  onSelectMood,
  onSaveJournal,
  onDeleteJournal,
  onAddSticker,
  onRemoveSticker,
  onCreateTask,
  onToggleTask,
  onOpenDetails,
  onEditTask,
  onPinTask,
  onDuplicateTask,
  onArchiveTask,
  onDeleteTask,
  onRescheduleTask,
}) {
  const dateObj = new Date(`${selectedDateISO}T00:00:00`)
  const formattedDate = format(dateObj, 'EEEE, d MMMM')
  const isFuture = selectedDateISO > TODAY_ISO
  const monthIndex = theme?.monthIndex ?? dateObj.getMonth()

  const completedCount = dayTasks.filter((t) => t.completed).length
  const pct =
    dayTasks.length > 0 ? Math.round((completedCount / dayTasks.length) * 100) : 0
  const allCompleted = dayTasks.length > 0 && completedCount === dayTasks.length

  return (
    <DiaryPageTransition pageKey={selectedDateISO}>
      <div className="space-y-5">
        {/* Editorial Diary Header */}
        <div
          style={{ borderColor: theme?.borderColor || '#E5E2D4' }}
          className="flex flex-wrap items-start justify-between gap-3 border-b-2 pb-4"
        >
          <div>
            <p
              style={{
                fontFamily: 'var(--font-handwriting)',
                color: theme?.accentColor || '#2563EB',
              }}
              className="text-sm font-bold"
            >
              Dear diary...
            </p>
            <h2 className="mt-0.5 text-2xl font-black tracking-tight text-[#171717]">
              {formattedDate}
            </h2>
            <p className="text-xs font-medium text-[#737373]">
              {theme ? `${theme.monthName} — ${theme.themeName}` : 'A fresh little chapter.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onCreateTask(selectedDateISO)}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#2563EB] px-4 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add a little to-do
          </button>
        </div>

        {/* Seasonal Sticker Picker */}
        <SeasonalStickerPicker
          theme={theme}
          attachedStickers={stickers}
          onAddSticker={onAddSticker}
          onRemoveSticker={onRemoveSticker}
        />

        {/* Today's Little Plans / Day Schedule */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-extrabold tracking-wide text-[#171717] uppercase">
              Today&apos;s little plans
            </h3>
            {dayTasks.length > 0 && (
              <span className="text-xs font-black text-[#2563EB]">
                {completedCount}/{dayTasks.length} ({pct}%)
              </span>
            )}
          </div>

          {dayTasks.length > 0 && (
            <div className="mb-3 h-2.5 w-full overflow-hidden rounded-full border border-[#171717] bg-white">
              <motion.div
                className="h-full bg-[#2563EB]"
                initial={false}
                animate={{ width: `${pct}%` }}
                transition={{ type: 'spring', stiffness: 180, damping: 24 }}
              />
            </div>
          )}

          {/* Golden Achievement Sticker Banner when all tasks completed */}
          {allCompleted && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-3 flex items-center gap-2.5 rounded-2xl border-2 border-[#171717] bg-[#FDE047] px-4 py-2.5 text-xs font-black text-[#171717] shadow-[0_3px_0_#171717]"
            >
              <span className="text-base text-[#2563EB]">★</span>
              <span>
                Today deserves a gold star! A little victory worth remembering!
              </span>
            </motion.div>
          )}

          {dayTasks.length === 0 ? (
            <div
              style={{ borderColor: theme?.borderColor || '#E5E2D4' }}
              className="flex flex-col items-center rounded-2xl border-2 border-dashed bg-white/75 px-4 py-7 text-center"
            >
              <SeasonalEmptyStateSvg monthIndex={monthIndex} />
              <p className="text-sm font-black text-[#171717]">
                {isFuture
                  ? 'A little chapter waiting to be written.'
                  : theme?.emptyStateTitle || 'A little breathing room.'}
              </p>
              <p className="mt-1 text-xs font-medium text-[#737373]">
                {theme?.emptyStateSubtitle || 'No tasks scheduled for this date yet.'}
              </p>
            </div>
          ) : view === 'day' ? (
            <DailySchedule
              selectedDateISO={selectedDateISO}
              tasks={dayTasks}
              workspaces={workspaces}
              onToggle={onToggleTask}
              onOpenDetails={onOpenDetails}
              onEdit={onEditTask}
              onPin={onPinTask}
              onDuplicate={onDuplicateTask}
              onArchive={onArchiveTask}
              onDelete={onDeleteTask}
              onReschedule={onRescheduleTask}
            />
          ) : (
            <div className="space-y-2.5">
              {dayTasks.map((task) => (
                <CalendarTaskCard
                  key={task.id}
                  task={task}
                  workspace={workspaces.find((w) => w.id === task.workspaceId)}
                  onToggle={onToggleTask}
                  onOpenDetails={onOpenDetails}
                  onEdit={onEditTask}
                  onPin={onPinTask}
                  onDuplicate={onDuplicateTask}
                  onArchive={onArchiveTask}
                  onDelete={onDeleteTask}
                  onReschedule={onRescheduleTask}
                />
              ))}
            </div>
          )}
        </div>

        {/* Mood Tracker */}
        <MoodTracker selectedMood={mood} onSelectMood={onSelectMood} />

        {/* Personal Journal Editor */}
        <JournalEditor
          key={selectedDateISO}
          dateISO={selectedDateISO}
          initialText={journalText}
          onSave={onSaveJournal}
          onDelete={onDeleteJournal}
        />
      </div>
    </DiaryPageTransition>
  )
}
