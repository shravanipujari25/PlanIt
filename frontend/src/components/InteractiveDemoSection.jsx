import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Plus, Pencil, Trash2, RotateCcw, Check, X, ArrowRight } from 'lucide-react'

const INITIAL_DEMO_TASKS = [
  { id: 'd-1', title: 'Plan something exciting.', done: false },
  { id: 'd-2', title: 'Finish an important task.', done: false },
  { id: 'd-3', title: 'Take a little break.', done: false },
  { id: 'd-4', title: 'Do something for yourself.', done: false },
]

function getMascotState(pct) {
  if (pct === 100) {
    return {
      level: 4,
      message: 'You absolutely crushed it!',
      mouth: 'M90 124C100 144 120 144 130 124Z',
      armLeft: 'M46 146C22 122 18 92 32 76',
      armRight: 'M174 146C198 122 202 92 188 76',
    }
  }
  if (pct >= 75) {
    return {
      level: 3,
      message: 'Almost there!',
      mouth: 'M92 126C102 140 118 140 128 126',
      armLeft: 'M46 146C24 128 22 102 36 88',
      armRight: 'M174 146C196 128 198 102 184 88',
    }
  }
  if (pct >= 50) {
    return {
      level: 2,
      message: 'Look at you making progress!',
      mouth: 'M94 126C103 137 117 137 126 126',
      armLeft: 'M46 150C28 142 24 122 36 110',
      armRight: 'M174 150C194 134 196 110 184 96',
    }
  }
  if (pct >= 25) {
    return {
      level: 1,
      message: 'One little win at a time.',
      mouth: 'M96 126C104 134 116 134 124 126',
      armLeft: 'M46 154C30 154 26 140 34 128',
      armRight: 'M174 154C190 150 194 136 186 124',
    }
  }
  return {
    level: 0,
    message: "You've got this!",
    mouth: 'M98 127C106 132 114 132 122 127',
    armLeft: 'M46 156C32 162 28 150 34 140',
    armRight: 'M174 156C188 162 192 150 186 140',
  }
}

const CONFETTI_PIECES = [
  { x: -75, y: -85, color: '#FDE047', delay: 0 },
  { x: 75, y: -80, color: '#2563EB', delay: 0.05 },
  { x: -90, y: -25, color: '#34D399', delay: 0.1 },
  { x: 92, y: -30, color: '#FB7185', delay: 0.08 },
  { x: -45, y: -105, color: '#2563EB', delay: 0.12 },
  { x: 48, y: -102, color: '#FDE047', delay: 0.04 },
]

