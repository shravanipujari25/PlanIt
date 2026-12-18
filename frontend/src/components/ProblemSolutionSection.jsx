import { motion } from 'motion/react'
import { Check, ArrowRight, AlertCircle } from 'lucide-react'

const MESSY_NOTES = [
  { text: 'Call dentist??', rotate: '-rotate-6', bg: 'bg-[#FDE047]', pos: 'top-2 left-2' },
  { text: 'Finish report DUE 4PM!', rotate: 'rotate-6', bg: 'bg-rose-200', pos: 'top-6 right-4' },
  { text: 'Buy groceries + oat milk', rotate: '-rotate-3', bg: 'bg-sky-200', pos: 'bottom-12 left-6' },
  { text: 'Wait what was that idea?', rotate: 'rotate-8', bg: 'bg-[#FDE047]', pos: 'bottom-4 right-6' },
]

const ORGANIZED_TASKS = [
  { title: 'Finish project report', priority: 'High', time: '4:00 PM', done: true },
  { title: 'Call dentist for checkup', priority: 'Medium', time: '11:30 AM', done: true },
  { title: 'Grocery run & meal prep', priority: 'Low', time: '6:00 PM', done: false },
]

export default function ProblemSolutionSection() {
  return (
    <section className="bg-[#F7F7F2] py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-black tracking-tight text-[#171717] sm:text-5xl sm:leading-[1.08]">
            Your brain is for ideas.
            <span className="block text-[#2563EB]">
              Not remembering everything.
            </span>
          </h2>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 items-center gap-8 lg:grid-cols-11">
          {/* Before PlanIt */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-white px-3.5 py-1 text-xs font-extrabold text-[#171717]">
              <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
              Before PlanIt
            </div>
            <div className="relative h-64 overflow-hidden rounded-3xl border-2 border-[#171717] bg-white p-5 shadow-[0_6px_0_#171717]">
              {MESSY_NOTES.map((note, idx) => (
                <motion.div
                  key={note.text}
                  initial={{ opacity: 0, scale: 0.85 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className={`absolute ${note.pos} ${note.rotate} ${note.bg} max-w-[175px] rounded-xl border-2 border-[#171717] px-3.5 py-2.5 text-xs font-extrabold text-[#171717] shadow-[0_3px_0_#171717]`}
                >
                  {note.text}
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Connecting Arrow */}
          <div className="flex justify-center lg:col-span-1">
            <div className="flex h-12 w-12 rotate-90 items-center justify-center rounded-full border-2 border-[#171717] bg-[#FDE047] text-[#171717] shadow-[0_4px_0_#171717] lg:rotate-0">
              <ArrowRight className="h-5 w-5 stroke-[2.75]" />
            </div>
          </div>

          {/* After PlanIt */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#2563EB] px-3.5 py-1 text-xs font-extrabold text-white">
              <Check className="h-3.5 w-3.5 stroke-[3]" />
              After PlanIt
            </div>
            <div className="flex min-h-[256px] flex-col justify-center space-y-3 rounded-3xl border-2 border-[#171717] bg-white p-5 shadow-[0_6px_0_#171717]">
              {ORGANIZED_TASKS.map((t, idx) => (
                <motion.div
                  key={t.title}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: 0.15 + idx * 0.08 }}
                  className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#171717] bg-[#F7F7F2] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 border-[#171717] ${
                        t.done ? 'bg-[#2563EB] text-white' : 'bg-white'
                      }`}
                    >
                      {t.done && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <span
                      className={`truncate text-xs font-bold ${
                        t.done ? 'text-[#737373] line-through' : 'text-[#171717]'
                      }`}
                    >
                      {t.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-[10px] font-extrabold">
                    <span className="text-[#737373]">{t.time}</span>
                    <span
                      className={`rounded-md border border-[#171717] px-2 py-0.5 ${
                        t.priority === 'High'
                          ? 'bg-rose-200'
                          : t.priority === 'Medium'
                          ? 'bg-[#FDE047]'
                          : 'bg-emerald-200'
                      }`}
                    >
                      {t.priority}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
