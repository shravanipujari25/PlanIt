import { motion } from 'motion/react'
import { Check } from 'lucide-react'

function MiniDashboardPreview({ variant }) {
  if (variant === 'system') {
    return (
      <div className="relative flex h-28 w-full overflow-hidden rounded-xl border border-[#E5E7EB] dark:border-slate-700">
        {/* Left Half: Light */}
        <div className="flex w-1/2 flex-col gap-2 bg-[#FAFAFA] p-2.5">
          <div className="h-2.5 w-10 rounded-full bg-[#1677EF]" />
          <div className="flex-1 rounded-lg border border-[#E5E7EB] bg-white p-2">
            <div className="h-1.5 w-12 rounded-full bg-[#171717]/70" />
            <div className="mt-1.5 h-1.5 w-8 rounded-full bg-[#E5E7EB]" />
          </div>
        </div>
        {/* Right Half: Dark */}
        <div className="flex w-1/2 flex-col gap-2 bg-slate-950 p-2.5">
          <div className="h-2.5 w-10 rounded-full bg-[#20C4E8]" />
          <div className="flex-1 rounded-lg border border-slate-800 bg-slate-900 p-2">
            <div className="h-1.5 w-12 rounded-full bg-slate-200/80" />
            <div className="mt-1.5 h-1.5 w-8 rounded-full bg-slate-700" />
          </div>
        </div>
      </div>
    )
  }

  const isDark = variant === 'dark'

  return (
    <div
      className={`flex h-28 w-full gap-2 overflow-hidden rounded-xl border p-2.5 ${
        isDark
          ? 'border-slate-700 bg-slate-950'
          : 'border-[#E5E7EB] bg-[#FAFAFA]'
      }`}
    >
      {/* Mini Sidebar */}
      <div
        className={`flex w-1/4 flex-col gap-1.5 rounded-lg p-1.5 ${
          isDark ? 'bg-slate-900' : 'bg-white border border-[#E5E7EB]/80'
        }`}
      >
        <div className="h-2 w-full rounded-full bg-[#1677EF]" />
        <div
          className={`h-1.5 w-3/4 rounded-full ${
            isDark ? 'bg-slate-700' : 'bg-[#E5E7EB]'
          }`}
        />
        <div
          className={`h-1.5 w-4/5 rounded-full ${
            isDark ? 'bg-slate-700' : 'bg-[#E5E7EB]'
          }`}
        />
      </div>

      {/* Mini Main Area */}
      <div className="flex flex-1 flex-col gap-2">
        <div
          className={`flex items-center justify-between rounded-lg px-2 py-1.5 ${
            isDark ? 'bg-slate-900' : 'bg-white border border-[#E5E7EB]/80'
          }`}
        >
          <div
            className={`h-2 w-12 rounded-full ${
              isDark ? 'bg-slate-200' : 'bg-[#171717]/80'
            }`}
          />
          <div className="h-2 w-5 rounded-full bg-[#20C4E8]" />
        </div>
        <div
          className={`flex-1 rounded-lg p-2 ${
            isDark ? 'bg-slate-900' : 'bg-white border border-[#E5E7EB]/80'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#1677EF]" />
            <div
              className={`h-1.5 w-16 rounded-full ${
                isDark ? 'bg-slate-300' : 'bg-[#171717]/70'
              }`}
            />
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${
                isDark ? 'bg-slate-700' : 'bg-[#D4D4D8]'
              }`}
            />
            <div
              className={`h-1.5 w-12 rounded-full ${
                isDark ? 'bg-slate-700' : 'bg-[#E5E7EB]'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ThemeCard({
  id,
  title,
  description,
  icon: Icon,
  selected,
  onSelect,
}) {
  return (
    <motion.button
      type="button"
      onClick={() => onSelect(id)}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.985 }}
      aria-pressed={selected}
      className={`relative flex flex-col rounded-2xl border p-4 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1677EF] ${
        selected
          ? 'border-[#1677EF] bg-[#1677EF]/5 ring-2 ring-[#1677EF]/20 dark:bg-[#1677EF]/15'
          : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
      }`}
    >
      {/* Selected Checkmark */}
      {selected && (
        <span className="absolute top-3 right-3 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[#1677EF] text-white shadow-xs">
          <Check className="h-3.5 w-3.5 stroke-[3]" />
        </span>
      )}

      <MiniDashboardPreview variant={id} />

      <div className="mt-4 flex items-center gap-2">
        <Icon
          className={`h-4 w-4 ${
            selected ? 'text-[#1677EF]' : 'text-[#737373] dark:text-slate-400'
          }`}
        />
        <span className="text-sm font-bold text-[#171717] dark:text-slate-100">
          {title}
        </span>
      </div>
      <p className="mt-1 text-xs text-[#737373] dark:text-slate-400">
        {description}
      </p>
    </motion.button>
  )
}