function ReactiveMascot({ pct }) {
  const state = getMascotState(pct)
  const isCelebrating = pct === 100

  return (
    <div className="relative flex flex-col items-center justify-center py-4">
      {/* Dynamic Speech Bubble */}
      <AnimatePresence mode="wait">
        <motion.div
          key={state.message}
          initial={{ opacity: 0, y: 6, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.94 }}
          transition={{ duration: 0.22 }}
          className="relative mb-5 rounded-2xl border-2 border-[#171717] bg-white px-5 py-2.5 text-center text-sm font-extrabold text-[#171717] shadow-[0_4px_0_#171717]"
        >
          {state.message}
          <span
            aria-hidden="true"
            className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-[#171717] bg-white"
          />
        </motion.div>
      </AnimatePresence>

      {/* Confetti Burst at 100% */}
      <div className="relative flex items-center justify-center">
        <AnimatePresence>
          {isCelebrating &&
            CONFETTI_PIECES.map((c, idx) => (
              <motion.svg
                key={idx}
                initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  x: c.x,
                  y: c.y,
                  scale: [0.4, 1.15, 1],
                  rotate: [0, 180],
                }}
                transition={{ duration: 1.4, delay: c.delay, repeat: Infinity, repeatDelay: 1.2 }}
                viewBox="0 0 24 24"
                className="pointer-events-none absolute h-6 w-6"
              >
                <path
                  d="M12 2L14.8 8.8L22 9.5L16.5 14.3L18.2 21.5L12 17.7L5.8 21.5L7.5 14.3L2 9.5L9.2 8.8L12 2Z"
                  fill={c.color}
                  stroke="#171717"
                  strokeWidth="2"
                />
              </motion.svg>
            ))}
        </AnimatePresence>

        {/* Mascot Character */}
        <motion.div
          animate={
            isCelebrating
              ? { y: [0, -16, 0, -10, 0] }
              : { y: [0, -5, 0] }
          }
          transition={{
            duration: isCelebrating ? 0.9 : 3.8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <svg
            viewBox="0 0 220 230"
            className="h-48 w-48 sm:h-56 sm:w-56 drop-shadow-[0_8px_0_#171717]"
            fill="none"
            role="img"
            aria-label={`PlanIt mascot feeling ${state.message}`}
          >
            {/* Arms */}
            <path d={state.armLeft} stroke="#171717" strokeWidth="7" strokeLinecap="round" />
            <path d={state.armRight} stroke="#171717" strokeWidth="7" strokeLinecap="round" />

            {/* Legs */}
            <path d="M88 188V212" stroke="#171717" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="82" cy="214" rx="14" ry="7" fill="#2563EB" stroke="#171717" strokeWidth="4" />
            <path d="M132 188V212" stroke="#171717" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="138" cy="214" rx="14" ry="7" fill="#2563EB" stroke="#171717" strokeWidth="4" />

            {/* Rounded Note Body */}
            <rect
              x="44"
              y="44"
              width="132"
              height="146"
              rx="36"
              fill={isCelebrating ? '#FDE047' : '#FFFFFF'}
              stroke="#171717"
              strokeWidth="6"
            />

            {/* Top Tab */}
            <rect
              x="80"
              y="30"
              width="60"
              height="24"
              rx="12"
              fill="#2563EB"
              stroke="#171717"
              strokeWidth="5"
            />

            {/* Eyes */}
            {pct >= 75 ? (
              <>
                <path d="M76 102C80 94 90 94 94 102" stroke="#171717" strokeWidth="5" strokeLinecap="round" />
                <path d="M126 102C130 94 140 94 144 102" stroke="#171717" strokeWidth="5" strokeLinecap="round" />
              </>
            ) : (
              <>
                <ellipse cx="85" cy="100" rx="8" ry="10" fill="#171717" />
                <circle cx="82" cy="96" r="3" fill="#FFFFFF" />
                <ellipse cx="135" cy="100" rx="8" ry="10" fill="#171717" />
                <circle cx="132" cy="96" r="3" fill="#FFFFFF" />
              </>
            )}

            {/* Cheeks */}
            <ellipse cx="68" cy="115" rx="7" ry="4" fill="#FDA4AF" opacity="0.85" />
            <ellipse cx="152" cy="115" rx="7" ry="4" fill="#FDA4AF" opacity="0.85" />

            {/* Dynamic Mouth */}
            <path
              d={state.mouth}
              fill={isCelebrating ? '#171717' : 'none'}
              stroke="#171717"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Progress Badge on Belly */}
            <rect
              x="76"
              y="148"
              width="68"
              height="24"
              rx="12"
              fill="#F7F7F2"
              stroke="#171717"
              strokeWidth="3.5"
            />
            <text
              x="110"
              y="164"
              textAnchor="middle"
              fill="#171717"
              fontSize="12"
              fontWeight="800"
            >
              {pct}%
            </text>
          </svg>
        </motion.div>
      </div>
    </div>
  )
}

