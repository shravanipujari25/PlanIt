import { motion, useReducedMotion } from 'motion/react'
import { Calendar, Sparkles } from 'lucide-react'

const RANGES = [
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
  { id: 'year', label: 'This year' },
  { id: 'all', label: 'All time' },
  { id: 'custom', label: 'Custom range' },
]

function BotanicalHeaderSvg() {
  const prefersReduced = useReducedMotion()

  return (
    <motion.svg
      viewBox="0 0 64 64"
      className="h-14 w-14 shrink-0"
      fill="none"
      aria-hidden="true"
      animate={prefersReduced ? undefined : { rotate: [-2, 3, -2] }}
      transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Terracotta Pot */}
      <path
        d="M20 40H44L41 56H23L20 40Z"
        fill="#FDBA74"
        stroke="#171717"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <rect
        x="18"
        y="36"
        width="28"
        height="6"
        rx="2"
        fill="#FB923C"
        stroke="#171717"
        strokeWidth="2.5"
      />
      {/* Stem & Leaves */}
      <path d="M32 36V18" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M32 29C25 29 21 25 21 21C26 21 30 24 32 29Z"
        fill="#4ADE80"
        stroke="#171717"
        strokeWidth="2.2"
      />
      <path
        d="M32 25C39 25 43 21 43 17C38 17 34 20 32 25Z"
        fill="#86EFAC"
        stroke="#171717"
        strokeWidth="2.2"
      />
      {/* Blooming Flower */}
      <circle cx="32" cy="11" r="4.5" fill="#FDE047" stroke="#171717" strokeWidth="2.2" />
      <circle cx="38" cy="15" r="4" fill="#FDA4AF" stroke="#171717" strokeWidth="2" />
      <circle cx="26" cy="15" r="4" fill="#FDA4AF" stroke="#171717" strokeWidth="2" />
      <circle cx="32" cy="15" r="3.5" fill="#FDE047" stroke="#171717" strokeWidth="2" />
    </motion.svg>
  )
}

export default function AnalyticsHeader({
  range,
  onChangeRange,
  customStart,
  customEnd,
  onChangeCustomStart,
  onChangeCustomEnd,
  onOpenWrapped,
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="flex items-start gap-3.5">
          <div className="hidden rounded-2xl border-2 border-[#171717] bg-[#FFFEF5] p-1.5 shadow-[0_3px_0_#171717] sm:block">
            <BotanicalHeaderSvg />
          </div>
          <div>
            <span className="text-[11px] font-extrabold tracking-widest text-[#2563EB] uppercase">
              Good things take thyme
            </span>
            <h1 className="mt-1 text-3xl font-black tracking-tight text-[#171717] sm:text-4xl">
              Look how you&apos;ve{' '}
              <span className="relative inline-block">
                <span className="relative z-10">grown!</span>
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-1 left-0 h-3 -rotate-1 rounded-sm bg-[#FDE047]"
                />
              </span>
            </h1>
            <p className="mt-1 text-xs font-medium text-[#737373] sm:text-sm">
              Every little effort adds up to something beautiful.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenWrapped}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#FDE047] px-4 py-2 text-xs font-extrabold text-[#171717] shadow-[0_3px_0_#171717] transition hover:-translate-y-0.5 hover:bg-[#FEF08A] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />
            PlanIt Wrapped
          </button>

          <div
            role="group"
            aria-label="Analytics date range"
            className="flex flex-wrap items-center rounded-2xl border-2 border-[#171717] bg-white p-1"
          >
            {RANGES.map((item) => {
              const active = range === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeRange(item.id)}
                  className={`relative rounded-xl px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#525252] hover:text-[#171717]'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {range === 'custom' && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-[#171717] bg-[#FFFEF5] px-4 py-2.5 text-xs font-bold text-[#171717]">
          <Calendar className="h-4 w-4 text-[#2563EB]" />
          <label className="flex items-center gap-2">
            <span>From</span>
            <input
              type="date"
              value={customStart}
              onChange={(e) => onChangeCustomStart(e.target.value)}
              className="rounded-lg border border-[#D4D4D8] bg-white px-2.5 py-1 text-xs font-semibold outline-none focus:border-[#2563EB]"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>To</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => onChangeCustomEnd(e.target.value)}
              className="rounded-lg border border-[#D4D4D8] bg-white px-2.5 py-1 text-xs font-semibold outline-none focus:border-[#2563EB]"
            />
          </label>
        </div>
      )}
    </div>
  )
}
