import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { format } from 'date-fns'
import { AnimatePresence, motion } from 'motion/react'
import {
  CalendarDays,
  Bell,
  ChevronDown,
  Menu,
  UserRound,
  LogOut,
  Clock,
  Coffee,
  Sprout,
  Users,
  ShieldCheck,
  CheckCheck,
  ArrowRight,
} from 'lucide-react'
import { usePlanIt } from '../../context/PlanItContext'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import Avatar from '../ui/Avatar'

function getCategoryMeta(category) {
  switch (category) {
    case 'tasks':
      return { icon: Clock, bg: 'bg-[#FDE047]', color: 'text-[#171717]' }
    case 'calendar':
      return { icon: CalendarDays, bg: 'bg-sky-100', color: 'text-sky-700' }
    case 'focus':
      return { icon: Coffee, bg: 'bg-amber-100', color: 'text-amber-800' }
    case 'garden':
      return { icon: Sprout, bg: 'bg-emerald-100', color: 'text-emerald-700' }
    case 'teams':
      return { icon: Users, bg: 'bg-blue-100', color: 'text-[#2563EB]' }
    case 'security':
      return { icon: ShieldCheck, bg: 'bg-rose-100', color: 'text-rose-700' }
    default:
      return { icon: Bell, bg: 'bg-neutral-100', color: 'text-[#171717]' }
  }
}

function formatRelativeTime(iso) {
  if (!iso) return ''
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000))
  if (diffSec < 60) return 'Just now'
  const mins = Math.floor(diffSec / 60)
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString()
}

