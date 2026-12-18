import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { FolderPlus, Mail, UserCheck, Kanban, ArrowRight } from 'lucide-react'

const TEAM_STEPS = [
  { icon: FolderPlus, label: 'Create a team project' },
  { icon: Mail, label: 'Invite members via email' },
  { icon: UserCheck, label: 'Accept invitations' },
  { icon: Kanban, label: 'Work on shared tasks' },
]

export default function TeamSection() {
  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
        {/* Left: Cartoon Characters Collaborating Around a Task Board */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-6"
        >
          <div className="rounded-[32px] border-2 border-[#171717] bg-[#F7F7F2] p-6 shadow-[0_8px_0_#171717]">
            <svg
              viewBox="0 0 420 290"
              className="h-auto w-full"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Cartoon characters collaborating around a shared PlanIt task board"
            >
              {/* Shared Task Board */}
              <rect
                x="75"
                y="32"
                width="270"
                height="176"
                rx="22"
                fill="#FFFFFF"
                stroke="#171717"
                strokeWidth="5"
              />
              {/* Board Columns */}
              <rect x="95" y="56" width="68" height="126" rx="12" fill="#F7F7F2" stroke="#171717" strokeWidth="3" />
              <rect x="176" y="56" width="68" height="126" rx="12" fill="#FDE047" opacity="0.45" stroke="#171717" strokeWidth="3" />
              <rect x="257" y="56" width="68" height="126" rx="12" fill="#2563EB" opacity="0.15" stroke="#171717" strokeWidth="3" />

              {/* Task Cards on Board */}
              <rect x="103" y="70" width="52" height="24" rx="6" fill="#FFFFFF" stroke="#171717" strokeWidth="2.5" />
              <rect x="103" y="102" width="52" height="24" rx="6" fill="#FFFFFF" stroke="#171717" strokeWidth="2.5" />
              <rect x="184" y="70" width="52" height="24" rx="6" fill="#FDE047" stroke="#171717" strokeWidth="2.5" />
              <rect x="265" y="70" width="52" height="24" rx="6" fill="#2563EB" stroke="#171717" strokeWidth="2.5" />
              <path d="M283 82L288 87L298 76" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

              {/* Character 1 (Left - Blue) */}
              <circle cx="62" cy="210" r="32" fill="#2563EB" stroke="#171717" strokeWidth="4.5" />
              <circle cx="53" cy="204" r="3.5" fill="#FFFFFF" />
              <circle cx="71" cy="204" r="3.5" fill="#FFFFFF" />
              <path d="M54 218C58 223 66 223 70 218" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />

              {/* Character 2 (Center - Yellow) */}
              <circle cx="210" cy="226" r="34" fill="#FDE047" stroke="#171717" strokeWidth="4.5" />
              <circle cx="200" cy="220" r="3.5" fill="#171717" />
              <circle cx="220" cy="220" r="3.5" fill="#171717" />
              <path d="M201 234C206 239 214 239 219 234" stroke="#171717" strokeWidth="3" strokeLinecap="round" />

              {/* Character 3 (Right - Mint) */}
              <circle cx="358" cy="210" r="32" fill="#34D399" stroke="#171717" strokeWidth="4.5" />
              <circle cx="349" cy="204" r="3.5" fill="#171717" />
              <circle cx="367" cy="204" r="3.5" fill="#171717" />
              <path d="M350 218C354 223 362 223 366 218" stroke="#171717" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
        </motion.div>

        {/* Right: Copy & 4 Workflow Highlights */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-6"
        >
          <span className="inline-block rounded-full border-2 border-[#171717] bg-[#2563EB] px-4 py-1 text-xs font-extrabold text-white uppercase">
            Team Projects
          </span>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-[#171717] sm:text-5xl">
            Better together.
          </h2>
          <p className="mt-3 text-base font-medium leading-relaxed text-[#525252]">
            Big ideas deserve great teamwork. Organize shared projects and keep
            everyone moving in the same direction.
          </p>

          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {TEAM_STEPS.map((step) => {
              const Icon = step.icon
              return (
                <div
                  key={step.label}
                  className="flex items-center gap-3 rounded-2xl border-2 border-[#171717] bg-[#F7F7F2] px-4 py-3 shadow-[0_3px_0_#171717]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#171717] bg-[#FDE047] text-[#171717]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-extrabold text-[#171717]">
                    {step.label}
                  </span>
                </div>
              )
            })}
          </div>

          <div className="mt-7">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-white px-5 py-2.5 text-xs font-extrabold text-[#171717] shadow-[0_4px_0_#171717] transition hover:bg-[#FDE047]"
            >
              Explore Team Projects
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
