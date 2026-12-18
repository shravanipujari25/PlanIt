import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { AnimatePresence, motion } from 'motion/react'
import {
  CalendarDays,
  Bell,
  ChevronDown,
  Menu,
  UserRound,
  LogOut,
} from 'lucide-react'
import { usePlanIt } from '../../context/PlanItContext'
import { useAuth } from '../../context/AuthContext'
import Avatar from '../ui/Avatar'

export default function DashboardNavbar({
  onOpenMobileMenu,
  onOpenNotifications,
}) {
  const navigate = useNavigate()
  const { user, stats } = usePlanIt()
  const { logout } = useAuth()
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef(null)

  const todayFormatted = format(new Date(), 'EEEE, MMMM d, yyyy')

  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white/90 backdrop-blur-md">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu + Current Date */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#171717] bg-[#FDE047] text-[#171717] md:hidden cursor-pointer"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>

          <div className="flex items-center gap-2 text-xs font-bold text-[#525252] sm:text-sm">
            <CalendarDays className="h-4 w-4 text-[#2563EB]" />
            <span>{todayFormatted}</span>
          </div>
        </div>

        {/* Right: Notification Bell + User Avatar & Profile Dropdown */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Open notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F5F5F0] text-[#171717] transition hover:border-[#171717] hover:bg-white cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {stats.unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-extrabold text-white">
                {stats.unreadNotificationsCount}
              </span>
            )}
          </button>

          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((p) => !p)}
              aria-expanded={profileOpen}
              className="flex items-center gap-2 rounded-2xl border border-[#E5E7EB] bg-[#F5F5F0] py-1 pr-2.5 pl-1 transition hover:border-[#171717] hover:bg-white cursor-pointer"
            >
              <Avatar
                avatarId={user.avatarId}
                alt={user.fullName}
                className="h-7 w-7 border border-[#171717]"
                rounded="rounded-xl"
              />
              <span className="hidden text-xs font-bold text-[#171717] sm:inline">
                {user.fullName}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[#737373]" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-48 overflow-hidden rounded-2xl border-2 border-[#171717] bg-white p-1.5 shadow-[0_6px_0_#171717]"
                >
                  <Link
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#171717] hover:bg-[#F5F5F0]"
                  >
                    <UserRound className="h-3.5 w-3.5 text-[#2563EB]" />
                    My Profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      onOpenNotifications()
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#171717] hover:bg-[#F5F5F0] cursor-pointer"
                  >
                    <Bell className="h-3.5 w-3.5 text-[#2563EB]" />
                    Notifications
                  </button>
                  <div className="my-1 border-t border-[#E5E7EB]" />
                  <button
                    type="button"
                    onClick={async () => {
                      setProfileOpen(false)
                      await logout()
                      navigate('/signin', { replace: true })
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Log Out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  )
}
