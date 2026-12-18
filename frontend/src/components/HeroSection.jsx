import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, ArrowDown } from 'lucide-react'

function PlannyMascot() {
  return (
    <div className="relative mx-auto flex w-full max-w-[390px] items-center justify-center py-6">
      {/* Speech Bubble */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8, rotate: -6 }}
        animate={{ opacity: 1, scale: 1, rotate: -4 }}
        transition={{ duration: 0.5, delay: 0.35 }}
        className="absolute -top-2 left-2 z-20 rounded-2xl border-2 border-[#171717] bg-white px-4 py-2 text-xs font-extrabold text-[#171717] shadow-[0_4px_0_#171717] sm:left-6"
      >
        You got this! ✨
        <span
          aria-hidden="true"
          className="absolute -bottom-2 left-6 h-3.5 w-3.5 rotate-45 border-r-2 border-b-2 border-[#171717] bg-white"
        />
      </motion.div>

      {/* Playful Floating Star */}
      <motion.svg
        aria-hidden="true"
        animate={{ rotate: [0, 12, 0], y: [0, -6, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        viewBox="0 0 48 48"
        className="absolute top-6 right-2 z-20 h-11 w-11 sm:right-4"
      >
        <path
          d="M24 3L29.5 16.5L44 18L33 27.5L36 42L24 34.5L12 42L15 27.5L4 18L18.5 16.5L24 3Z"
          fill="#2563EB"
          stroke="#171717"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </motion.svg>

      {/* Mini Sticky Note */}
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
        className="absolute bottom-6 left-0 z-20 -rotate-6 rounded-xl border-2 border-[#171717] bg-[#F7F7F2] px-3 py-2 text-[11px] font-extrabold text-[#171717] shadow-[0_4px_0_#171717] sm:left-2"
      >
        ✓ Top 3 Done
      </motion.div>

      {/* Planny — Original Cartoon Checklist Mascot */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10"
      >
        <svg
          viewBox="0 0 320 340"
          className="h-auto w-[280px] sm:w-[320px] drop-shadow-[0_10px_0_#171717]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Planny the cheerful PlanIt checklist mascot"
        >
          {/* Left Arm */}
          <path
            d="M66 175C40 165 28 142 36 125C42 114 55 120 55 120"
            stroke="#171717"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle cx="35" cy="124" r="9" fill="#FFFFFF" stroke="#171717" strokeWidth="5" />

          {/* Right Arm (Waving) */}
          <motion.g
            animate={{ rotate: [0, 10, -4, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '254px 175px' }}
          >
            <path
              d="M254 175C282 162 294 134 282 114"
              stroke="#171717"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <circle cx="282" cy="112" r="9" fill="#FFFFFF" stroke="#171717" strokeWidth="5" />
          </motion.g>

          {/* Legs */}
          <path d="M126 276V308" stroke="#171717" strokeWidth="8" strokeLinecap="round" />
          <ellipse cx="118" cy="312" rx="16" ry="9" fill="#2563EB" stroke="#171717" strokeWidth="5" />

          <path d="M194 276V308" stroke="#171717" strokeWidth="8" strokeLinecap="round" />
          <ellipse cx="202" cy="312" rx="16" ry="9" fill="#2563EB" stroke="#171717" strokeWidth="5" />

          {/* Clipboard / Checklist Body */}
          <rect
            x="68"
            y="52"
            width="184"
            height="226"
            rx="34"
            fill="#FFFFFF"
            stroke="#171717"
            strokeWidth="7"
          />

          {/* Top Clip */}
          <rect
            x="118"
            y="34"
            width="84"
            height="32"
            rx="14"
            fill="#2563EB"
            stroke="#171717"
            strokeWidth="6"
          />
          <circle cx="160" cy="50" r="5" fill="#FDE047" />

          {/* Expressive Eyes */}
          <ellipse cx="128" cy="110" rx="11" ry="14" fill="#171717" />
          <circle cx="124" cy="105" r="4" fill="#FFFFFF" />
          <ellipse cx="192" cy="110" rx="11" ry="14" fill="#171717" />
          <circle cx="188" cy="105" r="4" fill="#FFFFFF" />

          {/* Rosy Cheeks */}
          <ellipse cx="104" cy="124" rx="9" ry="5" fill="#FDA4AF" opacity="0.8" />
          <ellipse cx="216" cy="124" rx="9" ry="5" fill="#FDA4AF" opacity="0.8" />

          {/* Big Cheerful Smile */}
          <path
            d="M142 132C150 144 170 144 178 132"
            stroke="#171717"
            strokeWidth="5.5"
            strokeLinecap="round"
          />

          {/* Completed Checklist Rows */}
          {/* Row 1 */}
          <rect
            x="94"
            y="164"
            width="28"
            height="28"
            rx="8"
            fill="#2563EB"
            stroke="#171717"
            strokeWidth="4"
          />
          <path
            d="M101 178L106 183L116 172"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="134" y="172" width="90" height="12" rx="6" fill="#E5E7EB" />

          {/* Row 2 */}
          <rect
            x="94"
            y="206"
            width="28"
            height="28"
            rx="8"
            fill="#FDE047"
            stroke="#171717"
            strokeWidth="4"
          />
          <path
            d="M101 220L106 225L116 214"
            stroke="#171717"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="134" y="214" width="72" height="12" rx="6" fill="#E5E7EB" />
        </svg>
      </motion.div>
    </div>
  )
}

export default function HeroSection() {
  const scrollToExplore = (e) => {
    e.preventDefault()
    const el = document.getElementById('interactive-demo')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section
      aria-label="Hero"
      className="relative overflow-hidden bg-[#FDE047] pt-8 pb-16 sm:pt-12 sm:pb-24"
    >
      {/* Subtle hand-drawn grid accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(#171717 1.25px, transparent 1.25px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Side: Asymmetric Bold Typography */}
        <div className="lg:col-span-7">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-block rounded-full border-2 border-[#171717] bg-white px-4 py-1 text-xs font-extrabold tracking-widest text-[#171717] uppercase shadow-[0_3px_0_#171717]"
          >
            Your Productivity Sidekick
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="mt-6 text-5xl leading-[1.02] font-black tracking-tight text-[#171717] sm:text-6xl lg:text-7xl"
          >
            LESS CHAOS.
            <span className="mt-2 block">
              MORE{' '}
              <span className="inline-block -rotate-2 rounded-2xl border-3 border-[#171717] bg-[#2563EB] px-4 py-1 text-white shadow-[0_6px_0_#171717]">
                DONE.
              </span>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="mt-6 max-w-lg text-base font-medium leading-relaxed text-[#171717]/85 sm:text-lg"
          >
            Organize your day, find your focus, and make time for what matters.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24 }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-[#2563EB] px-7 py-3.5 text-sm font-extrabold text-white shadow-[0_5px_0_#171717] transition hover:bg-[#1D4ED8] sm:text-base"
              >
                Start Planning Free
                <ArrowRight className="h-4.5 w-4.5" />
              </Link>
            </motion.div>

            <motion.a
              href="#interactive-demo"
              onClick={scrollToExplore}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-white px-6 py-3.5 text-sm font-extrabold text-[#171717] shadow-[0_5px_0_#171717] transition hover:bg-[#F7F7F2] sm:text-base"
            >
              Explore PlanIt
              <ArrowDown className="h-4 w-4" />
            </motion.a>
          </motion.div>
        </div>

        {/* Right Side: Planny Mascot */}
        <div className="lg:col-span-5">
          <PlannyMascot />
        </div>
      </div>
    </section>
  )
}
