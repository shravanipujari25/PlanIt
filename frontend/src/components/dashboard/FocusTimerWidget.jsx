import { useState } from 'react'
import { Play, Pause, Square, RotateCcw, Settings2 } from 'lucide-react'
import { useTimer } from '../../context/TimerContext'
import { usePlanIt } from '../../context/PlanItContext'
import { useToast } from '../../context/ToastContext'

function formatTimerMs(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(totalSec / 3600)
  const mins = Math.floor((totalSec % 3600) / 60)
  const secs = totalSec % 60
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(
      2,
      '0'
    )}:${String(secs).padStart(2, '0')}`
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export default function FocusTimerWidget() {
  const {
    mode,
    phase,
    config,
    selectedTaskId,
    isRunning,
    hasStarted,
    displayMs,
    setSelectedTaskId,
    start,
    pause,
    resume,
    reset,
    stopAndLog,
    switchMode,
    switchPhase,
    updateConfig,
  } = useTimer()
  const { tasks, addFocusSession } = usePlanIt()
  const { showToast } = useToast()
  const [showCustom, setShowCustom] = useState(false)

  const activeTasks = tasks.filter((t) => !t.archived && !t.completed)
  const selectedTask = tasks.find((t) => t.id === selectedTaskId)

  const handleStop = async () => {
    const session = await stopAndLog(selectedTask?.title || 'Focus Session')
    if (session) {
      addFocusSession(session)
      showToast({
        title: `Logged ${session.durationMinutes}m focus session`,
        type: 'success',
      })
    }
  }

  return (
    <div className="flex h-full flex-col justify-between rounded-3xl border border-[#F2E27D] bg-gradient-to-br from-[#FFF5AD] via-[#FFF29A] to-[#FCE97B] p-5 text-[#171717] shadow-xs">
      {/* Header + Mode Dropdown */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[#171717]">Focus Timer</h2>

        <div className="flex items-center gap-1.5">
          <select
            aria-label="Timer mode"
            value={mode}
            onChange={(e) => switchMode(e.target.value)}
            className="rounded-xl border border-[#E6D15C] bg-white/80 px-2.5 py-1 text-[11px] font-bold text-[#171717] outline-none cursor-pointer"
          >
            <option value="pomodoro">Pomodoro</option>
            <option value="stopwatch">Stopwatch</option>
          </select>

          <button
            type="button"
            onClick={() => setShowCustom((p) => !p)}
            aria-label="Customize timer durations"
            className="flex h-7 w-7 items-center justify-center rounded-xl bg-white/70 text-[#3F3A1D] hover:bg-white cursor-pointer"
          >
            <Settings2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Pomodoro Phase Pills or Custom Durations */}
      {showCustom ? (
        <div className="my-3 grid grid-cols-3 gap-2 rounded-2xl bg-white/75 p-2.5 text-[10px]">
          <label className="font-semibold">
            Focus (m)
            <input
              type="number"
              min="1"
              max="120"
              value={config.focusMinutes}
              onChange={(e) =>
                updateConfig({ focusMinutes: Number(e.target.value) || 25 })
              }
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-2 py-1 text-xs font-bold"
            />
          </label>
          <label className="font-semibold">
            Short (m)
            <input
              type="number"
              min="1"
              max="30"
              value={config.shortBreakMinutes}
              onChange={(e) =>
                updateConfig({
                  shortBreakMinutes: Number(e.target.value) || 5,
                })
              }
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-2 py-1 text-xs font-bold"
            />
          </label>
          <label className="font-semibold">
            Long (m)
            <input
              type="number"
              min="1"
              max="60"
              value={config.longBreakMinutes}
              onChange={(e) =>
                updateConfig({ longBreakMinutes: Number(e.target.value) || 15 })
              }
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-2 py-1 text-xs font-bold"
            />
          </label>
        </div>
      ) : mode === 'pomodoro' ? (
        <div className="mt-3 flex gap-1 rounded-xl bg-white/55 p-1">
          {[
            { id: 'focus', label: 'Focus' },
            { id: 'shortBreak', label: 'Short' },
            { id: 'longBreak', label: 'Long' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => switchPhase(p.id)}
              className={`flex-1 rounded-lg py-1 text-[11px] font-bold transition cursor-pointer ${
                phase === p.id
                  ? 'bg-[#171717] text-white shadow-2xs'
                  : 'text-[#3F3A1D] hover:bg-white/60'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      ) : null}

      {/* Large Timer Display */}
      <div className="my-5 text-center">
        <p className="font-mono text-4xl font-extrabold tracking-tight text-[#171717] sm:text-[42px]">
          {formatTimerMs(displayMs)}
        </p>
        <select
          aria-label="Select task for focus session"
          value={selectedTaskId || ''}
          onChange={(e) => setSelectedTaskId(e.target.value)}
          className="mt-2.5 w-full truncate rounded-xl border border-[#E6D15C]/80 bg-white/75 px-3 py-1.5 text-center text-xs font-semibold text-[#3F3A1D] outline-none cursor-pointer"
        >
          <option value="">General Focus Session</option>
          {activeTasks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-2">
        {!isRunning ? (
          <button
            type="button"
            onClick={hasStarted ? resume : start}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#171717] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#262626] cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{hasStarted ? 'Resume' : 'Start'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={pause}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#171717] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#262626] cursor-pointer"
          >
            <Pause className="h-3.5 w-3.5 fill-current" />
            <span>Pause</span>
          </button>
        )}

        {hasStarted && (
          <button
            type="button"
            onClick={handleStop}
            aria-label="Stop and log session"
            title="Stop & Log Session"
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/85 text-rose-600 shadow-2xs transition hover:bg-white cursor-pointer"
          >
            <Square className="h-4 w-4 fill-current" />
          </button>
        )}

        <button
          type="button"
          onClick={reset}
          aria-label="Reset timer"
          title="Reset"
          className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/85 text-[#171717] shadow-2xs transition hover:bg-white cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
