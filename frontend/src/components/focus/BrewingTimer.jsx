import { ArrowLeft, Maximize2, Minimize2 } from 'lucide-react'
import { getCoffeeById } from '../../config/coffeeTypes'
import CircularBrewProgress from './CircularBrewProgress'
import AnimatedBarista from './AnimatedBarista'
import TimerControls from './TimerControls'
import BrewComplete from './BrewComplete'

function formatMMSS(sec) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function BrewingTimer({
  session,
  elapsedSeconds,
  remainingSeconds,
  progress,
  expanded,
  onToggleExpand,
  onBack,
  onPause,
  onResume,
  onRequestReset,
  onAddFiveMinutes,
  onStartBreak,
  onFinishSession,
}) {
  const coffee = getCoffeeById(session.coffeeType)
  const elapsedMinutes = Math.floor(elapsedSeconds / 60)
  const remainingMinutes = Math.ceil(remainingSeconds / 60)
  const totalMinutes = Math.round(session.totalDurationSeconds / 60)
  const isCompleted = session.status === 'completed'

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center space-y-6 py-2 text-center">
      {/* Top Bar: Minimal Back, CUP X OF 4, 4 Coffee-Bean Indicators, Focus Mode Toggle */}
      <div className="flex w-full items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to brew menu"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C7D2FE] bg-white text-[#2142C5] hover:border-[#2142C5] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center gap-1.5">
          <span className="text-[10px] font-bold tracking-[0.22em] text-[#2142C5]/75 uppercase">
            Cup {session.cupCycleIndex} of 4
          </span>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {[1, 2, 3, 4].map((idx) => {
              const filled = idx <= session.cupCycleIndex
              return (
                <span
                  key={idx}
                  className={`h-2.5 w-3.5 rounded-full border ${
                    filled
                      ? 'border-[#2142C5] bg-[#2142C5]'
                      : 'border-[#C7D2FE] bg-transparent'
                  }`}
                />
              )
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleExpand}
          aria-label={expanded ? 'Exit expanded focus mode' : 'Enter expanded focus mode'}
          title={expanded ? 'Exit focus mode' : 'Distraction-free mode'}
          className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#C7D2FE] bg-white text-[#2142C5] hover:border-[#2142C5] sm:flex cursor-pointer"
        >
          {expanded ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* NOW BREWING + Session Title */}
      <div>
        <span className="text-[10px] font-bold tracking-[0.24em] text-[#2142C5]/75 uppercase">
          Now brewing
        </span>
        <h2 className="font-editorial-serif mt-1 max-w-md truncate text-2xl font-normal text-[#14265C] sm:text-3xl">
          {session.sessionTitle || `${coffee.label} focus`}
        </h2>
      </div>

      {/* Circular Progress Ring + Animated Barista */}
      <CircularBrewProgress progress={progress}>
        <AnimatedBarista progress={progress} status={session.status} />
      </CircularBrewProgress>

      {/* Elapsed Count-Up Typography OR Ready to Sip Completion */}
      {isCompleted ? (
        <BrewComplete
          totalMinutes={totalMinutes}
          onStartBreak={onStartBreak}
          onFinishSession={onFinishSession}
        />
      ) : (
        <>
          <div aria-live="polite" aria-atomic="true">
            <div className="flex items-baseline justify-center gap-1.5">
              <span className="font-editorial-serif text-5xl leading-none font-normal text-[#14265C] sm:text-6xl">
                {elapsedMinutes}
              </span>
              <span className="font-editorial-serif text-xl italic text-[#2142C5]">
                min
              </span>
            </div>
            <p className="mt-2 text-[11px] font-bold tracking-[0.2em] text-[#2142C5]/75 uppercase">
              {remainingMinutes} min to go · {coffee.name}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-[#2142C5]/50">
              {formatMMSS(elapsedSeconds)} elapsed · {formatMMSS(remainingSeconds)} left
            </p>
          </div>

          <TimerControls
            status={session.status}
            onPause={onPause}
            onResume={onResume}
            onRequestReset={onRequestReset}
            onAddFiveMinutes={onAddFiveMinutes}
          />
        </>
      )}
    </div>
  )
}
