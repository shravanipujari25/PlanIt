import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { MoreVertical } from 'lucide-react'

const MENU_WIDTH = 156
const MENU_EST_HEIGHT = 232
const CLOSE_EVENT = 'planit:close-task-menus'

export default function TaskActionMenu({
  task,
  onOpenDetails,
  onEdit,
  onPin,
  onDuplicate,
  onArchive,
  onDelete,
}) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0, openUpward: false })
  const buttonRef = useRef(null)
  const menuRef = useRef(null)

  const updatePosition = useCallback(() => {
    const btn = buttonRef.current
    if (!btn) return
    const rect = btn.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const spaceAbove = rect.top
    const openUpward =
      spaceBelow < MENU_EST_HEIGHT + 12 && spaceAbove > spaceBelow

    const top = openUpward
      ? Math.max(8, rect.top - MENU_EST_HEIGHT - 6)
      : Math.min(window.innerHeight - MENU_EST_HEIGHT - 8, rect.bottom + 6)

    const rawLeft = rect.right - MENU_WIDTH
    const left = Math.max(
      8,
      Math.min(rawLeft, window.innerWidth - MENU_WIDTH - 8)
    )

    setCoords({ top, left, openUpward })
  }, [])

  const handleToggle = (e) => {
    e.stopPropagation()
    if (open) {
      setOpen(false)
      return
    }
    // Close any other open task menu across the page
    window.dispatchEvent(new CustomEvent(CLOSE_EVENT, { detail: task.id }))
    updatePosition()
    setOpen(true)
  }

  useEffect(() => {
    const handleOtherMenu = (e) => {
      if (e.detail !== task.id) setOpen(false)
    }
    window.addEventListener(CLOSE_EVENT, handleOtherMenu)
    return () => window.removeEventListener(CLOSE_EVENT, handleOtherMenu)
  }, [task.id])

  useEffect(() => {
    if (!open) return

    const handleOutside = (e) => {
      if (
        buttonRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return
      }
      setOpen(false)
    }

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }

    const handleScrollOrResize = () => {
      updatePosition()
    }

    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('touchstart', handleOutside)
    window.addEventListener('keydown', handleEscape)
    window.addEventListener('scroll', handleScrollOrResize, true)
    window.addEventListener('resize', handleScrollOrResize)

    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('touchstart', handleOutside)
      window.removeEventListener('keydown', handleEscape)
      window.removeEventListener('scroll', handleScrollOrResize, true)
      window.removeEventListener('resize', handleScrollOrResize)
    }
  }, [open, updatePosition])

  const runAction = (fn) => (e) => {
    e.stopPropagation()
    setOpen(false)
    fn?.(task)
  }

  const menuPortal =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={menuRef}
                role="menu"
                aria-label={`Actions for ${task.title}`}
                initial={{
                  opacity: 0,
                  scale: 0.95,
                  y: coords.openUpward ? 6 : -6,
                }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  scale: 0.95,
                  y: coords.openUpward ? 6 : -6,
                }}
                transition={{ duration: 0.14 }}
                style={{
                  position: 'fixed',
                  top: coords.top,
                  left: coords.left,
                  width: MENU_WIDTH,
                  zIndex: 55,
                }}
                className="rounded-2xl border-2 border-[#171717] bg-white p-1.5 shadow-[0_6px_0_#171717]"
              >
                {onOpenDetails && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={runAction(onOpenDetails)}
                    className="block w-full rounded-xl px-3 py-2 text-left text-xs font-bold text-[#171717] hover:bg-[#F5F5F0] cursor-pointer"
                  >
                    View details
                  </button>
                )}
                {onEdit && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={runAction(onEdit)}
                    className="block w-full rounded-xl px-3 py-2 text-left text-xs font-bold text-[#171717] hover:bg-[#F5F5F0] cursor-pointer"
                  >
                    Edit
                  </button>
                )}
                {onPin && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={runAction(onPin)}
                    className="block w-full rounded-xl px-3 py-2 text-left text-xs font-bold text-[#171717] hover:bg-[#F5F5F0] cursor-pointer"
                  >
                    {task.pinned ? 'Unpin' : 'Pin'}
                  </button>
                )}
                {onDuplicate && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={runAction(onDuplicate)}
                    className="block w-full rounded-xl px-3 py-2 text-left text-xs font-bold text-[#171717] hover:bg-[#F5F5F0] cursor-pointer"
                  >
                    Duplicate
                  </button>
                )}
                {onArchive && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={runAction(onArchive)}
                    className="block w-full rounded-xl px-3 py-2 text-left text-xs font-bold text-[#171717] hover:bg-[#F5F5F0] cursor-pointer"
                  >
                    {task.archived ? 'Restore' : 'Archive'}
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={runAction(onDelete)}
                    className="block w-full rounded-xl px-3 py-2 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    Delete
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        onPointerDown={(e) => e.stopPropagation()}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Actions for ${task.title}`}
        className={`flex h-8 w-8 items-center justify-center rounded-xl transition cursor-pointer ${
          open
            ? 'bg-[#FDE047] text-[#171717]'
            : 'text-[#737373] hover:bg-[#F5F5F0] hover:text-[#171717]'
        }`}
      >
        <MoreVertical className="h-4 w-4" />
      </button>
      {menuPortal}
    </>
  )
}
