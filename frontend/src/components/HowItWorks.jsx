import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'

function CaptureIllustration() {
  return (
    <motion.svg
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      viewBox="0 0 220 180"
      className="h-40 w-48 sm:h-44 sm:w-52"
      fill="none"
      role="img"
      aria-label="Cartoon character writing ideas onto sticky notes with an oversized pencil"
    >
      {/* Floating Sticky Notes */}
      <motion.rect
        animate={{ rotate: [-6, -2, -6] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
        x="18"
        y="28"
        width="56"
        height="52"
        rx="10"
        fill="#FDE047"
        stroke="#171717"
        strokeWidth="3.5"
      />
      <line x1="28" y1="46" x2="60" y2="46" stroke="#171717" strokeWidth="3" strokeLinecap="round" />
      <line x1="28" y1="58" x2="52" y2="58" stroke="#171717" strokeWidth="3" strokeLinecap="round" />

      {/* Character */}
      <circle cx="122" cy="96" r="42" fill="#FFFFFF" stroke="#171717" strokeWidth="4.5" />
      <circle cx="109" cy="88" r="4.5" fill="#171717" />
      <circle cx="135" cy="88" r="4.5" fill="#171717" />
      <path d="M111 106C117 113 127 113 133 106" stroke="#171717" strokeWidth="3.5" strokeLinecap="round" />

      {/* Oversized Pencil */}
      <motion.g
        animate={{ rotate: [-5, 5, -5] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '165px 86px' }}
      >
        <rect x="155" y="28" width="20" height="84" rx="5" transform="rotate(24 155 28)" fill="#2563EB" stroke="#171717" strokeWidth="4" />
        <polygon points="124,104 140,111 124,122" fill="#FDE047" stroke="#171717" strokeWidth="3.5" />
      </motion.g>
    </motion.svg>
  )
}

function PlanIllustration() {
  return (
    <motion.svg
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
      viewBox="0 0 220 180"
      className="h-40 w-48 sm:h-44 sm:w-52"
      fill="none"
      role="img"
      aria-label="Cartoon character arranging tasks, deadlines and calendar dates"
    >
      {/* Calendar Card */}
      <rect x="106" y="24" width="90" height="92" rx="16" fill="#FFFFFF" stroke="#171717" strokeWidth="4" />
      <rect x="106" y="24" width="90" height="26" rx="12" fill="#2563EB" stroke="#171717" strokeWidth="4" />
      <rect x="122" y="64" width="22" height="18" rx="5" fill="#FDE047" stroke="#171717" strokeWidth="2.5" />
      <rect x="154" y="64" width="22" height="18" rx="5" fill="#F7F7F2" stroke="#171717" strokeWidth="2.5" />
      <rect x="122" y="90" width="54" height="12" rx="5" fill="#E5E7EB" />

      {/* Character */}
      <rect x="26" y="64" width="76" height="84" rx="26" fill="#FDE047" stroke="#171717" strokeWidth="4.5" />
      <circle cx="52" cy="96" r="4.5" fill="#171717" />
      <circle cx="76" cy="96" r="4.5" fill="#171717" />
      <path d="M54 112C60 118 68 118 74 112" stroke="#171717" strokeWidth="3.5" strokeLinecap="round" />
      {/* Pointing Arm */}
      <path d="M102 104C116 98 122 86 128 76" stroke="#171717" strokeWidth="5" strokeLinecap="round" />
    </motion.svg>
  )
}

function CrushIllustration() {
  return (
    <motion.svg
      animate={{ y: [0, -8, 0] }}
      transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
      viewBox="0 0 220 180"
      className="h-40 w-48 sm:h-44 sm:w-52"
      fill="none"
      role="img"
      aria-label="Cheerful character celebrating completed tasks with stars and checkmarks"
    >
      {/* Celebration Stars */}
      <motion.path
        animate={{ scale: [0.9, 1.15, 0.9] }}
        transition={{ duration: 2.2, repeat: Infinity }}
        d="M36 30L41 42L54 44L44 52L47 65L36 58L25 65L28 52L18 44L31 42L36 30Z"
        fill="#FDE047"
        stroke="#171717"
        strokeWidth="3"
      />
      <motion.path
        animate={{ scale: [1.1, 0.9, 1.1] }}
        transition={{ duration: 2.4, repeat: Infinity }}
        d="M180 26L185 38L198 40L188 48L191 61L180 54L169 61L172 48L162 40L175 38L180 26Z"
        fill="#2563EB"
        stroke="#171717"
        strokeWidth="3"
      />

      {/* Cheering Character */}
      <path d="M62 104C44 86 42 66 52 54" stroke="#171717" strokeWidth="6" strokeLinecap="round" />
      <path d="M158 104C176 86 178 66 168 54" stroke="#171717" strokeWidth="6" strokeLinecap="round" />
      <circle cx="110" cy="108" r="48" fill="#2563EB" stroke="#171717" strokeWidth="5" />
      <path d="M88 98C92 90 100 90 104 98" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      <path d="M116 98C120 90 128 90 132 98" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      <path d="M92 118C100 132 120 132 128 118Z" fill="#FDE047" stroke="#171717" strokeWidth="3.5" />
    </motion.svg>
  )
}

const HEADING_WORDS = ['From', 'to-do', 'to', 'ta-da!']

export default function HowItWorks() {
  const sectionRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 75%', 'end 65%'],
  })

  const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1])

  const steps = [
    {
      num: '01',
      title: 'Capture it.',
      desc: 'Get everything out of your head and into one place.',
      Illustration: CaptureIllustration,
      align: 'lg:flex-row',
      accent: 'bg-[#FDE047]',
    },
    {
      num: '02',
      title: 'Plan it.',
      desc: 'Organize your priorities and decide what matters.',
      Illustration: PlanIllustration,
      align: 'lg:flex-row-reverse',
      accent: 'bg-[#2563EB] text-white',
    },
    {
      num: '03',
      title: 'Crush it.',
      desc: 'Stay focused, complete your tasks and celebrate your progress.',
      Illustration: CrushIllustration,
      align: 'lg:flex-row',
      accent: 'bg-[#171717] text-[#FDE047]',
    },
  ]

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative overflow-hidden bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Editorial Heading with Word-by-Word Reveal */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border-2 border-[#171717] bg-[#FDE047] px-4 py-1 text-xs font-extrabold tracking-wide uppercase shadow-[0_3px_0_#171717]">
            Three little steps
          </span>

          <h2 className="mt-5 flex flex-wrap items-center justify-center gap-x-3 text-4xl font-black tracking-tight text-[#171717] sm:text-5xl lg:text-6xl">
            {HEADING_WORDS.map((word, idx) => (
              <motion.span
                key={word}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.09 }}
                className={word === 'ta-da!' ? 'text-[#2563EB]' : ''}
              >
                {word}
              </motion.span>
            ))}
          </h2>

          <p className="mt-3 text-base font-medium text-[#525252] sm:text-lg">
            Getting organized shouldn&apos;t be another task.
          </p>
        </div>

        {/* Open Editorial Journey + Scroll-Animated Connecting SVG Path */}
        <div className="relative mt-16 space-y-16 lg:space-y-24">
          {/* Desktop Curved Connecting Path */}
          <svg
            aria-hidden="true"
            viewBox="0 0 800 720"
            className="pointer-events-none absolute top-16 left-1/2 hidden h-[calc(100%-80px)] w-full max-w-4xl -translate-x-1/2 lg:block"
            fill="none"
          >
            <motion.path
              d="M 220 40 C 520 40, 620 220, 560 320 C 500 420, 180 420, 220 560 C 250 660, 480 680, 580 680"
              stroke="#FDE047"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="12 12"
              style={{ pathLength }}
            />
          </svg>

          {steps.map((step, idx) => {
            const Illustration = step.Illustration
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                className={`relative z-10 flex flex-col items-center justify-between gap-8 ${step.align}`}
              >
                {/* Illustration */}
                <div className="flex flex-1 justify-center">
                  <Illustration />
                </div>

                {/* Copy */}
                <div className="flex-1 text-center lg:text-left">
                  <span
                    className={`inline-flex items-center rounded-full border-2 border-[#171717] px-4 py-1 text-xs font-black shadow-[0_3px_0_#171717] ${step.accent}`}
                  >
                    Step {step.num}
                  </span>
                  <h3 className="mt-4 text-3xl font-black tracking-tight text-[#171717] sm:text-4xl">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 max-w-md text-base font-medium leading-relaxed text-[#525252] mx-auto lg:mx-0">
                    {step.desc}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
