import { SlidersHorizontal } from 'lucide-react'
import { usePlanIt } from '../../context/PlanItContext'

function getGreetingPrefix() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function GreetingHeader({ onOpenCustomize }) {
  const { user } = usePlanIt()
  const firstName = user.fullName.split(' ')[0] || user.fullName
  const greeting = getGreetingPrefix()

  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          <span className="font-semibold text-[#737373] dark:text-slate-400">
            {greeting},{' '}
          </span>
          <span className="text-[#171717] dark:text-white">{firstName}!</span>
        </h1>
        <p className="mt-1 text-sm text-[#737373] dark:text-slate-400">
          Here&apos;s your productivity snapshot for today.
        </p>
      </div>

      <button
        type="button"
        onClick={onOpenCustomize}
        className="inline-flex items-center gap-2 self-start rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-xs font-semibold text-[#171717] shadow-2xs transition hover:bg-[#FAFAFA] sm:self-auto dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 cursor-pointer"
      >
        <SlidersHorizontal className="h-3.5 w-3.5 text-[#1677EF]" />
        <span>Customize</span>
      </button>
    </div>
  )
}
