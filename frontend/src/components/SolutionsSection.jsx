import { motion } from 'motion/react'
import { Sparkles, Target, Clock, Trophy } from 'lucide-react'

const SOLUTIONS = [
  {
    title: 'Plan Smarter',
    description:
      'Break big ideas into clear, manageable daily tasks with priorities and due dates that keep you moving forward.',
    icon: Sparkles,
    accent: 'from-[#1677EF] to-[#20C4E8]',
    bgTint: 'bg-[#1677EF]/8',
    iconColor: 'text-[#1677EF]',
  },
  {
    title: 'Stay Focused',
    description:
      'Eliminate distractions with built-in Pomodoro focus sessions and a calm workspace designed for deep work.',
    icon: Target,
    accent: 'from-[#20C4E8] to-[#1677EF]',
    bgTint: 'bg-[#20C4E8]/10',
    iconColor: 'text-[#0E9BB8]',
  },
  {
    title: 'Manage Your Time',
    description:
      'Balance your schedule effortlessly with daily timelines, timely reminders, and realistic time blocks.',
    icon: Clock,
    accent: 'from-[#1677EF] to-[#4F9CF9]',
    bgTint: 'bg-[#1677EF]/8',
    iconColor: 'text-[#1677EF]',
  },
  {
    title: 'Achieve Your Goals',
    description:
      'Turn daily consistency into long-term momentum with visual progress tracking and personal milestones.',
    icon: Trophy,
    accent: 'from-amber-400 to-amber-500',
    bgTint: 'bg-[#FFF29A]/60',
    iconColor: 'text-amber-700',
  },
]

export default function SolutionsSection() {
  return (
    <section
      id="solutions"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-2xl text-center"
      >
        <span className="inline-block rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1 text-xs font-semibold tracking-wide text-[#1677EF] uppercase shadow-2xs">
          Solutions
        </span>
        <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
          Make every day more productive
        </h2>
        <p className="mt-3 text-base text-[#525252] sm:text-lg">
          A thoughtful personal workflow built to bring clarity to your plans and
          calm to your schedule.
        </p>
      </motion.div>

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {SOLUTIONS.map((item, idx) => {
          const Icon = item.icon
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              whileHover={{ y: -5 }}
              className="group relative flex flex-col rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-xs transition-shadow duration-300 hover:shadow-[0_18px_40px_-14px_rgba(22,119,239,0.14)]"
            >
              <div
                className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl ${item.bgTint} ${item.iconColor} transition-transform duration-300 group-hover:scale-105`}
              >
                <Icon className="h-6 w-6" />
              </div>

              <h3 className="text-lg font-bold text-[#171717]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#525252]">
                {item.description}
              </p>

              <div
                aria-hidden="true"
                className={`mt-6 h-1 w-10 rounded-full bg-gradient-to-r ${item.accent} opacity-50 transition-all duration-300 group-hover:w-16 group-hover:opacity-100`}
              />
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
