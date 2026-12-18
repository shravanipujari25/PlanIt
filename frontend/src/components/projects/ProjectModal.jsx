import { useState } from 'react'
import { UserRound, UsersRound, Mail, Check } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { usePlanIt } from '../../context/PlanItContext'
import { useToast } from '../../context/ToastContext'
import { TODAY_ISO } from '../../data/demoData'
import {
  WORKSPACE_ICON_NAMES,
  WORKSPACE_COLORS,
  getWorkspaceIcon,
} from '../../utils/workspaceIcons'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ProjectModal({
  isOpen,
  onClose,
  initialProject = null,
}) {
  const { addProject, updateProject, sendInvitations } = usePlanIt()
  const { showToast } = useToast()
  const isEditing = Boolean(initialProject)

  const [type, setType] = useState(initialProject?.type || 'personal')
  const [name, setName] = useState(initialProject?.name || '')
  const [description, setDescription] = useState(
    initialProject?.description || ''
  )
  const [deadline, setDeadline] = useState(
    initialProject?.deadline || TODAY_ISO
  )
  const [color, setColor] = useState(initialProject?.color || '#1677EF')
  const [icon, setIcon] = useState(initialProject?.icon || 'Sparkles')

  // Optional team member invitation step
  const [inviteEmailsText, setInviteEmailsText] = useState('')
  const [inviteRole, setInviteRole] = useState('Member')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Project name is required.')
      return
    }

    const emails = inviteEmailsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    if (type === 'team' && emails.some((em) => !EMAIL_REGEX.test(em))) {
      setError('One or more invitation emails are invalid.')
      return
    }

    setError('')
    setIsSaving(true)
    try {
      if (isEditing) {
        await updateProject(initialProject.id, {
          name: name.trim(),
          description: description.trim(),
          deadline,
          color,
          icon,
        })
        showToast({ title: 'Project updated', type: 'success' })
      } else {
        const created = await addProject({
          name: name.trim(),
          description: description.trim(),
          type,
          deadline,
          color,
          icon,
        })

        if (type === 'team' && emails.length > 0) {
          await sendInvitations({
            projectId: created.id,
            projectName: created.name,
            emails,
            role: inviteRole,
            message: `You have been invited to collaborate on ${created.name}.`,
          })
          showToast({
            title: `Project created (${emails.length} invitation(s) queued)`,
            type: 'success',
          })
        } else {
          showToast({ title: 'Project created', type: 'success' })
        }
      }
      onClose()
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Project' : 'Create New Project'}
      description={
        isEditing
          ? 'Update your project details and appearance.'
          : 'Choose between a private personal project or a collaborative team project.'
      }
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Project Type Cards */}
        {!isEditing && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setType('personal')}
              className={`relative flex items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                type === 'personal'
                  ? 'border-[#1677EF] bg-[#1677EF]/5 ring-2 ring-[#1677EF]/15'
                  : 'border-[#E5E7EB] bg-[#FAFAFA] hover:bg-white dark:border-slate-700 dark:bg-slate-800/50'
              }`}
            >
              {type === 'personal' && (
                <span className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#1677EF] text-white">
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
              )}
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1677EF]/10 text-[#1677EF]">
                <UserRound className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#171717] dark:text-slate-100">
                  Personal Project
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#737373] dark:text-slate-400">
                  A private project containing your own tasks.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setType('team')}
              className={`relative flex items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                type === 'team'
                  ? 'border-[#1677EF] bg-[#1677EF]/5 ring-2 ring-[#1677EF]/15'
                  : 'border-[#E5E7EB] bg-[#FAFAFA] hover:bg-white dark:border-slate-700 dark:bg-slate-800/50'
              }`}
            >
              {type === 'team' && (
                <span className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#1677EF] text-white">
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
              )}
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#20C4E8]/15 text-[#0E9BB8]">
                <UsersRound className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#171717] dark:text-slate-100">
                  Team Project
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#737373] dark:text-slate-400">
                  A collaborative project where members work together.
                </p>
              </div>
            </button>
          </div>
        )}

        {/* Name & Description */}
        <div>
          <label
            htmlFor="project-name"
            className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200"
          >
            Project Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="project-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (error) setError('')
            }}
            placeholder="e.g., Website Launch 2026"
            className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2.5 text-sm font-medium text-[#171717] outline-none focus:border-[#1677EF] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        <div>
          <label
            htmlFor="project-desc"
            className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200"
          >
            Description
          </label>
          <textarea
            id="project-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Briefly describe the project goal..."
            className="w-full resize-none rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2.5 text-sm text-[#171717] outline-none focus:border-[#1677EF] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        {/* Deadline + Color */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="project-deadline"
              className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200"
            >
              Project Deadline
            </label>
            <input
              id="project-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2.5 text-xs font-semibold text-[#171717] outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200">
              Project Color
            </label>
            <div className="flex flex-wrap gap-2 pt-1">
              {WORKSPACE_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Select color ${c}`}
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
        </div>

        {/* Project Icon */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-slate-200">
            Project Icon
          </label>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {WORKSPACE_ICON_NAMES.map((iconName) => {
              const Icon = getWorkspaceIcon(iconName)
              const active = icon === iconName
              return (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => setIcon(iconName)}
                  className={`flex h-9 items-center justify-center rounded-xl border transition cursor-pointer ${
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

        {/* Optional Member Invitation Step for New Team Projects */}
        {!isEditing && type === 'team' && (
          <div className="space-y-3 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center gap-2 text-xs font-bold text-[#171717] dark:text-slate-100">
              <Mail className="h-4 w-4 text-[#1677EF]" />
              <span>Optional: Invite Team Members</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                value={inviteEmailsText}
                onChange={(e) => setInviteEmailsText(e.target.value)}
                placeholder="teammate@example.com, ..."
                className="sm:col-span-2 rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs outline-none focus:border-[#1677EF] dark:border-slate-700 dark:bg-slate-800"
              />
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
                className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="Member">Member</option>
                <option value="Editor">Editor</option>
                <option value="Owner">Owner</option>
              </select>
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="text-xs font-medium text-rose-500">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse justify-end gap-2.5 border-t border-[#E5E7EB] pt-4 sm:flex-row dark:border-slate-800">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={isSaving}>
            {isEditing ? 'Save Changes' : 'Create Project'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
