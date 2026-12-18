import { BREAK_DURATIONS } from '../../config/coffeeTypes'

export default function BreakSelector({ value, onChange }) {
  return (
    <div>
      <span className="block text-[10px] font-bold tracking-[0.2em] text-[#2142C5]/75 uppercase">
        Refill break
      </span>
      <div className="mt-2 flex flex-wrap gap-2.5">
        {BREAK_DURATIONS.map((mins) => {
          const active = value === mins
          return (
            <button
              key={mins}
              type="button"
              onClick={() => onChange(mins)}
              aria-pressed={active}
              className={`rounded-full border px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                active
                  ? 'border-[#2142C5] bg-[#2142C5] text-white'
                  : 'border-[#C7D2FE] bg-white text-[#2142C5] hover:border-[#2142C5]'
              }`}
            >
              {mins} min
            </button>
          )
        })}
      </div>
    </div>
  )
}
