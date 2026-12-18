import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  LayoutDashboard,
  ListTodo,
  CalendarDays,
  Timer,
  ChartNoAxesCombined,
  Bell,
  UserRound,
  LogOut,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Users,
} from 'lucide-react'
import Logo from '../Logo'
import { usePlanIt } from '../../context/PlanItContext'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { getAvatarById } from '../../constants/avatars'
import Avatar from '../ui/Avatar'
import { getFocusStorageKey } from '../../hooks/useFocusTimer'

function readIsFocusActive(userId) {
  try {
    const raw = localStorage.getItem(getFocusStorageKey(userId))
    if (!raw) return false
    const parsed = JSON.parse(raw)
    return parsed?.status === 'running' || parsed?.status === 'break_running'
  } catch {
    return false
  }
}

export default function DashboardSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onCreateTask,
  onOpenNotifications,
}) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, stats } = usePlanIt()
  const { logout } = useAuth()
  const { unreadCount } = useNotifications()
  const avatar = getAvatarById(user.avatarId)
  const [focusActive, setFocusActive] = useState(() => readIsFocusActive(user.id))

  useEffect(() => {
    const sync = () => setFocusActive(readIsFocusActive(user.id))
    window.addEventListener('planit-focus-state-changed', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('planit-focus-state-changed', sync)
      window.removeEventListener('storage', sync)
    }
  }, [user.id])

  const WORKSPACE_NAV = [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
    {
      label: 'My Tasks',
      to: '/tasks',
      icon: ListTodo,
      badge: stats.pendingCount > 0 ? stats.pendingCount : null,
    },
    { label: 'Calendar', to: '/calendar', icon: CalendarDays },
    { label: 'Focus Room', to: '/focus', icon: Timer },
    { label: 'Analytics', to: '/analytics', icon: ChartNoAxesCombined },
    { label: 'Team Projects', to: '/projects', icon: Users },
  ]

  const renderContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed

    return (
      <div className="flex h-full flex-col justify-between bg-white px-3 py-4 text-[#171717]">
        {/* Top: Logo + Create Task + Workspace Nav */}
        <div className="space-y-4 overflow-y-auto pr-0.5">
          <div className="flex items-center justify-between px-1.5">
            <Link
              to="/dashboard"
              onClick={onCloseMobile}
              className="rounded-xl focus-visible:outline-2 focus-visible:outline-[#2563EB]"
            >
              <Logo
                size="sm"
                showText={!isCollapsed}
                textClassName="text-lg font-extrabold tracking-tight text-[#171717]"
              />
            </Link>

            {isMobile ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation"
                className="flex h-8 w-8 items-center justify-center rounded-xl text-[#737373] hover:bg-[#F5F5F0] cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleCollapse}
                title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden h-8 w-8 items-center justify-center rounded-xl text-[#737373] transition-colors hover:bg-[#F5F5F0] hover:text-[#171717] lg:flex cursor-pointer"
              >
                {isCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>
            )}
          </div>

          {/* Prominent Create Task Button */}
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              onCloseMobile?.()
              onCreateTask()
            }}
            title={isCollapsed ? 'Create Task' : undefined}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#171717] bg-[#2563EB] py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] transition hover:bg-[#1D4ED8] cursor-pointer ${
              isCollapsed ? 'px-0' : 'px-4'
            }`}
          >
            <Plus className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span>Create Task</span>}
          </motion.button>

          {/* Workspace Navigation */}
          <nav aria-label="Workspace navigation" className="space-y-1">
            {WORKSPACE_NAV.map((item) => {
              const Icon = item.icon
              const active =
                location.pathname === item.to ||
                (item.to === '/projects' &&
                  location.pathname.startsWith('/projects'))
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onCloseMobile}
                  title={isCollapsed ? item.label : undefined}
                  className={`relative flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-bold transition-colors ${
                    active ? 'text-[#2563EB]' : 'text-[#525252] hover:text-[#171717]'
                  } ${isCollapsed ? 'justify-center px-2' : ''}`}
                >
                  {active && (
                    <motion.span
                      layoutId={isMobile ? 'sidebarActiveMobile' : 'sidebarActiveDesktop'}
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-[#2563EB]/10"
                    />
                  )}

                  <span className="relative z-10 flex items-center gap-3 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </span>

                  {!isCollapsed && item.badge !== null && item.badge !== undefined && (
                    <span className="relative z-10 rounded-full bg-[#F5F5F0] px-2 py-0.5 text-[10px] font-extrabold text-[#171717]">
                      {item.badge}
                    </span>
                  )}

                  {item.to === '/focus' && focusActive && (
                    <span
                      title="Brewing in progress"
                      className="relative z-10 h-2 w-2 shrink-0 rounded-full bg-[#2142C5] animate-pulse"
                    />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Account Navigation */}
          <div className="border-t border-[#E5E7EB] pt-3 space-y-1">
            {!isCollapsed && (
              <p className="px-3 pb-1 text-[10px] font-extrabold tracking-wider text-[#A3A3A3] uppercase">
                Account
              </p>
            )}

            <Link
              to="/notifications"
              onClick={onCloseMobile}
              title={isCollapsed ? 'Notifications' : undefined}
              className={`relative flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition ${
                location.pathname === '/notifications' || location.pathname === '/inbox'
                  ? 'bg-[#2563EB]/10 text-[#2563EB]'
                  : 'text-[#525252] hover:bg-[#F5F5F0] hover:text-[#171717]'
              } ${isCollapsed ? 'justify-center px-2' : ''}`}
            >
              <span className="flex items-center gap-3">
                <Bell className="h-4 w-4 shrink-0" />
                {!isCollapsed && <span>Notifications</span>}
              </span>
              {!isCollapsed && unreadCount > 0 && (
                <span className="rounded-full bg-[#2563EB] px-2 py-0.5 text-[10px] font-extrabold text-white">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>

            <Link
              to="/profile"
              onClick={onCloseMobile}
              title={isCollapsed ? 'My Profile' : undefined}
              className={`relative flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-bold transition ${
                location.pathname === '/profile'
                  ? 'bg-[#2563EB]/10 text-[#2563EB]'
                  : 'text-[#525252] hover:bg-[#F5F5F0] hover:text-[#171717]'
              } ${isCollapsed ? 'justify-center px-2' : ''}`}
            >
              <UserRound className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span>My Profile</span>}
            </Link>

            <button
              type="button"
              onClick={async () => {
                onCloseMobile?.()
                await logout()
                navigate('/signin', { replace: true })
              }}
              title={isCollapsed ? 'Log Out' : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 cursor-pointer ${
                isCollapsed ? 'justify-center px-2' : ''
              }`}
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span>Log Out</span>}
            </button>
          </div>
        </div>

        {/* Bottom: Motivational Illustrated Note + Authenticated User */}
        <div className="space-y-3 pt-3">
          {!isCollapsed && (
            <div className="rounded-2xl border-2 border-[#171717] bg-[#FDE047] p-3 shadow-[0_3px_0_#171717]">
              <div className="flex items-center gap-2.5">
                <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" fill="none">
                  <path
                    d="M16 3L19.5 11.5L28.5 12.5L21.5 18.5L23.5 27.5L16 22.8L8.5 27.5L10.5 18.5L3.5 12.5L12.5 11.5L16 3Z"
                    fill="#FFFFFF"
                    stroke="#171717"
                    strokeWidth="2.5"
                  />
                </svg>
                <p className="text-[11px] leading-snug font-extrabold text-[#171717]">
                  Progress, not perfection.
                </p>
              </div>
            </div>
          )}

          <Link
            to="/profile"
            onClick={onCloseMobile}
            className={`flex items-center gap-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F5F5F0] p-2 transition hover:border-[#171717] ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <Avatar
              avatarId={user.avatarId}
              alt={user.fullName}
              className="h-8 w-8 border border-[#171717]"
              rounded="rounded-xl"
            />
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-[#171717]">
                  {user.fullName}
                </p>
                <p className="truncate text-[10px] font-semibold text-[#737373]">
                  {avatar.name}
                </p>
              </div>
            )}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <aside
        className={`hidden shrink-0 border-r border-[#E5E7EB] bg-white transition-all duration-200 md:block ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderContent(false)}</div>
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-[#171717]/40 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative z-10 h-full w-72 border-r border-[#E5E7EB] bg-white shadow-2xl"
            >
              {renderContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
