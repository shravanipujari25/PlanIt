import { useState, useEffect, useRef } from 'react'
import DashboardSidebar from '../components/dashboard/DashboardSidebar'
import DashboardNavbar from '../components/dashboard/DashboardNavbar'
import TaskFormModal from '../components/tasks/TaskFormModal'
import TaskDetailsDrawer from '../components/tasks/TaskDetailsDrawer'
import NotificationDrawer from '../components/notifications/NotificationDrawer'
import ProjectModal from '../components/projects/ProjectModal'
import { usePlanIt } from '../context/PlanItContext'
import { useToast } from '../context/ToastContext'

export default function AppLayout({ children }) {
  const { tasks, lastGardenReward } = usePlanIt()
  const { showToast } = useToast()
  const shownRewardRef = useRef(null)

  useEffect(() => {
    if (!lastGardenReward || shownRewardRef.current === lastGardenReward.id) return
    shownRewardRef.current = lastGardenReward.id
    if (lastGardenReward.unlockedMilestone) {
      showToast({
        title: `Look what you've grown! Unlocked: ${lastGardenReward.unlockedMilestone.title}`,
        type: 'success',
      })
    } else {
      showToast({
        title: 'Another little seed of progress! (+10 XP)',
        type: 'success',
      })
    }
  }, [lastGardenReward, showToast])
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  // Global Task Create/Edit Modal state
  const [taskModalOpen, setTaskModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [defaultTaskDate, setDefaultTaskDate] = useState(undefined)
  const [defaultProjectId, setDefaultProjectId] = useState('')

  // Global Task Details Drawer state
  const [selectedTaskId, setSelectedTaskId] = useState(null)

  // Project Modal state
  const [projectModalOpen, setProjectModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState(null)

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) || null

  const openCreateTask = (dateStr, projectId = '') => {
    setEditingTask(null)
    setDefaultTaskDate(dateStr)
    setDefaultProjectId(projectId)
    setTaskModalOpen(true)
  }

  const openEditTask = (task) => {
    setEditingTask(task)
    setDefaultTaskDate(undefined)
    setDefaultProjectId(task?.projectId || '')
    setTaskModalOpen(true)
  }

  const openTaskDetails = (taskOrId) => {
    const id = typeof taskOrId === 'string' ? taskOrId : taskOrId?.id
    if (id) setSelectedTaskId(id)
  }

  const openProjectModal = (project = null) => {
    setEditingProject(project)
    setProjectModalOpen(true)
  }

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-[#F5F5F0] text-[#171717]">
      <DashboardSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((p) => !p)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onCreateTask={() => openCreateTask()}
        onOpenNotifications={() => setNotificationsOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardNavbar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenNotifications={() => setNotificationsOpen(true)}
        />

        <main className="min-w-0 flex-1 px-3 py-5 sm:px-6 sm:py-6 lg:px-8">
          <div className="mx-auto max-w-[1320px] min-w-0">
            {typeof children === 'function'
              ? children({
                  openCreateTask,
                  openEditTask,
                  openTaskDetails,
                  openProjectModal,
                })
              : children}
          </div>
        </main>
      </div>

      <TaskFormModal
        key={
          editingTask
            ? editingTask.id
            : `new-${taskModalOpen}-${defaultTaskDate || ''}-${defaultProjectId}`
        }
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        initialTask={editingTask}
        defaultDate={defaultTaskDate}
        defaultProjectId={defaultProjectId}
      />

      <TaskDetailsDrawer
        task={selectedTask}
        isOpen={Boolean(selectedTask)}
        onClose={() => setSelectedTaskId(null)}
        onEdit={openEditTask}
      />

      <NotificationDrawer
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        onOpenTask={openTaskDetails}
      />

      <ProjectModal
        key={editingProject ? editingProject.id : `proj-new-${projectModalOpen}`}
        isOpen={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        initialProject={editingProject}
      />
    </div>
  )
}