export default function DashboardNavbar({ onOpenMobileMenu }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = usePlanIt()
  const { logout } = useAuth()
  const { notifications, unreadCount, markAsRead, markAllAsRead } =
    useNotifications()

  const [profileOpen, setProfileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [bellRingKey, setBellRingKey] = useState(0)
  const [dropdownStyle, setDropdownStyle] = useState({
    top: 64,
    right: 12,
    left: 12,
    maxHeight: '75dvh',
  })

  const profileRef = useRef(null)
  const bellBtnRef = useRef(null)
  const dropdownRef = useRef(null)
  const prevUnreadRef = useRef(unreadCount)

  const todayFormatted = format(new Date(), 'EEEE, MMMM d, yyyy')
  const latestFive = notifications.slice(0, 5)

  // Subtle bell animation when unread count increases
  useEffect(() => {
    if (unreadCount > prevUnreadRef.current) {
      setBellRingKey((k) => k + 1)
    }
    prevUnreadRef.current = unreadCount
  }, [unreadCount])

  // Close dropdowns on route navigation
  useEffect(() => {
    setNotifOpen(false)
    setProfileOpen(false)
  }, [location.pathname])

  const updateDropdownPosition = useCallback(() => {
    if (!bellBtnRef.current) return
    const rect = bellBtnRef.current.getBoundingClientRect()
    const viewportW = window.innerWidth
    const viewportH = window.innerHeight
    const top = Math.min(rect.bottom + 10, Math.max(16, viewportH - 180))
    const maxHeight = `${Math.max(220, viewportH - top - 16)}px`

    if (viewportW < 640) {
      // Full-width inset on mobile so left/right edges never clip
      setDropdownStyle({
        top,
        left: 12,
        right: 12,
        width: 'auto',
        maxHeight,
      })
    } else {
      const dropdownW = 360
      const desiredRight = Math.max(16, viewportW - rect.right)
      const clampedRight = Math.min(desiredRight, Math.max(16, viewportW - dropdownW - 16))
      setDropdownStyle({
        top,
        left: 'auto',
        right: clampedRight,
        width: `${dropdownW}px`,
        maxHeight,
      })
    }
  }, [])

  useEffect(() => {
    if (!notifOpen) return undefined
    updateDropdownPosition()
    window.addEventListener('resize', updateDropdownPosition)
    window.addEventListener('scroll', updateDropdownPosition, true)
    return () => {
      window.removeEventListener('resize', updateDropdownPosition)
      window.removeEventListener('scroll', updateDropdownPosition, true)
    }
  }, [notifOpen, updateDropdownPosition])

  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
      if (
        notifOpen &&
        bellBtnRef.current &&
        !bellBtnRef.current.contains(e.target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target)
      ) {
        setNotifOpen(false)
      }
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setNotifOpen(false)
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [notifOpen])

  const handleNotificationClick = async (item) => {
    if (!item.isRead) {
      await markAsRead(item.id)
    }
    setNotifOpen(false)
    if (item.actionPath && item.actionPath.startsWith('/')) {
      navigate(item.actionPath)
    }
  }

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
            ref={bellBtnRef}
            type="button"
            onClick={() => {
              setProfileOpen(false)
              setNotifOpen((prev) => !prev)
            }}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#171717] bg-[#F5F5F0] text-[#171717] transition hover:bg-white cursor-pointer"
          >
            <motion.div
              key={bellRingKey}
              initial={bellRingKey > 0 ? { rotate: -14 } : false}
              animate={{ rotate: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 14 }}
            >
              <Bell className="h-4 w-4" />
            </motion.div>
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-[18px] items-center justify-center rounded-full border border-[#171717] bg-[#2563EB] px-1 text-[10px] font-extrabold text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen(false)
                setProfileOpen((p) => !p)
              }}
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
                  <Link
                    to="/notifications"
                    onClick={() => setProfileOpen(false)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#171717] hover:bg-[#F5F5F0]"
                  >
                    <Bell className="h-3.5 w-3.5 text-[#2563EB]" />
                    Notifications
                  </Link>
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

      {/* Floating Notification Dropdown via Portal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                ref={dropdownRef}
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.16 }}
                style={{
                  position: 'fixed',
                  top: `${dropdownStyle.top}px`,
                  left:
                    dropdownStyle.left === 'auto'
                      ? 'auto'
                      : `${dropdownStyle.left}px`,
                  right: `${dropdownStyle.right}px`,
                  width: dropdownStyle.width,
                  maxHeight: dropdownStyle.maxHeight,
                }}
                className="z-50 flex flex-col overflow-hidden rounded-[24px] border-2 border-[#171717] bg-white shadow-[0_7px_0_#171717]"
              >
                {/* Dropdown Header */}
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b-2 border-[#171717] bg-[#FFFEF5] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-[#171717]">
                      Notifications
                    </h3>
                    {unreadCount > 0 && (
                      <span className="rounded-full border border-[#171717] bg-[#FDE047] px-2 py-0.5 text-[10px] font-extrabold text-[#171717]">
                        {unreadCount > 99 ? '99+' : unreadCount} unread
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllAsRead()}
                      className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>

                {/* Latest 5 Notifications */}
                <div className="min-h-0 flex-1 overflow-y-auto divide-y divide-neutral-100">
                  {latestFive.length === 0 ? (
                    <div className="px-5 py-8 text-center">
                      <Bell className="mx-auto h-7 w-7 text-[#2563EB]" />
                      <p className="mt-2 text-sm font-extrabold text-[#171717]">
                        You&apos;re all caught up!
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-neutral-500">
                        New reminders and updates will appear here.
                      </p>
                    </div>
                  ) : (
                    latestFive.map((item) => {
                      const meta = getCategoryMeta(item.category)
                      const Icon = meta.icon
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleNotificationClick(item)}
                          className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-[#F5F5F0] cursor-pointer ${
                            item.isRead ? 'bg-white' : 'bg-blue-50/40'
                          }`}
                        >
                          <div
                            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#171717] ${meta.bg} ${meta.color}`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="break-words text-xs font-extrabold text-[#171717]">
                                {item.title}
                              </p>
                              {!item.isRead && (
                                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#2563EB]" />
                              )}
                            </div>
                            <p className="mt-0.5 line-clamp-2 break-words text-[11px] font-medium text-neutral-600">
                              {item.message}
                            </p>
                            <p className="mt-1 text-[10px] font-bold text-neutral-400">
                              {formatRelativeTime(item.createdAt)}
                            </p>
                          </div>
                        </button>
                      )
                    })
                  )}
                </div>

                {/* Footer */}
                <div className="shrink-0 border-t-2 border-[#171717] bg-[#FFFEF5] px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false)
                      navigate('/notifications')
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#FDE047] py-1.5 text-xs font-extrabold text-[#171717] hover:bg-[#2563EB] hover:text-white transition cursor-pointer"
                  >
                    View all notifications
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </header>
  )
}
