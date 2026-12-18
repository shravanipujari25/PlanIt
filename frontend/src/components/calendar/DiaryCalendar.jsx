import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion } from 'motion/react'
import { Plus, CalendarDays } from 'lucide-react'
import { usePlanIt } from '../../context/PlanItContext'
import { useToast } from '../../context/ToastContext'
import { TODAY_ISO } from '../../data/demoData'
import { getMonthTheme } from '../../config/calendarThemes'
import * as diaryService from '../../services/diaryService'
import NotebookLayout from './NotebookLayout'
import MonthlyCalendar from './MonthlyCalendar'
import WeeklyPlanner from './WeeklyPlanner'
import DailyDiaryPage from './DailyDiaryPage'
import ConfirmDialog from '../ui/ConfirmDialog'

export default function DiaryCalendar({
  onCreateTask,
  onEditTask,
  onOpenDetails,
}) {
  const {
    user,
    tasks,
    workspaces,
    toggleTask,
    updateTask,
    duplicateTask,
    deleteTask,
    restoreTask,
  } = usePlanIt()
  const { showToast } = useToast()

  const [view, setView] = useState('month') // 'month' | 'week' | 'day'
  const [cursorDate, setCursorDate] = useState(() => new Date())
  const [selectedDateISO, setSelectedDateISO] = useState(TODAY_ISO)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const theme = useMemo(
    () => getMonthTheme(cursorDate.getMonth()),
    [cursorDate]
  )

  const activeMonth = useMemo(
    () =>
      `${cursorDate.getFullYear()}-${String(cursorDate.getMonth() + 1).padStart(2, '0')}`,
    [cursorDate]
  )

  // Private per-user diary state (moods, journals, stickers)
  const [moods, setMoods] = useState({})
  const [journals, setJournals] = useState({})
  const [stickers, setStickers] = useState({})

  useEffect(() => {
    setMoods({})
    setJournals({})
    setStickers({})
  }, [user?.id])

  useEffect(() => {
    if (!user?.id) return
    let mounted = true
    diaryService
      .fetchDiaryByMonth(activeMonth)
      .then((entries) => {
        if (!mounted) return
        setMoods((prev) => {
          const next = { ...prev }
          for (const item of entries) {
            if (item.mood) next[item.entryDate] = item.mood
            else delete next[item.entryDate]
          }
          return next
        })
        setStickers((prev) => {
          const next = { ...prev }
          for (const item of entries) {
            if (Array.isArray(item.stickers) && item.stickers.length > 0) {
              next[item.entryDate] = item.stickers
            } else {
              delete next[item.entryDate]
            }
          }
          return next
        })
      })
      .catch(() => {
        // Keep existing state on transient error
      })
    return () => {
      mounted = false
    }
  }, [user?.id, activeMonth])

  useEffect(() => {
    if (!user?.id || !selectedDateISO) return
    let mounted = true
    diaryService
      .fetchDiaryByDate(selectedDateISO)
      .then((entry) => {
        if (!mounted) return
        setJournals((prev) => {
          const next = { ...prev }
          if (entry && entry.content) {
            next[selectedDateISO] = {
              text: entry.content,
              updatedAt: entry.updatedAt,
            }
          } else {
            delete next[selectedDateISO]
          }
          return next
        })
        if (entry) {
          setMoods((prev) => {
            const next = { ...prev }
            if (entry.mood) next[selectedDateISO] = entry.mood
            else delete next[selectedDateISO]
            return next
          })
          setStickers((prev) => {
            const next = { ...prev }
            if (Array.isArray(entry.stickers) && entry.stickers.length > 0) {
              next[selectedDateISO] = entry.stickers
            } else {
              delete next[selectedDateISO]
            }
            return next
          })
        }
      })
      .catch(() => {
        // Keep existing state on transient error
      })
    return () => {
      mounted = false
    }
  }, [user?.id, selectedDateISO])

  // Personal tasks only (keep private & separate from team projects)
  const personalTasks = useMemo(
    () => tasks.filter((t) => !t.archived && !t.projectId),
    [tasks]
  )

  const selectedDayTasks = useMemo(
    () => personalTasks.filter((t) => t.dueDate === selectedDateISO),
    [personalTasks, selectedDateISO]
  )

  const handleSelectDate = (iso) => {
    setSelectedDateISO(iso)
    setCursorDate(new Date(`${iso}T00:00:00`))
  }

  const handleToday = () => {
    setSelectedDateISO(TODAY_ISO)
    setCursorDate(new Date())
  }

  const handleReschedule = async (taskId, nextDateISO) => {
    try {
      await updateTask(taskId, { dueDate: nextDateISO })
      showToast({ title: `Moved to ${nextDateISO}`, type: 'success' })
    } catch {
      showToast({ title: 'Could not reschedule task.', type: 'error' })
    }
  }

  const handleSelectMood = async (moodId) => {
    const res = await diaryService.saveMood(user?.id, selectedDateISO, moodId)
    if (res.ok) {
      setMoods((prev) => {
        const next = { ...prev }
        if (res.entry?.mood) next[selectedDateISO] = res.entry.mood
        else delete next[selectedDateISO]
        return next
      })
    } else {
      showToast({ title: 'Could not save mood.', type: 'error' })
    }
  }

  const handleSaveJournal = useCallback(
    async (dateISO, text) => {
      const res = await diaryService.saveJournalEntry(user?.id, dateISO, text)
      if (res.ok) {
        setJournals((prev) => {
          const next = { ...prev }
          if (res.entry?.content) {
            next[dateISO] = {
              text: res.entry.content,
              updatedAt: res.entry.updatedAt,
            }
          } else {
            delete next[dateISO]
          }
          return next
        })
      } else {
        showToast({ title: 'Could not save diary note.', type: 'error' })
      }
    },
    [user?.id, showToast]
  )

  const handleDeleteJournal = useCallback(
    async (dateISO) => {
      const res = await diaryService.deleteJournalEntry(user?.id, dateISO)
      if (res.ok) {
        setJournals((prev) => {
          const next = { ...prev }
          delete next[dateISO]
          return next
        })
      } else {
        showToast({ title: 'Could not clear diary note.', type: 'error' })
      }
    },
    [user?.id, showToast]
  )

  const handleAddSticker = async (stickerId) => {
    const current = stickers[selectedDateISO] || []
    const next = [...current, stickerId].slice(0, 5)
    const res = await diaryService.saveDateStickers(
      user?.id,
      selectedDateISO,
      next
    )
    if (res.ok) {
      setStickers((prev) => ({
        ...prev,
        [selectedDateISO]: res.entry?.stickers || next,
      }))
    } else {
      showToast({ title: 'Could not save sticker.', type: 'error' })
    }
  }

  const handleRemoveSticker = async (idx) => {
    const current = stickers[selectedDateISO] || []
    const next = current.filter((_, i) => i !== idx)
    const res = await diaryService.saveDateStickers(
      user?.id,
      selectedDateISO,
      next
    )
    if (res.ok) {
      setStickers((prev) => {
        const copy = { ...prev }
        const updated = res.entry?.stickers || next
        if (updated.length > 0) copy[selectedDateISO] = updated
        else delete copy[selectedDateISO]
        return copy
      })
    } else {
      showToast({ title: 'Could not remove sticker.', type: 'error' })
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    const copy = { ...deleteTarget }
    await deleteTask(deleteTarget.id)
    setDeleteTarget(null)
    showToast({
      title: 'Task deleted',
      type: 'info',
      actionLabel: 'Undo',
      onAction: () => restoreTask(copy),
    })
  }

  const leftPage =
    view === 'week' ? (
      <WeeklyPlanner
        selectedDateISO={selectedDateISO}
        onSelectDate={handleSelectDate}
        personalTasks={personalTasks}
        onDropTask={handleReschedule}
      />
    ) : (
      <MonthlyCalendar
        theme={theme}
        cursorDate={cursorDate}
        onChangeCursorDate={setCursorDate}
        selectedDateISO={selectedDateISO}
        onSelectDate={handleSelectDate}
        personalTasks={personalTasks}
        moods={moods}
        stickers={stickers}
        onDropTask={handleReschedule}
      />
    )

  const rightPage = (
    <DailyDiaryPage
      theme={theme}
      view={view}
      selectedDateISO={selectedDateISO}
      dayTasks={selectedDayTasks}
      workspaces={workspaces}
      mood={moods[selectedDateISO] || null}
      journalText={journals[selectedDateISO]?.text || ''}
      stickers={stickers[selectedDateISO] || []}
      onSelectMood={handleSelectMood}
      onSaveJournal={handleSaveJournal}
      onDeleteJournal={handleDeleteJournal}
      onAddSticker={handleAddSticker}
      onRemoveSticker={handleRemoveSticker}
      onCreateTask={onCreateTask}
      onToggleTask={(t) => toggleTask(t.id)}
      onOpenDetails={onOpenDetails}
      onEditTask={onEditTask}
      onPinTask={(t) => updateTask(t.id, { pinned: !t.pinned })}
      onDuplicateTask={(t) => {
        duplicateTask(t)
        showToast({ title: 'Task duplicated', type: 'info' })
      }}
      onArchiveTask={(t) => {
        updateTask(t.id, { archived: !t.archived })
        showToast({ title: 'Task archived', type: 'info' })
      }}
      onDeleteTask={setDeleteTarget}
      onRescheduleTask={handleReschedule}
    />
  )

  return (
    <div className="space-y-6">
      {/* Editorial Diary Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-[11px] font-extrabold tracking-widest text-[#2563EB] uppercase">
            One Day at a Time
          </span>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-[#171717] sm:text-4xl">
            My little{' '}
            <span className="relative inline-block">
              <span className="relative z-10">planner.</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 140 12"
                className="mt-0.5 h-2.5 w-32"
                fill="none"
              >
                <motion.path
                  d="M2 7C42 2 96 10 138 4"
                  stroke="#FDE047"
                  strokeWidth="6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.55 }}
                />
              </svg>
            </span>
          </h1>
          <p className="mt-1 text-xs font-medium text-[#737373] sm:text-sm">
            A little planning makes room for big things.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Notebook-Tab View Switcher */}
          <div className="flex rounded-2xl border-2 border-[#171717] bg-white p-1">
            {[
              { id: 'month', label: 'Month' },
              { id: 'week', label: 'Week' },
              { id: 'day', label: 'Day' },
            ].map((tab) => {
              const active = view === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setView(tab.id)}
                  className={`relative rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                    active ? 'text-[#171717]' : 'text-[#737373] hover:text-[#171717]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="diaryViewTab"
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                      style={{ backgroundColor: theme.secondaryColor }}
                      className="absolute inset-0 rounded-xl border border-[#171717]/20"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={handleToday}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-white px-4 py-2 text-xs font-extrabold text-[#171717] hover:bg-[#FDE047] cursor-pointer"
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Today
          </button>

          <button
            type="button"
            onClick={() => onCreateTask(selectedDateISO)}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#2563EB] px-4 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Make a plan
          </button>
        </div>
      </div>

      {/* Open Two-Page Notebook */}
      <NotebookLayout theme={theme} leftPage={leftPage} rightPage={rightPage} />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Making a little space?"
        taskTitle={deleteTarget?.title || ''}
        description="Deleting this task will permanently remove it from your workspace."
        confirmLabel="Delete Task"
        cancelLabel="Keep it"
      />
    </div>
  )
}
