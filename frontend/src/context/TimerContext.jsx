import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react'
import { startFocusSession } from '../services/focusService'

const VALID_PRESETS_SECONDS = [900, 1500, 3000]

async function persistFocusSession(session) {
  const seconds = (session.durationMinutes || 25) * 60
  if (!VALID_PRESETS_SECONDS.includes(seconds)) return null
  const isObjectId =
    session.taskId && /^[a-f0-9]{24}$/i.test(String(session.taskId))
  return startFocusSession({
    plannedDurationSeconds: seconds,
    taskId: isObjectId ? session.taskId : null,
    sessionTitle: session.taskTitle || 'Focus Session',
  })
}

const TIMER_STORAGE_KEY = 'planit_timer_state'

const DEFAULT_CONFIG = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
}

const TimerContext = createContext(null)

function loadTimerState() {
  try {
    const raw = localStorage.getItem(TIMER_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // Ignore storage errors
  }
  return null
}

export function TimerProvider({ children }) {
  const saved = loadTimerState()

  const [mode, setMode] = useState(saved?.mode || 'pomodoro') // 'pomodoro' | 'stopwatch'
  const [phase, setPhase] = useState(saved?.phase || 'focus') // 'focus' | 'shortBreak' | 'longBreak'
  const [config, setConfig] = useState(saved?.config || DEFAULT_CONFIG)
  const [selectedTaskId, setSelectedTaskId] = useState(saved?.selectedTaskId || 'task-1')
  const [isRunning, setIsRunning] = useState(Boolean(saved?.isRunning))
  // Timestamp-based tracking so refresh/tab switches never drift
  const [startedAt, setStartedAt] = useState(saved?.startedAt || null)
  const [accumulatedMs, setAccumulatedMs] = useState(saved?.accumulatedMs || 0)
  const [now, setNow] = useState(() => Date.now())
  const [sessions, setSessions] = useState([])
  const completedRef = useRef(false)

  const getPhaseDurationMs = useCallback(
    (p = phase, cfg = config) => {
      if (p === 'shortBreak') return cfg.shortBreakMinutes * 60 * 1000
      if (p === 'longBreak') return cfg.longBreakMinutes * 60 * 1000
      return cfg.focusMinutes * 60 * 1000
    },
    [phase, config]
  )

  // Persist non-sensitive timer state
  useEffect(() => {
    try {
      localStorage.setItem(
        TIMER_STORAGE_KEY,
        JSON.stringify({
          mode,
          phase,
          config,
          selectedTaskId,
          isRunning,
          startedAt,
          accumulatedMs,
        })
      )
    } catch {
      // Ignore storage errors
    }
  }, [mode, phase, config, selectedTaskId, isRunning, startedAt, accumulatedMs])

  // Tick every 250ms while running for crisp UI updates
  useEffect(() => {
    if (!isRunning) return
    const id = setInterval(() => {
      setNow(Date.now())
    }, 250)
    return () => clearInterval(id)
  }, [isRunning])

  const elapsedMs = isRunning && startedAt ? accumulatedMs + (now - startedAt) : accumulatedMs

  const targetMs = mode === 'pomodoro' ? getPhaseDurationMs() : 0
  const remainingMs = mode === 'pomodoro' ? Math.max(0, targetMs - elapsedMs) : 0
  const displayMs = mode === 'pomodoro' ? remainingMs : elapsedMs

  const start = useCallback(() => {
    if (isRunning) return
    completedRef.current = false
    const ts = Date.now()
    setNow(ts)
    setStartedAt(ts)
    setIsRunning(true)
  }, [isRunning])

  const pause = useCallback(() => {
    if (!isRunning || !startedAt) return
    const ts = Date.now()
    setAccumulatedMs((prev) => prev + (ts - startedAt))
    setStartedAt(null)
    setIsRunning(false)
    setNow(ts)
  }, [isRunning, startedAt])

  const resume = useCallback(() => {
    start()
  }, [start])

  const reset = useCallback(() => {
    completedRef.current = false
    setIsRunning(false)
    setStartedAt(null)
    setAccumulatedMs(0)
    setNow(Date.now())
  }, [])

  const stopAndLog = useCallback(
    async (taskTitle = 'Focus Session') => {
      const totalMs =
        isRunning && startedAt ? accumulatedMs + (Date.now() - startedAt) : accumulatedMs
      const durationMinutes = Math.max(1, Math.round(totalMs / 60000))

      setIsRunning(false)
      setStartedAt(null)
      setAccumulatedMs(0)
      setNow(Date.now())

      if (totalMs >= 15000) {
        const session = {
          id: `fs-${Date.now()}`,
          taskId: selectedTaskId || null,
          taskTitle,
          mode,
          durationMinutes,
          completedAt: new Date().toISOString(),
        }
        setSessions((prev) => [session, ...prev])
        await persistFocusSession(session)
        return session
      }
      return null
    },
    [isRunning, startedAt, accumulatedMs, selectedTaskId, mode]
  )

  // Auto-stop Pomodoro when countdown reaches 0
  useEffect(() => {
    if (mode === 'pomodoro' && isRunning && remainingMs <= 0 && !completedRef.current) {
      completedRef.current = true
      const durationMinutes = Math.max(1, Math.round(targetMs / 60000))
      const session = {
        id: `fs-${Date.now()}`,
        taskId: selectedTaskId || null,
        taskTitle: phase === 'focus' ? 'Pomodoro Focus' : 'Break',
        mode: 'pomodoro',
        durationMinutes,
        completedAt: new Date().toISOString(),
      }
      // Schedule state reset in microtask to satisfy React lint rules
      queueMicrotask(() => {
        setIsRunning(false)
        setStartedAt(null)
        setAccumulatedMs(0)
        if (phase === 'focus') {
          setSessions((prev) => [session, ...prev])
          void persistFocusSession(session)
        }
      })
    }
  }, [mode, isRunning, remainingMs, targetMs, selectedTaskId, phase])

  const switchMode = useCallback((nextMode) => {
    setMode(nextMode)
    setIsRunning(false)
    setStartedAt(null)
    setAccumulatedMs(0)
    setNow(Date.now())
  }, [])

  const switchPhase = useCallback((nextPhase) => {
    setPhase(nextPhase)
    setIsRunning(false)
    setStartedAt(null)
    setAccumulatedMs(0)
    setNow(Date.now())
  }, [])

  const updateConfig = useCallback((nextConfig) => {
    setConfig((prev) => ({ ...prev, ...nextConfig }))
    setIsRunning(false)
    setStartedAt(null)
    setAccumulatedMs(0)
    setNow(Date.now())
  }, [])

  return (
    <TimerContext.Provider
      value={{
        mode,
        phase,
        config,
        selectedTaskId,
        isRunning,
        hasStarted: isRunning || accumulatedMs > 0,
        displayMs,
        elapsedMs,
        targetMs,
        sessions,
        setSessions,
        setSelectedTaskId,
        start,
        pause,
        resume,
        reset,
        stopAndLog,
        switchMode,
        switchPhase,
        updateConfig,
      }}
    >
      {children}
    </TimerContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTimer() {
  const ctx = useContext(TimerContext)
  if (!ctx) throw new Error('useTimer must be used within TimerProvider')
  return ctx
}
