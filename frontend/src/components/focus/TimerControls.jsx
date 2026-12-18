import { RotateCcw, Play, Pause } from 'lucide-react'

export default function TimerControls({
  status,
  onPause,
  onResume,
  onRequestReset,
  onAddFiveMinutes,
}) {
  const isRunning = status === 'running'

  return (
    <div className="flex items-center justify-center gap-6">
      {/* Reset Button */}
      <button
        type="button"
        onClick={onRequestReset}
        aria-label="Reset brew session"
        title="Reset"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C7D2FE] bg-white text-[#2142C5] transition hover:border-[#2142C5] cursor-pointer"
      >
        <RotateCcw className="h-4 w-4" />
      </button>

      {/* Large Circular Cobalt-Blue Play / Pause Button */}
      <button
        type="button"
        onClick={isRunning ? onPause : onResume}
        aria-label={isRunning ? 'Pause timer' : 'Resume timer'}
        className="flex h-16 w-16 items-center justify-center rounded-full bg-[#2142C5] text-white shadow-md transition hover:scale-105 hover:bg-[#14265C] cursor-pointer"
      >
        {isRunning ? (
          <Pause className="h-6 w-6 fill-current" />
        ) : (
          <Play className="ml-0.5 h-6 w-6 fill-current" />
        )}
      </button>

      {/* + 5 min Button */}
      <button
        type="button"
        onClick={onAddFiveMinutes}
        className="rounded-full border border-[#C7D2FE] bg-white px-4 py-2.5 text-xs font-bold text-[#2142C5] transition hover:border-[#2142C5] cursor-pointer"
      >
        + 5 min
      </button>
    </div>
  )
}
