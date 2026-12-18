import { motion } from 'motion/react'
import { Plus } from 'lucide-react'

const COPY = {
  search: {
    title: 'Nothing hiding here!',
    desc: 'Try a different keyword or clear your active filters.',
    color: '#2563EB',
  },
  pending: {
    title: 'Look at you, all caught up!',
    desc: 'Every pending mission has been conquered.',
    color: '#34D399',
  },
  overdue: {
    title: 'Smooth sailing!',
    desc: 'Zero overdue tasks. Your schedule is right on track.',
    color: '#FDE047',
  },
  today_done: {
    title: 'Mission accomplished!',
    desc: 'You completed every task scheduled for today.',
    color: '#2563EB',
  },
  archived: {
    title: 'Nothing tucked away yet.',
    desc: 'Archived missions will appear neatly in this folder.',
    color: '#E5E7EB',
  },
  default: {
    title: 'Your adventure starts with a little plan.',
    desc: 'Create your first mission and build momentum.',
    color: '#FDE047',
  },
}

export default function EmptyStateIllustration({
  variant = 'default',
  onAction,
  actionLabel = 'New Task',
}) {
  const info = COPY[variant] || COPY.default

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#171717]/25 bg-white px-6 py-12 text-center"
    >
      {/* Distinct Original SVG Illustration per Variant */}
      <svg
        viewBox="0 0 110 90"
        className="mb-4 h-20 w-24"
        fill="none"
        role="img"
        aria-label={info.title}
      >
        {variant === 'search' ? (
          <>
            <circle cx="46" cy="42" r="24" fill="#EFF6FF" stroke="#171717" strokeWidth="4" />
            <line x1="64" y1="60" x2="84" y2="78" stroke="#171717" strokeWidth="6" strokeLinecap="round" />
            <circle cx="40" cy="40" r="3" fill="#171717" />
            <circle cx="52" cy="40" r="3" fill="#171717" />
          </>
        ) : variant === 'archived' ? (
          <>
            <path d="M16 26H42L48 34H94V74H16V26Z" fill="#FDE047" stroke="#171717" strokeWidth="4" strokeLinejoin="round" />
            <circle cx="46" cy="52" r="3" fill="#171717" />
            <circle cx="64" cy="52" r="3" fill="#171717" />
            <path d="M49 60C53 64 57 64 61 60" stroke="#171717" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : variant === 'overdue' ? (
          <>
            <path d="M20 62C36 52 74 52 90 62" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
            <path d="M36 56L54 22L72 56H36Z" fill="#FDE047" stroke="#171717" strokeWidth="4" strokeLinejoin="round" />
          </>
        ) : (
          <>
            <path
              d="M55 8L64 30L88 33L70 49L75 73L55 61L35 73L40 49L22 33L46 30L55 8Z"
              fill={info.color}
              stroke="#171717"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <circle cx="47" cy="42" r="3.5" fill="#171717" />
            <circle cx="63" cy="42" r="3.5" fill="#171717" />
            <path d="M48 51C52 55 58 55 62 51" stroke="#171717" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
      </svg>

      <h3 className="text-base font-black text-[#171717]">{info.title}</h3>
      <p className="mt-1 max-w-xs text-xs font-medium text-[#737373]">
        {info.desc}
      </p>

      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] hover:bg-[#1D4ED8] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          {actionLabel}
        </button>
      )}
    </motion.div>
  )
}
