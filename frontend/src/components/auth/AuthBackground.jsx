import { useState } from 'react'
import { motion } from 'motion/react'
import {
  Check,
  CheckCircle2,
  Circle,
  Timer,
  CalendarDays,
  BookOpen,
} from 'lucide-react'
import Logo from '../Logo'

const LAPTOP_TASKS = [
  { title: 'Review morning priorities', done: true },
  { title: 'Deep focus session (25m)', done: true },
  { title: 'Prepare weekly goals', done: false },
]

export default function AuthBackground() {
  const [parallax, setParallax] = useState({ x: 0, y: 0 })

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setParallax({ x: nx, y: ny })
  }

  const handleMouseLeave = () => {
    setParallax({ x: 0, y: 0 })
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-hidden="true"
      className="bg-dots-pattern relative flex h-full w-full items-center justify-center overflow-hidden rounded-[28px] border border-[#E5E7EB]/90 p-6 shadow-[0_20px_60px_-24px_rgba(15,23,42,0.08)] lg:rounded-[36px] lg:p-10"
    >
      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-[#1677EF]/10 via-[#20C4E8]/10 to-transparent blur-3xl" />

      {/* Workspace Composition */}
      <div className="relative flex h-full max-h-[600px] w-full max-w-[580px] items-center justify-center">
        {/* Top-Left: Yellow Sticky Note + Layered Cards + Blue Checkmark */}
        <motion.div
          initial={{ opacity: 0, x: -20, y: -12 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          style={{
            transform: `translate3d(${parallax.x * -14}px, ${parallax.y * -14}px, 0)`,
          }}
          className="absolute top-2 left-0 z-20 w-44 transition-transform duration-200 ease-out lg:top-4 lg:left-2 lg:w-48"
        >
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            className="relative"
          >
            <div className="absolute -top-2 left-2.5 h-full w-full -rotate-6 rounded-2xl border border-[#E5E7EB]/80 bg-white/90 shadow-xs" />
            <div className="shadow-sticky-note relative -rotate-3 rounded-2xl border border-[#F2E27D] bg-gradient-to-br from-[#FFF5AD] via-[#FFF29A] to-[#FCE97B] p-4">
              <div className="mx-auto mb-2.5 h-1.5 w-9 rounded-full bg-[#E6D15C]/60" />
              <p
                style={{ fontFamily: 'var(--font-handwriting)' }}
                className="text-xs leading-snug font-medium text-[#3F3A1D] lg:text-[13px]"
              >
                &ldquo;Focus on progress, one task at a time.&rdquo;
              </p>
            </div>

            {/* Floating Blue Checkmark Badge */}
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
              className="shadow-soft-3d absolute -right-3 -bottom-4 flex h-11 w-11 rotate-6 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-[#1677EF] to-[#20C4E8] text-white">
                <Check className="h-4 w-4 stroke-[2.75]" />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Top-Right: Calendar Card + Floating Stopwatch */}
        <motion.div
          initial={{ opacity: 0, x: 20, y: -12 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.65, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          style={{
            transform: `translate3d(${parallax.x * 16}px, ${parallax.y * -12}px, 0)`,
          }}
          className="absolute top-2 right-0 z-20 w-44 transition-transform duration-200 ease-out lg:top-4 lg:right-2 lg:w-48"
        >
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
            className="relative"
          >
            {/* Floating Stopwatch */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
              className="shadow-soft-3d absolute -top-5 -left-4 z-10 flex h-11 w-11 -rotate-12 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-[#20C4E8]/15 to-[#1677EF]/15 text-[#1677EF]">
                <Timer className="h-4.5 w-4.5" />
              </div>
            </motion.div>

            {/* Calendar Card */}
            <div className="shadow-floating-card rotate-2 rounded-2xl bg-white p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#171717]">
                  <CalendarDays className="h-3.5 w-3.5 text-[#1677EF]" />
                  Today
                </span>
                <span className="rounded-full bg-[#1677EF]/10 px-2 py-0.5 text-[10px] font-semibold text-[#1677EF]">
                  Dec 16
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1 text-center text-[10px]">
                {['M', 'T', 'W', 'T', 'F'].map((d, i) => (
                  <div
                    key={i}
                    className={`rounded-lg py-1 font-semibold ${
                      i === 2
                        ? 'bg-[#1677EF] text-white'
                        : 'bg-[#FAFAFA] text-[#737373]'
                    }`}
                  >
                    {d}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Center: Minimal Laptop Displaying PlanIt Task Dashboard */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          style={{
            transform: `translate3d(${parallax.x * 6}px, ${parallax.y * 6}px, 0)`,
          }}
          className="relative z-10 w-[86%] max-w-[380px] transition-transform duration-200 ease-out"
        >
          {/* Laptop Screen */}
          <div className="rounded-t-2xl border border-[#E5E7EB] bg-white p-3 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14)]">
            {/* Screen Top Bar */}
            <div className="mb-3 flex items-center justify-between border-b border-[#E5E7EB]/80 pb-2.5">
              <Logo size="sm" textClassName="text-sm font-bold" />
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#E5E7EB]" />
                <span className="h-2 w-2 rounded-full bg-[#E5E7EB]" />
                <span className="h-2 w-2 rounded-full bg-[#1677EF]" />
              </div>
            </div>

            {/* Dashboard Mini Layout */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded-xl bg-[#FAFAFA] px-3 py-2">
                <div>
                  <p className="text-[11px] font-bold text-[#171717]">
                    Daily Focus
                  </p>
                  <p className="text-[10px] text-[#A3A3A3]">2 of 3 completed</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
                  67%
                </span>
              </div>

              <div className="space-y-1.5">
                {LAPTOP_TASKS.map((task) => (
                  <div
                    key={task.title}
                    className="flex items-center gap-2 rounded-xl border border-[#E5E7EB]/70 bg-white px-2.5 py-2"
                  >
                    {task.done ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1677EF]" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 shrink-0 text-[#A3A3A3]" />
                    )}
                    <span
                      className={`truncate text-[11px] font-medium ${
                        task.done
                          ? 'text-[#A3A3A3] line-through'
                          : 'text-[#171717]'
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>
                ))}
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#1677EF] to-[#20C4E8]" />
              </div>
            </div>
          </div>

          {/* Laptop Base */}
          <div className="mx-auto h-3 w-[106%] -ml-[3%] rounded-b-xl border-x border-b border-[#D1D5DB] bg-gradient-to-b from-[#F3F4F6] to-[#E5E7EB] shadow-sm">
            <div className="mx-auto h-1 w-14 rounded-b-md bg-[#D1D5DB]" />
          </div>
        </motion.div>

        {/* Bottom-Left: Minimal Notebook / Planner */}
        <motion.div
          initial={{ opacity: 0, x: -20, y: 16 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.65, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          style={{
            transform: `translate3d(${parallax.x * -12}px, ${parallax.y * 14}px, 0)`,
          }}
          className="absolute bottom-2 left-0 z-20 w-44 transition-transform duration-200 ease-out lg:bottom-4 lg:left-2 lg:w-48"
        >
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
            className="shadow-floating-card -rotate-2 rounded-2xl bg-white p-3.5"
          >
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-[#171717]">
              <BookOpen className="h-3.5 w-3.5 text-[#1677EF]" />
              Planner Notes
            </div>
            <div className="space-y-1.5">
              <div className="h-2 w-full rounded-full bg-[#F3F4F6]" />
              <div className="h-2 w-4/5 rounded-full bg-[#F3F4F6]" />
              <div className="h-2 w-3/5 rounded-full bg-[#1677EF]/20" />
            </div>
          </motion.div>
        </motion.div>

        {/* Bottom-Right: Small Indoor Plant */}
        <motion.div
          initial={{ opacity: 0, x: 20, y: 16 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.65, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          style={{
            transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 12}px, 0)`,
          }}
          className="absolute right-2 bottom-2 z-20 transition-transform duration-200 ease-out lg:right-6 lg:bottom-4"
        >
          <motion.div
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
            className="shadow-soft-3d flex h-20 w-20 flex-col items-center justify-end rounded-2xl border border-[#E5E7EB] bg-white p-2.5"
          >
            {/* Minimal Vector Potted Plant */}
            <svg
              viewBox="0 0 64 64"
              className="h-14 w-14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Leaves */}
              <path
                d="M32 36C32 24 22 16 14 18C14 27 22 35 32 36Z"
                fill="#34D399"
              />
              <path
                d="M32 36C32 22 42 14 50 16C50 26 42 34 32 36Z"
                fill="#10B981"
              />
              <path
                d="M32 34C30 22 32 10 32 10C32 10 37 22 32 34Z"
                fill="#6EE7B7"
              />
              {/* Pot */}
              <path
                d="M20 36H44L40 54H24L20 36Z"
                fill="#F3F4F6"
                stroke="#D1D5DB"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <rect
                x="18"
                y="34"
                width="28"
                height="5"
                rx="2.5"
                fill="#FFFFFF"
                stroke="#D1D5DB"
                strokeWidth="1.5"
              />
            </svg>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
