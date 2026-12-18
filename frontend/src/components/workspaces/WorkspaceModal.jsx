import { useState } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { usePlanIt } from '../../context/PlanItContext'
import { useToast } from '../../context/ToastContext'
import {
  WORKSPACE_ICON_NAMES,
  WORKSPACE_COLORS,
  getWorkspaceIcon,
} from '../../utils/workspaceIcons'

export default function WorkspaceModal({
  isOpen,
  onClose,
  initialWorkspace = null,
}) {
  const { workspaces, addWorkspace, updateWorkspace, deleteWorkspace } =
    usePlanIt()
  const { showToast } = useToast()
  const isEditing = Boolean(initialWorkspace)

  const [name, setName] = useState(initialWorkspace?.name || '')
  const [icon, setIcon] = useState(initialWorkspace?.icon || 'Folder')
  const [color, setColor] = useState(initialWorkspace?.color || '#1677EF')
  const [goalTarget, setGoalTarget] = useState(
    initialWorkspace?.goalTarget || 5
  )
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [moveTargetId, setMoveTargetId] = useState('')

  const otherWorkspaces = workspaces.filter(
    (w) => w.id !== initialWorkspace?.id
  )

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Workspace name is required.')
      return
    }

    if (isEditing) {
      await updateWorkspace(initialWorkspace.id, {
        name: name.trim(),
        icon,
        color,
        goalTarget: Number(goalTarget) || 5,
      })
      showToast({ title: 'Workspace updated', type: 'success' })
    } else {
      await addWorkspace({
        name: name.trim(),
        icon,
        color,
        goalTarget: Number(goalTarget) || 5,
      })
      showToast({ title: 'Workspace created', type: 'success' })
    }
    onClose()
  }

  const handleDelete = async () => {
    await deleteWorkspace(initialWorkspace.id, moveTargetId || null)
    showToast({ title: 'Workspace deleted', type: 'info' })
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Workspace' : 'Create Workspace'}
      description="Organize your personal tasks into dedicated focus areas."
      maxWidth="max-w-md"
    >
      {confirmDelete ? (
        <div className="space-y-4">
          <p className="text-sm text-[#525252] dark:text-slate-300">
            What would you like to do with tasks currently inside{' '}
            <strong>{initialWorkspace.name}</strong>?
          </p>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200">
              Move tasks to
            </label>
            <select
              value={moveTargetId}
              onChange={(e) => setMoveTargetId(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2.5 text-xs font-medium text-[#171717] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="">Leave uncategorized</option>
              {otherWorkspaces.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setConfirmDelete(false)}
            >
              Back
            </Button>
            <button
              type="button"
              onClick={handleDelete}
              className="rounded-2xl bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
            >
              Delete Workspace
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200">
              Workspace Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (error) setError('')
              }}
              placeholder="e.g., Reading, Side Project"
              className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2.5 text-sm text-[#171717] outline-none focus:border-[#1677EF] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            {error && (
              <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200">
              Icon
            </label>
            <div className="grid grid-cols-5 gap-2">
              {WORKSPACE_ICON_NAMES.map((iconName) => {
                const Icon = getWorkspaceIcon(iconName)
                const active = icon === iconName
                return (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => setIcon(iconName)}
                    className={`flex h-10 items-center justify-center rounded-xl border transition cursor-pointer ${
                      active
                        ? 'border-[#1677EF] bg-[#1677EF]/10 text-[#1677EF]'
                        : 'border-[#E5E7EB] bg-[#FAFAFA] text-[#525252] hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200">
              Color
            </label>
            <div className="flex flex-wrap gap-2.5">
              {WORKSPACE_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Color ${c}`}
                  className={`h-7 w-7 rounded-full transition-transform cursor-pointer ${
                    color === c
                      ? 'scale-110 ring-2 ring-[#1677EF] ring-offset-2 dark:ring-offset-slate-900'
                      : ''
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200">
              Weekly Task Goal
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={goalTarget}
              onChange={(e) => setGoalTarget(e.target.value)}
              className="w-28 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2 text-xs font-semibold text-[#171717] outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-4 dark:border-slate-800">
            {isEditing ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
              >
                Delete workspace
              </button>
            ) : (
              <span />
            )}

            <div className="flex gap-2">
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                {isEditing ? 'Save' : 'Create'}
              </Button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  )
}
