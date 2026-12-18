import { format } from 'date-fns'

export default function FocusSessionHistory({
  focusSessions,
  onBrewNext,
  showBrewButton = true,
}) {
  const sorted = [...focusSessions].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#C7D2FE] pb-2">
        <span className="text-[10px] font-bold tracking-[0.2em] text-[#2142C5]/75 uppercase">
          Today&apos;s focus history
        </span>
        <span className="text-[11px] font-semibold text-[#2142C5]/65">
          {sorted.length} {sorted.length === 1 ? 'brew' : 'brews'}
        </span>
      </div>

      {sorted.length === 0 ? (
        <p className="py-6 text-center text-xs font-medium text-[#2142C5]/65">
          No cups brewed yet. Start your first quiet focus session!
        </p>
      ) : (
        <ul className="divide-y divide-[#E2E8F0]">
          {sorted.slice(0, 8).map((s) => {
            const startTime = s.startedAt || s.completedAt
            const formattedTime = startTime
              ? format(new Date(startTime), 'HH:mm')
              : '--:--'
            const coffeeName = (s.coffeeLabel || s.coffeeType || 'Cappuccino').toUpperCase()

            return (
              <li
                key={s.id}
                className="flex items-center justify-between gap-3 py-3 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="shrink-0 font-mono text-[11px] text-[#2142C5]/70">
                    {formattedTime}
                  </span>
                  <span className="text-[#C7D2FE]">—</span>
                  <span className="truncate font-medium text-[#14265C]">
                    {s.taskTitle || 'Quiet focus'}
                  </span>
                </div>

                <div className="flex shrink-0 items-baseline gap-2.5">
                  <span className="text-[10px] font-bold tracking-wider text-[#2142C5]/75 uppercase">
                    {coffeeName}
                  </span>
                  <span className="font-editorial-serif text-base text-[#14265C]">
                    {s.durationMinutes}m
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {showBrewButton && (
        <button
          type="button"
          onClick={onBrewNext}
          className="w-full rounded-full border border-[#2142C5] bg-transparent py-3 text-xs font-bold text-[#2142C5] transition hover:bg-[#E9EDFA] cursor-pointer"
        >
          Brew the next one
        </button>
      )}
    </div>
  )
}
