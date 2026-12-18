import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Play, Pause, Mail, CheckCircle2, ArrowRight } from 'lucide-react'

const INITIAL_MINI_TASKS = [
  { id: 1, title: 'Sketch homepage layout', priority: 'High', done: true },
  { id: 2, title: 'Review sprint goals', priority: 'Medium', done: false },
  { id: 3, title: 'Wrap up daily notes', priority: 'Low', done: false },
]

const CALENDAR_EVENTS = {
  15: { note: 'Design Review', color: 'bg-[#FDE047]' },
  16: { note: 'Ship Feature', color: 'bg-[#2563EB] text-white' },
  18: { note: 'Team Sync', color: 'bg-emerald-200' },
}

export default function FeaturesSection() {
  // Feature 1: Interactive Task Management
  const [tasks, setTasks] = useState(INITIAL_MINI_TASKS)
  const completedCount = tasks.filter((t) => t.done).length

  // Feature 2: Interactive Focus Timer
  const [timerRunning, setTimerRunning] = useState(true)
  const [timerSeconds, setTimerSeconds] = useState(24 * 60 + 18)

  // Feature 3: Interactive Calendar Date Selection
  const [selectedDay, setSelectedDay] = useState(16)

  // Feature 4: Animated Counter
  const [displayScore, setDisplayScore] = useState(0)

  useEffect(() => {
    if (!timerRunning) return
    const id = setInterval(() => {
      setTimerSeconds((s) => (s > 0 ? s - 1 : 25 * 60))
    }, 1000)
    return () => clearInterval(id)
  }, [timerRunning])

  useEffect(() => {
    const target = 92
    const timer = setInterval(() => {
      setDisplayScore((prev) => (prev < target ? prev + 2 : target))
    }, 30)
    return () => clearInterval(timer)
  }, [])

  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, '0')
  const secs = String(timerSeconds % 60).padStart(2, '0')

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    )
  }

  return (
    <section id="features" className="bg-[#F7F7F2] py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl"
        >
          <span className="inline-block rounded-full border-2 border-[#171717] bg-white px-4 py-1 text-xs font-extrabold tracking-wide uppercase shadow-[0_3px_0_#171717]">
            Meet your productivity superpowers
          </span>
          <h2 className="mt-5 text-4xl leading-[1.06] font-black tracking-tight text-[#171717] sm:text-5xl lg:text-6xl">
            Less{' '}
            <span className="relative inline-block">
              <span className="relative z-10 text-[#2563EB]">planning chaos.</span>
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: 0.2 }}
                style={{ originX: 0 }}
                className="absolute right-0 bottom-1 left-0 h-3 rounded-full bg-[#FDE047]"
              />
            </span>{' '}
            More{' '}
            <span className="inline-block -rotate-1 rounded-2xl border-2 border-[#171717] bg-[#FDE047] px-3 py-0.5 shadow-[0_4px_0_#171717]">
              little wins.
            </span>
          </h2>
        </motion.div>

        {/* Asymmetric Bento Grid */}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* FEATURE 1 — Task Management ("Make it happen.") */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45 }}
            whileHover={{ y: -4 }}
            className="flex flex-col justify-between rounded-[32px] border-2 border-[#171717] bg-white p-6 shadow-[0_7px_0_#171717] md:col-span-7 sm:p-8"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <span className="text-xs font-extrabold tracking-wider text-[#2563EB] uppercase">
                  Task Management
                </span>
                <h3 className="mt-1 text-2xl font-black text-[#171717] sm:text-3xl">
                  Make it happen.
                </h3>
              </div>

              {/* Checklist Mascot Holding a Large Pencil */}
              <motion.div
                animate={{ y: completedCount === tasks.length ? [0, -8, 0] : [0, -3, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className="shrink-0"
              >
                <svg viewBox="0 0 130 110" className="h-24 w-28" fill="none">
                  {/* Checklist Character */}
                  <rect x="20" y="18" width="64" height="76" rx="18" fill="#FDE047" stroke="#171717" strokeWidth="4" />
                  <circle cx="42" cy="46" r="4" fill="#171717" />
                  <circle cx="62" cy="46" r="4" fill="#171717" />
                  <path
                    d={completedCount >= 2 ? 'M43 60C48 67 56 67 61 60' : 'M45 62C49 65 55 65 59 62'}
                    stroke="#171717"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {/* Large Pencil Animated Writing */}
                  <motion.g
                    animate={{ rotate: [-6, 4, -6], y: [0, -3, 0] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: '95px 60px' }}
                  >
                    <rect x="82" y="24" width="16" height="58" rx="4" transform="rotate(20 82 24)" fill="#2563EB" stroke="#171717" strokeWidth="3.5" />
                    <polygon points="62,76 74,82 62,90" fill="#FDE047" stroke="#171717" strokeWidth="3" />
                  </motion.g>
                </svg>
              </motion.div>
            </div>

            {/* Miniature Interactive Task List */}
            <div className="mt-5 space-y-2.5">
              {tasks.map((t, idx) => (
                <motion.button
                  key={t.id}
                  type="button"
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                  onClick={() => toggleTask(t.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-[#171717] px-4 py-2.5 text-left transition cursor-pointer ${
                    t.done ? 'bg-[#FDE047]/40' : 'bg-[#F7F7F2] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-md border-2 border-[#171717] ${
                        t.done ? 'bg-[#2563EB] text-white' : 'bg-white'
                      }`}
                    >
                      {t.done && (
                        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
                          <motion.path
                            d="M3 8.5L6.5 12L13 4.5"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.25 }}
                          />
                        </svg>
                      )}
                    </span>
                    <span
                      className={`truncate text-xs font-bold sm:text-sm ${
                        t.done ? 'text-[#737373] line-through' : 'text-[#171717]'
                      }`}
                    >
                      {t.title}
                    </span>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg border border-[#171717] px-2 py-0.5 text-[10px] font-extrabold ${
                      t.priority === 'High'
                        ? 'bg-rose-200'
                        : t.priority === 'Medium'
                        ? 'bg-[#FDE047]'
                        : 'bg-emerald-200'
                    }`}
                  >
                    {t.priority}
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* FEATURE 2 — Focus Timer ("Find your focus.") */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.06 }}
            whileHover={{ y: -4 }}
            className="flex flex-col justify-between rounded-[32px] border-2 border-[#171717] bg-[#2563EB] p-6 text-white shadow-[0_7px_0_#171717] md:col-span-5 sm:p-8"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-extrabold tracking-wider text-[#FDE047] uppercase">
                  Focus Timer
                </span>
                <h3 className="mt-1 text-2xl font-black sm:text-3xl">
                  Find your focus.
                </h3>
              </div>

              {/* Custom Stopwatch Character */}
              <motion.div
                animate={{ y: timerRunning ? [0, -5, 0] : 0 }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <svg viewBox="0 0 90 96" className="h-20 w-20" fill="none">
                  <rect x="34" y="6" width="22" height="10" rx="4" fill="#FDE047" stroke="#171717" strokeWidth="3.5" />
                  <circle cx="45" cy="52" r="32" fill="#FFFFFF" stroke="#171717" strokeWidth="4" />
                  <circle cx="36" cy="46" r="3.5" fill="#171717" />
                  <circle cx="54" cy="46" r="3.5" fill="#171717" />
                  <path d="M38 58C42 63 48 63 52 58" stroke="#171717" strokeWidth="3" strokeLinecap="round" />
                  {/* Rotating Clock Hand */}
                  <motion.line
                    x1="45"
                    y1="52"
                    x2="45"
                    y2="30"
                    stroke="#2563EB"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    animate={timerRunning ? { rotate: 360 } : { rotate: 0 }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                    style={{ transformOrigin: '45px 52px' }}
                  />
                </svg>
              </motion.div>
            </div>

            {/* Miniature Animated Timer Control */}
            <div className="mt-6 flex items-center justify-between rounded-2xl border-2 border-[#171717] bg-white p-4 text-[#171717] shadow-[0_4px_0_#171717]">
              <div>
                <p className="text-[11px] font-extrabold text-[#737373] uppercase">
                  Pomodoro Session
                </p>
                <p className="font-mono text-3xl font-black tracking-tight">
                  {mins}:{secs}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                aria-label={timerRunning ? 'Pause timer' : 'Play timer'}
                className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#171717] bg-[#FDE047] text-[#171717] shadow-[0_3px_0_#171717] transition hover:bg-[#FEF08A] cursor-pointer"
              >
                {timerRunning ? (
                  <Pause className="h-5 w-5 fill-current" />
                ) : (
                  <Play className="h-5 w-5 fill-current" />
                )}
              </button>
            </div>
          </motion.div>

          {/* FEATURE 3 — Calendar and Planning ("Own your time.") */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45 }}
            whileHover={{ y: -4 }}
            className="flex flex-col justify-between rounded-[32px] border-2 border-[#171717] bg-[#EFF6FF] p-6 shadow-[0_7px_0_#171717] md:col-span-6 sm:p-8"
          >
            <div>
              <span className="text-xs font-extrabold tracking-wider text-[#2563EB] uppercase">
                Calendar &amp; Planning
              </span>
              <h3 className="mt-1 text-2xl font-black text-[#171717] sm:text-3xl">
                Own your time.
              </h3>
              <p className="mt-1.5 text-sm font-medium text-[#525252]">
                Tap a date to preview scheduled tasks and deadlines.
              </p>
            </div>

            <div className="mt-6 rounded-2xl border-2 border-[#171717] bg-white p-4 shadow-[0_4px_0_#171717]">
              <div className="grid grid-cols-5 gap-2 text-center">
                {[14, 15, 16, 17, 18].map((day, idx) => {
                  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
                  const hasEvent = Boolean(CALENDAR_EVENTS[day])
                  const active = selectedDay === day
                  return (
                    <motion.button
                      key={day}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => setSelectedDay(day)}
                      className={`relative rounded-xl border-2 py-2.5 transition cursor-pointer ${
                        active
                          ? 'border-[#171717] bg-[#FDE047] shadow-[0_3px_0_#171717]'
                          : 'border-transparent bg-[#F7F7F2] hover:border-[#171717]/30'
                      }`}
                    >
                      <span className="block text-[10px] font-bold text-[#737373]">
                        {labels[idx]}
                      </span>
                      <span className="mt-0.5 block text-sm font-black text-[#171717]">
                        {day}
                      </span>
                      {hasEvent && (
                        <span className="mx-auto mt-1 block h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                      )}
                    </motion.button>
                  )
                })}
              </div>

              <motion.div
                key={selectedDay}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 flex items-center justify-between rounded-xl border-2 border-[#171717] bg-[#F7F7F2] px-3.5 py-2.5 text-xs font-bold"
              >
                <span>
                  Dec {selectedDay}:{' '}
                  {CALENDAR_EVENTS[selectedDay]?.note || 'Open focus day'}
                </span>
                <span className="rounded-full bg-[#2563EB] px-2.5 py-0.5 text-[10px] text-white">
                  Scheduled
                </span>
              </motion.div>
            </div>
          </motion.div>

          {/* FEATURE 4 — Productivity Analytics ("Watch yourself grow.") */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.06 }}
            whileHover={{ y: -4 }}
            className="flex flex-col justify-between rounded-[32px] border-2 border-[#171717] bg-[#171717] p-6 text-white shadow-[0_7px_0_#2563EB] md:col-span-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold tracking-wider text-[#FDE047] uppercase">
                  Productivity Analytics
                </span>
                <h3 className="mt-1 text-2xl font-black sm:text-3xl">
                  Watch yourself grow.
                </h3>
                <p className="mt-1.5 text-sm font-medium text-neutral-300">
                  Visual progress bars, streaks, and completion rates.
                </p>
              </div>

              {/* Cheerful Star Character */}
              <motion.svg
                animate={{ rotate: [-4, 4, -4] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                viewBox="0 0 64 64"
                className="h-16 w-16 shrink-0"
                fill="none"
              >
                <path
                  d="M32 4L39.5 21L58 23L44 35.5L47.5 54L32 44.5L16.5 54L20 35.5L6 23L24.5 21L32 4Z"
                  fill="#FDE047"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <circle cx="27" cy="29" r="2.5" fill="#171717" />
                <circle cx="37" cy="29" r="2.5" fill="#171717" />
                <path d="M27 36C29.5 39 34.5 39 37 36" stroke="#171717" strokeWidth="2.5" strokeLinecap="round" />
              </motion.svg>
            </div>

            {/* Animated Bars + Counting Score */}
            <div className="mt-6 flex items-end gap-4 rounded-2xl bg-neutral-800 p-4">
              <div className="flex h-24 flex-1 items-end gap-2">
                {[38, 62, 54, 82, 74, 96].map((h, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ height: 0 }}
                    whileInView={{ height: `${h}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: idx * 0.08 }}
                    className={`w-full rounded-t-lg ${
                      idx === 5 ? 'bg-[#FDE047]' : 'bg-[#2563EB]'
                    }`}
                  />
                ))}
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[11px] font-bold text-neutral-400 uppercase">
                  Weekly Goal
                </p>
                <p className="text-3xl font-black text-[#FDE047]">
                  {displayScore}%
                </p>
              </div>
            </div>
          </motion.div>

          {/* FEATURE 5 — Team Projects ("Good things happen together.") */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 items-center gap-8 rounded-[32px] border-2 border-[#171717] bg-white p-6 shadow-[0_7px_0_#171717] md:col-span-12 lg:grid-cols-12 sm:p-8"
          >
            <div className="lg:col-span-6">
              <span className="inline-block rounded-full border-2 border-[#171717] bg-[#2563EB] px-3.5 py-1 text-xs font-extrabold text-white uppercase">
                Team Projects
              </span>
              <h3 className="mt-3 text-2xl font-black text-[#171717] sm:text-4xl">
                Good things happen together.
              </h3>
              <p className="mt-2.5 text-sm font-medium leading-relaxed text-[#525252] sm:text-base">
                Create shared team projects, invite teammates by email, accept
                invitations, and move tasks across your board together.
              </p>

              {/* Animated Envelope Travelling -> Accepted Invitation */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-2xl border-2 border-[#171717] bg-[#F7F7F2] px-3.5 py-2 text-xs font-bold">
                  <Mail className="h-4 w-4 text-[#2563EB]" />
                  <span>Invite Sent</span>
                </div>

                <motion.div
                  animate={{ x: [0, 8, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#171717] bg-[#FDE047]"
                >
                  <ArrowRight className="h-4 w-4 text-[#171717]" />
                </motion.div>

                <div className="flex items-center gap-2 rounded-2xl border-2 border-[#171717] bg-emerald-100 px-3.5 py-2 text-xs font-bold text-[#171717]">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  <span>Accepted &amp; Joined</span>
                </div>
              </div>

              <div className="mt-6">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-[#FDE047] px-5 py-2.5 text-xs font-extrabold text-[#171717] shadow-[0_3px_0_#171717] transition hover:bg-white"
                >
                  Explore Team Projects
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Collaborating Characters & Shared Task Board SVG */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border-2 border-[#171717] bg-[#F7F7F2] p-4">
                <svg
                  viewBox="0 0 420 240"
                  className="h-auto w-full"
                  fill="none"
                  role="img"
                  aria-label="Multiple cartoon characters collaborating around a shared task board"
                >
                  <rect x="75" y="18" width="270" height="148" rx="20" fill="#FFFFFF" stroke="#171717" strokeWidth="4.5" />
                  <rect x="92" y="38" width="70" height="110" rx="10" fill="#F7F7F2" stroke="#171717" strokeWidth="2.5" />
                  <rect x="175" y="38" width="70" height="110" rx="10" fill="#FDE047" opacity="0.5" stroke="#171717" strokeWidth="2.5" />
                  <rect x="258" y="38" width="70" height="110" rx="10" fill="#2563EB" opacity="0.18" stroke="#171717" strokeWidth="2.5" />

                  <rect x="100" y="50" width="54" height="22" rx="6" fill="#FFFFFF" stroke="#171717" strokeWidth="2.5" />
                  <rect x="183" y="50" width="54" height="22" rx="6" fill="#FDE047" stroke="#171717" strokeWidth="2.5" />
                  <rect x="266" y="50" width="54" height="22" rx="6" fill="#2563EB" stroke="#171717" strokeWidth="2.5" />
                  <path d="M285 61L290 66L300 56" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                  {/* Animated Envelope */}
                  <motion.g
                    animate={{ x: [0, 95, 0], y: [0, -10, 0] }}
                    transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <rect x="130" y="114" width="34" height="22" rx="5" fill="#FDE047" stroke="#171717" strokeWidth="2.5" />
                    <path d="M132 116L147 127L162 116" stroke="#171717" strokeWidth="2.5" strokeLinecap="round" />
                  </motion.g>

                  {/* 3 Cartoon Teammates */}
                  <circle cx="64" cy="182" r="28" fill="#2563EB" stroke="#171717" strokeWidth="4" />
                  <circle cx="56" cy="177" r="3" fill="#FFFFFF" />
                  <circle cx="72" cy="177" r="3" fill="#FFFFFF" />
                  <path d="M57 188C61 193 67 193 71 188" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />

                  <circle cx="210" cy="194" r="30" fill="#FDE047" stroke="#171717" strokeWidth="4" />
                  <circle cx="201" cy="188" r="3" fill="#171717" />
                  <circle cx="219" cy="188" r="3" fill="#171717" />
                  <path d="M202 200C206 205 214 205 218 200" stroke="#171717" strokeWidth="2.5" strokeLinecap="round" />

                  <circle cx="356" cy="182" r="28" fill="#34D399" stroke="#171717" strokeWidth="4" />
                  <circle cx="348" cy="177" r="3" fill="#171717" />
                  <circle cx="364" cy="177" r="3" fill="#171717" />
                  <path d="M349 188C353 193 359 193 363 188" stroke="#171717" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
