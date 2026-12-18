import { useState } from 'react'
import { Target, Plus, CheckCircle2, Trash2, Pencil } from 'lucide-react'
import DashboardLayout from '../layouts/DashboardLayout'
import { usePlanIt } from '../context/PlanItContext'
import { useToast } from '../context/ToastContext'
import { TODAY_ISO } from '../data/demoData'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'

export default function GoalsPage() {
  const { goals, tasks, dashboardPrefs, addGoal, updateGoal, deleteGoal } =
    usePlanIt()
  const { showToast } = useToast()

  const [modalOpen, setModalOpen] = useState(false)
  const [editingGoal, setEditingGoal] = useState(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [targetDate, setTargetDate] = useState(TODAY_ISO)

  const openNewGoal = () => {
    setEditingGoal(null)
    setTitle('')
    setDescription('')
    setTargetDate(TODAY_ISO)
    setModalOpen(true)
  }

  const openEditGoal = (g) => {
    setEditingGoal(g)
    setTitle(g.title)
    setDescription(g.description || '')
    setTargetDate(g.targetDate || TODAY_ISO)
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) return
    if (editingGoal) {
      await updateGoal(editingGoal.id, {
        title: title.trim(),
        description: description.trim(),
        targetDate,
      })
      showToast({ title: 'Goal updated', type: 'success' })
    } else {
      await addGoal({
        title: title.trim(),
        description: description.trim(),
        targetDate,
      })
      showToast({ title: 'Goal created', type: 'success' })
    }
    setModalOpen(false)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#171717] dark:text-slate-100">
              Personal Goals
            </h1>
            <p className="text-sm text-[#737373] dark:text-slate-400">
              Connect your daily tasks to meaningful milestones. Daily target:{' '}
              <strong>{dashboardPrefs.dailyTaskTarget} tasks</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={openNewGoal}
            className="inline-flex items-center gap-1.5 self-start rounded-2xl bg-[#1677EF] px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#1266D4] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create Goal
          </button>
        </div>

        {goals.length === 0 ? (
          <EmptyState
            icon={Target}
            title="No personal goals yet"
            description="Create a goal to link tasks and track long-term milestones."
            actionLabel="Create Your First Goal"
            onAction={openNewGoal}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {goals.map((goal) => {
              const linked = tasks.filter(
                (t) => !t.archived && t.goalId === goal.id
              )
              const completedLinked = linked.filter((t) => t.completed).length
              const milestones = goal.milestones || []
              const doneMilestones = milestones.filter((m) => m.done).length

              const progress = goal.completed
                ? 100
                : linked.length > 0
                ? Math.round((completedLinked / linked.length) * 100)
                : milestones.length > 0
                ? Math.round((doneMilestones / milestones.length) * 100)
                : 0

              return (
                <div
                  key={goal.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`rounded-lg px-2.5 py-0.5 text-[11px] font-semibold ${
                          goal.completed
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'bg-[#1677EF]/10 text-[#1677EF]'
                        }`}
                      >
                        {goal.completed ? 'Completed' : 'Active Goal'}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditGoal(goal)}
                          aria-label="Edit goal"
                          className="rounded-lg p-1.5 text-[#737373] hover:bg-[#FAFAFA] dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteGoal(goal.id)
                            showToast({ title: 'Goal deleted', type: 'info' })
                          }}
                          aria-label="Delete goal"
                          className="rounded-lg p-1.5 text-[#737373] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <h2 className="mt-3 text-base font-bold text-[#171717] dark:text-slate-100">
                      {goal.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#737373] dark:text-slate-400">
                      {goal.description || 'Personal milestone'}
                    </p>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#525252] dark:text-slate-400">
                        {linked.length} linked tasks &bull; Due {goal.targetDate}
                      </span>
                      <span className="text-[#1677EF]">{progress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB] dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#1677EF] to-[#20C4E8] transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateGoal(goal.id, { completed: !goal.completed })
                      }
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] py-2 text-xs font-semibold text-[#171717] transition hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#1677EF]" />
                      {goal.completed ? 'Reopen Goal' : 'Mark Goal Complete'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingGoal ? 'Edit Personal Goal' : 'Create Personal Goal'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Goal Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Read 12 Books This Year"
              className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2.5 text-sm outline-none focus:border-[#1677EF] dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full resize-none rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2.5 text-sm outline-none dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Target Date
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2.5 text-sm outline-none dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingGoal ? 'Save Goal' : 'Create Goal'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  )
}
