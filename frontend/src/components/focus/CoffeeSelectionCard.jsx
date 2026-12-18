import { motion } from 'motion/react'
import { Check } from 'lucide-react'
import CoffeeCup from './CoffeeCup'

export default function CoffeeSelectionCard({
  coffee,
  selected,
  onSelect,
}) {
  return (
    <motion.button
      type="button"
      onClick={() => onSelect(coffee.id)}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      aria-pressed={selected}
      className={`relative flex flex-col items-center justify-between rounded-2xl border px-3 py-5 text-center transition-colors cursor-pointer ${
        selected
          ? 'border-[#2142C5] bg-[#2142C5] text-white'
          : 'border-[#C7D2FE] bg-white text-[#2142C5] hover:border-[#2142C5]'
      }`}
    >
      {/* Top Row: Index & Selection Indicator */}
      <div className="flex w-full items-center justify-between text-[10px] font-bold tracking-widest">
        <span className={selected ? 'text-white/75' : 'text-[#2142C5]/60'}>
          {coffee.index}
        </span>
        <span
          className={`flex h-4 w-4 items-center justify-center rounded-full border ${
            selected
              ? 'border-white bg-white text-[#2142C5]'
              : 'border-[#C7D2FE] bg-transparent'
          }`}
        >
          {selected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
        </span>
      </div>

      {/* Hand-Drawn Cup Illustration */}
      <div className="my-4">
        <CoffeeCup
          type={coffee.id}
          strokeColor={selected ? '#FFFFFF' : '#2142C5'}
          className="h-14 w-14"
        />
      </div>

      {/* Large Serif Duration + Italic min + Uppercase Name */}
      <div>
        <div className="flex items-baseline justify-center gap-1">
          <span className="font-editorial-serif text-3xl leading-none font-normal">
            {coffee.durationMinutes}
          </span>
          <span className="font-editorial-serif text-xs italic opacity-85">
            min
          </span>
        </div>
        <p className="mt-2 text-[10px] font-bold tracking-[0.18em] uppercase">
          {coffee.name}
        </p>
      </div>
    </motion.button>
  )
}