export default function InteractiveDemoSection() {
  const [tasks, setTasks] = useState(INITIAL_DEMO_TASKS)
  const [newTitle, setNewTitle] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')

  const completedCount = tasks.filter((t) => t.done).length
  const pct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0
  const allDone = tasks.length > 0 && completedCount === tasks.length

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    )
  }

  const handleAdd = (e) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    setTasks((prev) => [
      ...prev,
      { id: `d-${Date.now()}`, title: newTitle.trim(), done: false },
    ])
    setNewTitle('')
  }

  const startEdit = (task) => {
    setEditingId(task.id)
    setEditText(task.title)
  }

  const saveEdit = (id) => {
    if (!editText.trim()) return
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, title: editText.trim() } : t))
    )
    setEditingId(null)
  }

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  const resetDemo = () => {
    setTasks(INITIAL_DEMO_TASKS)
    setEditingId(null)
    setNewTitle('')
  }

  return (
    <section id="interactive-demo" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[36px] border-3 border-[#171717] bg-[#EFF6FF] p-6 shadow-[0_10px_0_#171717] sm:p-10 lg:p-14">
          {/* Hand-drawn decorative star & curve */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 40"
            className="pointer-events-none absolute top-6 right-8 hidden h-8 w-24 opacity-40 sm:block"
            fill="none"
          >
            <path
              d="M4 28C28 6 62 34 114 10"
              stroke="#2563EB"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="inline-block rounded-full border-2 border-[#171717] bg-[#FDE047] px-4 py-1 text-xs font-extrabold tracking-wide uppercase">
              No signup. Just good vibes.
            </span>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-[#171717] sm:text-5xl">
              Go ahead. Tick something off.
            </h2>
            <p className="mt-3 text-sm font-medium text-[#525252] sm:text-base">
              A little taste of what getting organized feels like.
            </p>
          </motion.div>

          {/* Two-Column Layout */}
          <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Side: Reactive Mascot */}
            <div className="lg:col-span-5">
              <ReactiveMascot pct={pct} />
            </div>

            {/* Right Side: Interactive Task Demo */}
            <div className="lg:col-span-7">
              <div className="rounded-[28px] border-2 border-[#171717] bg-white p-5 shadow-[0_6px_0_#171717] sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-black text-[#171717]">
                      My little wins
                    </h3>
                    <p className="text-xs font-bold text-[#737373]">
                      {completedCount} of {tasks.length} completed ({pct}%)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={resetDemo}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#F7F7F2] px-3.5 py-1.5 text-xs font-extrabold text-[#171717] transition hover:bg-[#FDE047] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="mb-5 h-3.5 w-full overflow-hidden rounded-full border-2 border-[#171717] bg-[#F7F7F2]">
                  <motion.div
                    className="h-full bg-[#2563EB]"
                    initial={false}
                    animate={{ width: `${pct}%` }}
                    transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                  />
                </div>

                {/* Quick Add Task */}
                <form onSubmit={handleAdd} className="mb-4 flex gap-2">
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Add your own little win..."
                    aria-label="Add demo task"
                    className="flex-1 rounded-2xl border-2 border-[#171717] bg-[#F7F7F2] px-4 py-2.5 text-xs font-semibold text-[#171717] outline-none focus:bg-white sm:text-sm"
                  />
                  <button
                    type="submit"
                    aria-label="Add task"
                    className="inline-flex items-center gap-1 rounded-2xl border-2 border-[#171717] bg-[#2563EB] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] transition hover:bg-[#1D4ED8] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </form>

                {/* Task List with Motion Layout */}
                <div className="space-y-2.5">
                  <AnimatePresence initial={false}>
                    {tasks.map((task) => (
                      <motion.div
                        key={task.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className={`flex items-center justify-between gap-2 rounded-2xl border-2 border-[#171717] px-3.5 py-2.5 transition-colors ${
                          task.done ? 'bg-[#FDE047]/45' : 'bg-[#F7F7F2]'
                        }`}
                      >
                        {editingId === task.id ? (
                          <div className="flex flex-1 items-center gap-2">
                            <input
                              type="text"
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') saveEdit(task.id)
                                if (e.key === 'Escape') setEditingId(null)
                              }}
                              autoFocus
                              className="flex-1 rounded-xl border-2 border-[#171717] bg-white px-3 py-1 text-xs font-bold outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => saveEdit(task.id)}
                              aria-label="Save edit"
                              className="rounded-lg bg-[#2563EB] p-1.5 text-white cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              aria-label="Cancel edit"
                              className="rounded-lg bg-white p-1.5 text-[#171717] cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => toggleTask(task.id)}
                              className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                            >
                              <motion.span
                                whileTap={{ scale: 0.85 }}
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 border-[#171717] ${
                                  task.done ? 'bg-[#2563EB] text-white' : 'bg-white'
                                }`}
                              >
                                {task.done && (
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
                              </motion.span>
                              <span
                                className={`truncate text-xs font-bold sm:text-sm ${
                                  task.done
                                    ? 'text-[#737373] line-through'
                                    : 'text-[#171717]'
                                }`}
                              >
                                {task.title}
                              </span>
                            </button>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEdit(task)}
                                aria-label={`Edit ${task.title}`}
                                className="rounded-lg p-1.5 text-[#525252] hover:bg-white hover:text-[#171717] cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteTask(task.id)}
                                aria-label={`Delete ${task.title}`}
                                className="rounded-lg p-1.5 text-[#525252] hover:bg-rose-100 hover:text-rose-600 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* 100% Completion Celebration + Account CTA */}
                <AnimatePresence>
                  {allDone && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="mt-5 flex flex-col items-center justify-between gap-3 rounded-2xl border-2 border-[#171717] bg-[#FDE047] p-4 text-center sm:flex-row sm:text-left"
                    >
                      <div>
                        <p className="text-base font-black text-[#171717]">
                          You did it!
                        </p>
                        <p className="text-xs font-semibold text-[#171717]/80">
                          Ready to organize your real day with PlanIt?
                        </p>
                      </div>
                      <Link
                        to="/signup"
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] transition hover:bg-[#1D4ED8]"
                      >
                        Create Free Account
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
