import { useState, useEffect, useMemo } from 'react'
import { motion } from 'motion/react'
import { ListTodo, CheckCircle2, Clock, Percent } from 'lucide-react'
import { subDays, format } from 'date-fns'
import { usePlanIt } from '../../context/PlanItContext'

function AnimatedNumber({ value, suffix = '' }) {
  const [display, setDisplay] = useState(value)

  useEffect(() => {
    let frame
    const start = 0
    const duration = 450
    const startTime = performance.now()

    const tick = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      setDisplay(Math.round(start + (value - start) * progress))
      if (progress < 1) {
        frame = requestAnimationFrame(tick)
      }
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value])

  return (
    <span>
      {display}
      {suffix}
    </span>
  )
}

export default function StatsCards() {
  const { tasks } = usePlanIt()
  const [period, setPeriod] = useState('week') // 'week' | 'month' | 'all'

  const metrics = useMemo(() => {
    // Only personal tasks
    const personalTasks = tasks.filter((t) => !t.archived && !t.projectId)

    let filtered = personalTasks
    if (period === 'week') {
      const cutoff = format(subDays(new Date(), 7), 'yyyy-MM-dd')
      filtered = personalTasks.filter(
        (t) => !t.dueDate || t.dueDate >= cutoff
      )
    } else if (period === 'month') {
      const cutoff = format(subDays(new Date(), 30), 'yyyy-MM-dd')
      filtered = personalTasks.filter(
        (t) => !t.dueDate || t.dueDate >= cutoff
      )
    }

    const total = filtered.length
    const completed = filtered.filter((t) => t.completed).length
    const pending = filtered.filter((t) => !t.completed).length
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0

    return { total, completed, pending, rate }
  }, [tasks, period])

  const cards = [
    {
      id: 'total',
      label: 'Total Tasks',
      value: metrics.total,
      suffix: '',
      icon: ListTodo,
      cardClass: 'bg-white border-2 border-[#171717] text-[#171717]',
      iconClass: 'bg-[#F5F5F0] text-[#171717] border border-[#171717]',
    },
    {
      id: 'completed',
      label: 'Completed Tasks',
      value: metrics.completed,
      suffix: '',
      icon: CheckCircle2,
      cardClass: 'bg-[#EFF6FF] border-2 border-[#171717] text-[#171717]',
      iconClass: 'bg-white text-[#2563EB] border border-[#171717]',
    },
    {
      id: 'pending',
      label: 'Pending Tasks',
      value: metrics.pending,
      suffix: '',
      icon: Clock,
      cardClass: 'bg-[#FDE047]/65 border-2 border-[#171717] text-[#171717]',
      iconClass: 'bg-white text-[#171717] border border-[#171717]',
    },
    {
      id: 'rate',
      label: 'Completion Rate',
      value: metrics.rate,
      suffix: '%',
      icon: Percent,
      cardClass: 'bg-[#2563EB] border-2 border-[#171717] text-white',
      iconClass: 'bg-[#FDE047] text-[#171717] border border-[#171717]',
    },
  ]

  return (
    <section aria-label="Overall performance">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-black tracking-tight text-[#171717]">
          Your little wins
        </h2>

        <div className="flex rounded-full border-2 border-[#171717] bg-white p-1">
          {[
            { id: 'week', label: 'This Week' },
            { id: 'month', label: 'This Month' },
            { id: 'all', label: 'All Time' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPeriod(tab.id)}
              className={`rounded-full px-3 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                period === tab.id
                  ? 'bg-[#171717] text-white'
                  : 'text-[#525252] hover:text-[#171717]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card, idx) => {
          const Icon = card.icon
          const isBlue = card.id === 'rate'
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              whileHover={{ y: -3 }}
              className={`flex items-center justify-between rounded-3xl p-4 shadow-[0_4px_0_#171717] ${card.cardClass}`}
            >
              <div>
                <p
                  className={`text-xs font-bold ${
                    isBlue ? 'text-white/85' : 'text-[#525252]'
                  }`}
                >
                  {card.label}
                </p>
                <p className="mt-1 text-2xl font-black sm:text-3xl">
                  <AnimatedNumber value={card.value} suffix={card.suffix} />
                </p>
              </div>
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${card.iconClass}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
