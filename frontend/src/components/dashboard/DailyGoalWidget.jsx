import { useState } from 'react'
import { Target, Pencil } from 'lucide-react'
import { usePlanIt } from '../../context/PlanItContext'
import Modal from '../ui/Modal'
import Button from '../ui/Button'

export default function DailyGoalWidget() {
  const { stats, dashboardPrefs, updateDashboardPrefs } = usePlanIt()
  const [modalOpen, setModalOpen] = useState(false)
  const [targetInput, setTargetInput] = useState(
    dashboardPrefs.dailyTaskTarget || 6
  )

  const target = dashboardPrefs.dailyTaskTarget || 6
  const completed = stats.completedTodayCount
  const pct = target > 0 ? Math.min(100, Math.round((completed / target) * 100)) : 0

  const message =
    pct >= 100
      ? `${completed} of ${target} tasks completed. Daily goal achieved!`
      : `${completed} of ${target} tasks completed. Keep going!`

  const handleSaveTarget = (e) => {
    e.preventDefault()
    const parsed = Math.max(1, Math.min(50, Number(targetInput) || 6))
    updateDashboardPrefs({ dailyTaskTarget: parsed })
    setModalOpen(false)
  }

  return (
    <>
      <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1677EF]/10 text-[#1677EF]">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#171717] dark:text-slate-100">
                  Daily Goal
                </h2>
                <span className="rounded-full bg-[#1677EF]/10 px-2.5 py-0.5 text-xs font-bold text-[#1677EF]">
                  {pct}%
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#737373] dark:text-slate-400">
                {message}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setTargetInput(target)
              setModalOpen(true)
            }}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2 text-xs font-semibold text-[#171717] transition hover:bg-white sm:self-auto dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5 text-[#1677EF]" />
            Edit Target
          </button>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#E5E7EB] dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#1677EF] to-[#20C4E8] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Edit Daily Goal Target"
        description="Choose how many tasks you aim to complete each day."
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleSaveTarget} className="space-y-4">
          <div>
            <label
              htmlFor="daily-target-input"
              className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200"
            >
              Daily Task Target
            </label>
            <input
              id="daily-target-input"
              type="number"
              min="1"
              max="50"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2.5 text-sm font-bold text-[#171717] outline-none focus:border-[#1677EF] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Target
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
