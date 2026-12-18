import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { Plus, FolderKanban, Users, Calendar, ArrowRight, Mail, X } from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import Avatar from '../components/ui/Avatar'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import * as teamService from '../services/teamService'

const PROJECT_COLORS = ['#2563EB', '#16A34A', '#EA580C', '#9333EA', '#0D9488', '#DB2777']

export default function TeamProjectsPage() {
  const { currentUser, authStatus } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [creating, setCreating] = useState(false)

  const [form, setForm] = useState({
    name: '',
    description: '',
    color: '#2563EB',
    deadline: '',
  })

  const loadProjects = useCallback(async () => {
    if (authStatus !== 'authenticated' || !currentUser?.id) {
      setProjects([])
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    const res = await teamService.fetchTeamProjects()
    setLoading(false)
    if (res.ok && res.data?.projects) {
      setProjects(res.data.projects)
    } else {
      setError(res.message || 'Could not load team projects.')
    }
  }, [currentUser?.id])

  useEffect(() => {
    setProjects([])
    loadProjects()
  }, [loadProjects, currentUser?.avatarId, currentUser?.fullName])

  const myProjects = useMemo(
    () => projects.filter((p) => p.myRole === 'owner'),
    [projects]
  )
  const joinedProjects = useMemo(
    () => projects.filter((p) => p.myRole !== 'owner'),
    [projects]
  )

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || creating) return
    setCreating(true)
    const res = await teamService.createTeamProject({
      name: form.name.trim(),
      description: form.description.trim(),
      color: form.color,
      deadline: form.deadline || null,
    })
    setCreating(false)
    if (res.ok && res.data?.project) {
      setCreateOpen(false)
      setForm({ name: '', description: '', color: '#2563EB', deadline: '' })
      showToast({ title: 'Team project created!', type: 'success' })
      navigate(`/projects/${res.data.project.id}`)
    } else {
      showToast({ title: res.message || 'Failed to create project', type: 'error' })
    }
  }

  const renderProjectCard = (proj) => (
    <motion.div
      key={proj.id}
      whileHover={{ y: -3 }}
      onClick={() => navigate(`/projects/${proj.id}`)}
      className="cursor-pointer rounded-[26px] border-2 border-[#171717] bg-white p-5 shadow-[0_5px_0_#171717] transition"
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#171717] text-white"
          style={{ backgroundColor: proj.color || '#2563EB' }}
        >
          <FolderKanban className="h-5 w-5" />
        </div>
        <span className="rounded-full border border-[#171717] bg-[#FDE047] px-3 py-0.5 text-[11px] font-extrabold uppercase text-[#171717]">
          {proj.status}
        </span>
      </div>

      <h3 className="mt-4 break-words text-lg font-black text-[#171717]">{proj.name}</h3>
      <p className="mt-1 line-clamp-2 break-words text-xs font-medium text-neutral-600 min-h-[2rem]">
        {proj.description || 'No description provided.'}
      </p>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs font-bold text-[#171717]">
          <span>
            {proj.completedTasks} / {proj.totalTasks} tasks done
          </span>
          <span>{proj.progressPercentage}%</span>
        </div>
        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full border border-[#171717] bg-[#F5F5F0]">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${proj.progressPercentage}%`,
              backgroundColor: proj.color || '#2563EB',
            }}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3">
        <div className="flex -space-x-2">
          {(proj.members || []).slice(0, 4).map((m) => (
            <div key={m.id} title={m.fullName} className="rounded-full ring-2 ring-white">
              <Avatar
                avatarId={m.avatarId}
                alt={m.fullName}
                className="h-7 w-7 border border-[#171717]"
              />
            </div>
          ))}
          {(proj.members || []).length > 4 && (
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#171717] bg-[#F5F5F0] text-[10px] font-extrabold">
              +{proj.members.length - 4}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] font-bold text-neutral-500">
          {proj.pendingInvitationsCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[#2563EB]">
              <Mail className="h-3 w-3" />
              {proj.pendingInvitationsCount} pending
            </span>
          )}
          {proj.deadline && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {new Date(proj.deadline).toLocaleDateString()}
            </span>
          )}
          <ArrowRight className="h-4 w-4 text-[#171717]" />
        </div>
      </div>
    </motion.div>
  )

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#2563EB]">
              TEAM COLLABORATION
            </p>
            <h1 className="mt-1 text-3xl font-black tracking-tight text-[#171717] sm:text-4xl">
              Team Projects
            </h1>
            <p className="mt-1 text-sm font-semibold text-neutral-500">
              Collaborate on shared goals while keeping your personal workspace 100% private.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#171717] hover:-translate-y-0.5 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Project
          </button>
        </div>

        {error && (
          <div className="rounded-2xl border-2 border-[#171717] bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 animate-pulse rounded-[26px] bg-neutral-200/70" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-[32px] border-2 border-dashed border-[#171717] bg-white p-12 text-center">
            <Users className="mx-auto h-10 w-10 text-[#2563EB]" />
            <h2 className="mt-3 text-xl font-black text-[#171717]">
              No team projects yet
            </h2>
            <p className="mt-1 text-sm font-medium text-neutral-500">
              Create your first project or accept an email invitation from a teammate.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            <section className="space-y-4">
              <h2 className="text-lg font-black text-[#171717]">
                My Projects ({myProjects.length})
              </h2>
              {myProjects.length === 0 ? (
                <p className="text-sm font-medium text-neutral-500">
                  You haven&apos;t created any projects yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {myProjects.map(renderProjectCard)}
                </div>
              )}
            </section>

            <section className="space-y-4">
              <h2 className="text-lg font-black text-[#171717]">
                Joined Projects ({joinedProjects.length})
              </h2>
              {joinedProjects.length === 0 ? (
                <p className="text-sm font-medium text-neutral-500">
                  Projects you join via invitation will appear here.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {joinedProjects.map(renderProjectCard)}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      <AnimatePresence>
        {createOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
            <motion.form
              onSubmit={handleCreate}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-[28px] border-2 border-[#171717] bg-[#FFFEF5] p-5 sm:p-6 shadow-[0_8px_0_#171717] space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-[#171717]">Create Team Project</h2>
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-full border-2 border-[#171717] bg-white p-1.5 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div>
                <label className="text-xs font-extrabold uppercase text-neutral-600">
                  Project Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Launch Q1 Campaign"
                  className="mt-1 w-full rounded-2xl border-2 border-[#171717] bg-white px-4 py-2.5 text-sm font-semibold focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-extrabold uppercase text-neutral-600">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="What is this team working toward?"
                  className="mt-1 w-full rounded-2xl border-2 border-[#171717] bg-white px-4 py-2.5 text-sm font-medium focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-extrabold uppercase text-neutral-600">
                    Color
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {PROJECT_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setForm({ ...form, color: c })}
                        className={`h-7 w-7 rounded-full border-2 cursor-pointer ${
                          form.color === c ? 'border-[#171717] scale-110' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-extrabold uppercase text-neutral-600">
                    Deadline (Optional)
                  </label>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="mt-1 w-full rounded-2xl border-2 border-[#171717] bg-white px-3 py-2 text-xs font-semibold focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-full border-2 border-[#171717] bg-white px-4 py-2 text-xs font-extrabold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || !form.name.trim()}
                  className="rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] disabled:opacity-60 cursor-pointer"
                >
                  {creating ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </AppLayout>
  )
}
