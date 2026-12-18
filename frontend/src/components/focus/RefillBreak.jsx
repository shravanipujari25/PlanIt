import { Play, Pause, SkipForward, ArrowRight } from 'lucide-react'
import { FillableBrewCup } from './CoffeeCup'

function formatMMSS(sec) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function RefillBreak({
  status,
  breakRemainingSeconds,
  onPauseBreak,
  onResumeBreak,
  onSkipBreak,
  onStartNextFocus,
}) {
  const isBreakDone = status === 'break_done'
  const isRunning = status === 'break_running'

  return (
    <div className="mx-auto flex max-w-md flex-col items-center space-y-6 py-4 text-center">
      <div>
        <span className="text-[10px] font-bold tracking-[0.22em] text-[#2142C5]/75 uppercase">
          Refill Break
        </span>
        <h2 className="font-editorial-serif mt-1 text-3xl font-normal text-[#14265C] sm:text-4xl">
          {isBreakDone ? (
            <>
              Ready for <span className="italic text-[#2142C5]">another brew?</span>
            </>
          ) : (
            <>
              Time for a <span className="italic text-[#2142C5]">little refill.</span>
            </>
          )}
        </h2>
      </div>

      {/* Completed Steaming Coffee Cup */}
      <div className="flex h-44 w-44 items-center justify-center rounded-full border border-dashed border-[#C7D2FE] bg-[#FFFEFA]">
        <svg viewBox="0 0 110 100" className="h-32 w-32" fill="none">
          <line
            x1="14"
            y1="82"
            x2="96"
            y2="82"
            stroke="#2142C5"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <FillableBrewCup progress={1} showSteam x={34} y={48} />
        </svg>
      </div>

      <div aria-live="polite">
        <p className="font-editorial-serif text-5xl font-normal text-[#14265C]">
          {formatMMSS(breakRemainingSeconds)}
        </p>
        <p className="mt-1 text-xs font-medium text-[#2142C5]/75">
          {isBreakDone
            ? 'Your cup is refreshed and ready.'
            : 'Stretch, sip water, and rest your eyes.'}
        </p>
      </div>

      {isBreakDone ? (
        <button
          type="button"
          onClick={onStartNextFocus}
          className="flex items-center gap-2 rounded-full bg-[#2142C5] px-6 py-3.5 text-xs font-semibold text-white transition hover:bg-[#14265C] cursor-pointer"
        >
          <span>Start next focus session</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={isRunning ? onPauseBreak : onResumeBreak}
            className="inline-flex items-center gap-2 rounded-full bg-[#2142C5] px-5 py-3 text-xs font-semibold text-white hover:bg-[#14265C] cursor-pointer"
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4" />
                Pause break
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Resume break
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onSkipBreak}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C7D2FE] bg-white px-5 py-3 text-xs font-bold text-[#2142C5] hover:border-[#2142C5] cursor-pointer"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Skip break
          </button>
        </div>
      )}
    </div>
  )
}
