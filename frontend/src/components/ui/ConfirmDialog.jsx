import { useState } from 'react'
import { motion } from 'motion/react'
import Modal from './Modal'

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Making a little space?',
  taskTitle = '',
  description = 'Deleting this item will permanently remove it from your workspace.',
  confirmLabel = 'Delete Task',
  cancelLabel = 'Keep it',
  loading = false,
}) {
  const [crumpling, setCrumpling] = useState(false)

  const handleDeleteClick = () => {
    if (crumpling || loading) return
    setCrumpling(true)
    setTimeout(() => {
      setCrumpling(false)
      onConfirm?.()
    }, 520)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-md">
      <div className="flex flex-col items-center text-center">
        {/* Animated Sticky Note -> Crumpled Paper Ball -> Paper Bin */}
        <div className="relative mb-3 flex h-36 w-full flex-col items-center justify-end overflow-hidden rounded-3xl border-2 border-[#171717] bg-[#F5F5F0] pb-3">
          {/* Small Sticky Note with Exact Task Title */}
          {taskTitle && (
            <motion.div
              animate={
                crumpling
                  ? {
                      y: 52,
                      scale: 0.25,
                      rotate: 220,
                      borderRadius: '999px',
                      opacity: 0,
                    }
                  : { y: 0, scale: 1, rotate: -2, opacity: 1 }
              }
              transition={{ duration: 0.45, ease: 'easeIn' }}
              className="mb-2 max-w-[200px] truncate rounded-xl border-2 border-[#171717] bg-[#FDE047] px-3 py-1.5 text-xs font-extrabold text-[#171717] shadow-[0_3px_0_#171717]"
            >
              {taskTitle}
            </motion.div>
          )}

          {/* Original Animated Paper-Bin SVG */}
          <motion.svg
            animate={crumpling ? { scale: [1, 1.08, 1] } : undefined}
            transition={{ duration: 0.35, delay: 0.2 }}
            viewBox="0 0 80 76"
            className="h-16 w-16"
            fill="none"
            role="img"
            aria-label="Paper bin illustration"
          >
            {/* Lid */}
            <motion.g
              animate={crumpling ? { rotate: -18, y: -4 } : { rotate: 0, y: 0 }}
              style={{ transformOrigin: '14px 18px' }}
            >
              <rect x="14" y="14" width="52" height="8" rx="4" fill="#2563EB" stroke="#171717" strokeWidth="3.5" />
              <rect x="32" y="8" width="16" height="6" rx="3" fill="#FDE047" stroke="#171717" strokeWidth="3" />
            </motion.g>
            {/* Bin Body */}
            <path
              d="M20 22H60L55 68H25L20 22Z"
              fill="#FFFFFF"
              stroke="#171717"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <line x1="32" y1="32" x2="34" y2="58" stroke="#171717" strokeWidth="3" strokeLinecap="round" />
            <line x1="40" y1="32" x2="40" y2="58" stroke="#171717" strokeWidth="3" strokeLinecap="round" />
            <line x1="48" y1="32" x2="46" y2="58" stroke="#171717" strokeWidth="3" strokeLinecap="round" />
          </motion.svg>
        </div>

        <h3 className="text-xl font-black text-[#171717]">{title}</h3>
        <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#737373] sm:text-sm">
          {description}
        </p>

        <div className="mt-6 flex w-full flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onClose}
            disabled={loading || crumpling}
            className="rounded-full border-2 border-[#171717] bg-white px-6 py-2.5 text-xs font-extrabold text-[#171717] transition hover:bg-[#F5F5F0] sm:min-w-[120px] cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleDeleteClick}
            disabled={loading || crumpling}
            className="rounded-full border-2 border-[#171717] bg-rose-600 px-6 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] transition hover:bg-rose-700 disabled:opacity-60 sm:min-w-[120px] cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
