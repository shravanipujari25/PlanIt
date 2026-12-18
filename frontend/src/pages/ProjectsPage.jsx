import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Plus, CalendarDays, UsersRound, UserRound, FolderKanban } from 'lucide-react'
import DashboardLayout from '../layouts/DashboardLayout'
import { usePlanIt } from '../context/PlanItContext'
import { getWorkspaceIcon } from '../utils/workspaceIcons'
import { getAvatarById } from '../constants/avatars'
import EmptyState from '../components/ui/EmptyState'

export default function ProjectsPage() {
  const { projects, tasks } = usePlanIt()
  const [filter, setFilter] = useState('all') // 'all' | 'team' | 'personal'

  const filteredProjects = useMemo(() => {
    if (filter === 'all') return projects
    return projects.filter((p) => p.type === filter)
  }, [projects, filter])

  return (
    <DashboardLayout>
      {({ openProjectModal }) => (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#171717] dark:text-slate-100">
                Projects
              </h1>
              <p className="text-sm text-[#737373] dark:text-slate-400">
                Organize private personal projects and collaborative team sprints.
              </p>
            </div>

            <button
              type="button"
              onClick={() => openProjectModal(null)}
              className="inline-flex items-center gap-1.5 self-start rounded-2xl bg-[#1677EF] px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#1266D4] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              New Project
            </button>
          </div>

          <div className="flex gap-1.5 rounded-2xl border border-[#E5E7EB] bg-white p-2 w-fit dark:border-slate-800 dark:bg-slate-900">
            {[
              { id: 'all', label: 'All Projects' },
              { id: 'team', label: 'Team Projects' },
              { id: 'personal', label: 'Personal Projects' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#1677EF]/10 text-[#1677EF]'
                    : 'text-[#525252] hover:bg-[#FAFAFA] dark:text-slate-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {filteredProjects.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="No projects yet"
              description="Create a personal or team project to get started."
              actionLabel="Create Project"
              onAction={() => openProjectModal(null)}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project) => {
                const Icon = getWorkspaceIcon(project.icon)
                const projectTasks = tasks.filter(
                  (t) => !t.archived && t.projectId === project.id
                )
                const completed = projectTasks.filter((t) => t.completed).length
                const pct =
                  projectTasks.length > 0
                    ? Math.round((completed / projectTasks.length) * 100)
                    : 0

                return (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    className="group flex flex-col justify-between rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className="flex h-11 w-11 items-center justify-center rounded-2xl"
                          style={{
                            backgroundColor: `${project.color}18`,
                            color: project.color,
                          }}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            project.type === 'team'
                              ? 'bg-[#20C4E8]/15 text-[#0E9BB8] dark:text-cyan-300'
                              : 'bg-[#F3F4F6] text-[#525252] dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {project.type === 'team' ? (
                            <UsersRound className="h-3 w-3" />
                          ) : (
                            <UserRound className="h-3 w-3" />
                          )}
                          {project.type === 'team' ? 'Team' : 'Personal'}
                        </span>
                      </div>

                      <h2 className="mt-4 text-base font-bold text-[#171717] group-hover:text-[#1677EF] dark:text-slate-100">
                        {project.name}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#737373] dark:text-slate-400">
                        {project.description || 'No description provided.'}
                      </p>
                    </div>

                    <div className="mt-5 space-y-3">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="inline-flex items-center gap-1 text-[#737373]">
                          <CalendarDays className="h-3.5 w-3.5" />
                          Due {project.deadline}
                        </span>
                        <span className="text-[#1677EF]">{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB] dark:bg-slate-800">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: project.color,
                          }}
                        />
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex -space-x-2">
                          {(project.members || []).slice(0, 4).map((m) => {
                            const av = getAvatarById(m.avatarId)
                            return (
                              <div
                                key={m.userId}
                                title={`${m.fullName} (${m.role})`}
                                className={`relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border-2 border-white text-xs dark:border-slate-900 ${av.pastelBg}`}
                              >
                                <img
                                  src={av.image}
                                  alt={m.fullName}
                                  className="h-full w-full object-cover"
                                />
                                <span aria-hidden="true" className="absolute text-xs">
                                  {av.emoji}
                                </span>
                              </div>
                            )
                          })}
                        </div>
                        <span className="text-[11px] font-medium text-[#737373]">
                          {completed}/{projectTasks.length} tasks
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  )
}
