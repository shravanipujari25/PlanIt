import { ArrowRight } from 'lucide-react'
import { COFFEE_TYPES, getCoffeeById } from '../../config/coffeeTypes'
import CoffeeSelectionCard from './CoffeeSelectionCard'
import FocusTaskSelector from './FocusTaskSelector'
import BreakSelector from './BreakSelector'

export default function BrewMenu({
  selectedCoffeeId,
  onSelectCoffee,
  tasks,
  selectedTaskId,
  sessionTitle,
  onSelectTask,
  onChangeTitle,
  breakMinutes,
  onChangeBreakMinutes,
  onStartBrewing,
}) {
  const activeCoffee = getCoffeeById(selectedCoffeeId)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial-serif text-3xl leading-tight font-normal text-[#14265C] sm:text-4xl">
          What are we
          <br />
          <span className="italic text-[#2142C5]">brewing today?</span>
        </h1>
      </div>

      {/* Three Vertically Oriented Coffee Selection Cards */}
      <div>
        <div className="grid grid-cols-3 gap-3">
          {COFFEE_TYPES.map((coffee) => (
            <CoffeeSelectionCard
              key={coffee.id}
              coffee={coffee}
              selected={selectedCoffeeId === coffee.id}
              onSelect={onSelectCoffee}
            />
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[10px] font-bold tracking-[0.18em] text-[#2142C5] uppercase">
            {activeCoffee.subtitle}
          </span>
          <span className="text-[#2142C5]/70">
            Tap a cup to set the timer.
          </span>
        </div>
      </div>

      {/* Order For (Task Selection / Custom Title) */}
      <FocusTaskSelector
        tasks={tasks}
        selectedTaskId={selectedTaskId}
        sessionTitle={sessionTitle}
        onSelectTask={onSelectTask}
        onChangeTitle={onChangeTitle}
      />

      {/* Refill Break */}
      <BreakSelector value={breakMinutes} onChange={onChangeBreakMinutes} />

      {/* Start Stirring CTA */}
      <button
        type="button"
        onClick={onStartBrewing}
        className="flex w-full items-center justify-between rounded-full bg-[#2142C5] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#14265C] cursor-pointer"
      >
        <span>Start stirring</span>
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/40 bg-white/15">
          <ArrowRight className="h-4 w-4" />
        </span>
      </button>
    </div>
  )
}
