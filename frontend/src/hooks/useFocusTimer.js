import { useState, useEffect, useCallback, useRef } from 'react'
import { getCoffeeById } from '../config/coffeeTypes'
import * as focusService from '../services/focusService'

const STORAGE_PREFIX = 'planit_focus_room_v1_'

export function getFocusStorageKey(userId) {
  return `${STORAGE_PREFIX}${userId || 'guest'}`
}

function readStoredSession(userId) {
  try {
    const raw = localStorage.getItem(getFocusStorageKey(userId))
    if (raw) return JSON.parse(raw)
  } catch {
    // Ignore storage errors
  }
  return null
}

function writeStoredSession(userId, data) {
  try {
    localStorage.setItem(getFocusStorageKey(userId), JSON.stringify(data))
    window.dispatchEvent(new CustomEvent('planit-focus-state-changed'))
  } catch {
    // Ignore storage errors
  }
}

function computeElapsed(session, nowMs) {
  if (session.status === 'completed') return session.totalDurationSeconds
  if (
    (session.status === 'running' || session.status === 'paused') &&
    session.startTimestamp
  ) {
    const refTime =
      session.status === 'paused' && session.pauseTimestamp
        ? session.pauseTimestamp
        : nowMs
    const activeMs = Math.max(
      0,
      refTime - session.startTimestamp - (session.accumulatedPausedMs || 0)
    )
    return Math.min(session.totalDurationSeconds, Math.floor(activeMs / 1000))
  }
  return 0
}

function computeBreakRemaining(session, nowMs) {
  if (session.status === 'break_done') return 0
  if (
    (session.status === 'break_running' || session.status === 'break_paused') &&
    session.breakStartTimestamp
  ) {
    const refTime =
      session.status === 'break_paused' && session.breakPauseTimestamp
        ? session.breakPauseTimestamp
        : nowMs
    const elapsedBreakMs = Math.max(
      0,
      refTime -
        session.breakStartTimestamp -
        (session.breakAccumulatedPausedMs || 0)
    )
    return Math.max(
      0,
      (session.breakTotalSeconds || 300) - Math.floor(elapsedBreakMs / 1000)
    )
  }
  return session.breakTotalSeconds || 300
}

export function useFocusTimer({ userId, onSessionCompleted }) {
  const [session, setSession] = useState(() => {
    const saved = readStoredSession(userId)
    return (
      saved || {
        sessionId: null,
        coffeeType: 'cappuccino',
        linkedTaskId: null,
        sessionTitle: '',
        totalDurationSeconds: 25 * 60,
        breakDurationMinutes: 5,
        startTimestamp: null,
        pauseTimestamp: null,
        accumulatedPausedMs: 0,
        status: 'idle',
        breakStartTimestamp: null,
        breakPauseTimestamp: null,
        breakAccumulatedPausedMs: 0,
        breakTotalSeconds: 5 * 60,
        completedRecorded: false,
        cupCycleIndex: 1,
      }
    )
  })

  const [now, setNow] = useState(() => Date.now())
  const completingRef = useRef(false)
  const onCompletedRef = useRef(onSessionCompleted)

  useEffect(() => {
    onCompletedRef.current = onSessionCompleted
  }, [onSessionCompleted])

  useEffect(() => {
    writeStoredSession(userId, session)
  }, [userId, session])

  // Hydrate active focus session from backend when userId changes; reset on logout
  useEffect(() => {
    if (!userId) {
      completingRef.current = false
      setSession({
        sessionId: null,
        coffeeType: 'cappuccino',
        linkedTaskId: null,
        sessionTitle: '',
        totalDurationSeconds: 25 * 60,
        breakDurationMinutes: 5,
        startTimestamp: null,
        pauseTimestamp: null,
        accumulatedPausedMs: 0,
        status: 'idle',
        breakStartTimestamp: null,
        breakPauseTimestamp: null,
        breakAccumulatedPausedMs: 0,
        breakTotalSeconds: 5 * 60,
        completedRecorded: false,
        cupCycleIndex: 1,
      })
      return undefined
    }
    let active = true
    focusService.getActiveFocusSession().then((res) => {
      if (!active || !res.ok) return
      const serverSession = res.data?.session
      if (!serverSession) return
      const nowTs = Date.now()
      const elapsedMs = (serverSession.elapsedSeconds || 0) * 1000
      const isPaused = serverSession.status === 'paused'
      const isCompleted = serverSession.status === 'completed'
      setNow(nowTs)
      setSession((prev) => ({
        ...prev,
        sessionId: serverSession.id,
        coffeeType: serverSession.coffeeRewardType || prev.coffeeType || 'cappuccino',
        linkedTaskId: serverSession.taskId || null,
        sessionTitle: serverSession.sessionTitle || '',
        totalDurationSeconds: serverSession.plannedDurationSeconds || prev.totalDurationSeconds,
        startTimestamp: nowTs - elapsedMs,
        pauseTimestamp: isPaused ? nowTs : null,
        accumulatedPausedMs: 0,
        status: isCompleted ? 'completed' : serverSession.status,
        completedRecorded: isCompleted,
      }))
      if (isCompleted && res.data?.autoCompleted) {
        const coffee = getCoffeeById(serverSession.coffeeRewardType || 'cappuccino')
        onCompletedRef.current?.({
          id: serverSession.id,
          taskId: serverSession.taskId || null,
          taskTitle: serverSession.sessionTitle || `${coffee.label} Focus`,
          mode: 'pomodoro',
          coffeeType: coffee.id,
          coffeeLabel: coffee.label,
          durationMinutes: serverSession.durationMinutes || coffee.durationMinutes,
          startedAt: serverSession.startedAt || new Date().toISOString(),
          completedAt: serverSession.completedAt || new Date().toISOString(),
          status: 'completed',
        })
      }
    })
    return () => {
      active = false
    }
  }, [userId])

  const finalizeFocusCompletion = useCallback(async (currentSession) => {
    if (currentSession.completedRecorded || completingRef.current) return
    completingRef.current = true
    const coffee = getCoffeeById(currentSession.coffeeType)
    let completedSession = null
    if (currentSession.sessionId && !String(currentSession.sessionId).startsWith('fs-')) {
      const res = await focusService.completeFocusSession(currentSession.sessionId)
      if (res.ok && res.data?.session) {
        completedSession = res.data.session
      }
    }
    const payload = {
      id: completedSession?.id || currentSession.sessionId || `fs-${Date.now()}`,
      taskId: currentSession.linkedTaskId || null,
      taskTitle: currentSession.sessionTitle || `${coffee.label} Focus`,
      mode: 'pomodoro',
      coffeeType: completedSession?.coffeeRewardType || currentSession.coffeeType,
      coffeeLabel: coffee.label,
      durationMinutes:
        completedSession?.durationMinutes ||
        Math.round(currentSession.totalDurationSeconds / 60),
      startedAt:
        completedSession?.startedAt ||
        new Date(currentSession.startTimestamp || Date.now()).toISOString(),
      completedAt: completedSession?.completedAt || new Date().toISOString(),
      status: 'completed',
    }
    setSession((prev) => ({
      ...prev,
      status: 'completed',
      completedRecorded: true,
    }))
    onCompletedRef.current?.(payload)
  }, [])

  // Tick every 250ms while running and check completion inside the timer callback
  useEffect(() => {
    if (session.status !== 'running' && session.status !== 'break_running') {
      return undefined
    }

    const checkTick = () => {
      const ts = Date.now()
      setNow(ts)
      if (session.status === 'running') {
        const el = computeElapsed(session, ts)
        if (el >= session.totalDurationSeconds && !session.completedRecorded) {
          finalizeFocusCompletion(session)
        }
      } else if (session.status === 'break_running') {
        const rem = computeBreakRemaining(session, ts)
        if (rem <= 0) {
          setSession((prev) => ({ ...prev, status: 'break_done' }))
        }
      }
    }

    const immediate = setTimeout(checkTick, 0)
    const id = setInterval(checkTick, 250)
    return () => {
      clearTimeout(immediate)
      clearInterval(id)
    }
  }, [session, finalizeFocusCompletion])

  const elapsedSeconds = computeElapsed(session, now)
  const remainingSeconds = Math.max(0, session.totalDurationSeconds - elapsedSeconds)
  const progress =
    session.totalDurationSeconds > 0
      ? Math.min(1, Math.max(0, elapsedSeconds / session.totalDurationSeconds))
      : 0
  const breakRemainingSeconds = computeBreakRemaining(session, now)

  const startSession = useCallback(
    async ({ coffeeType, linkedTaskId, sessionTitle, breakDurationMinutes }) => {
      completingRef.current = false
      const coffee = getCoffeeById(coffeeType)
      const ts = Date.now()
      const plannedDurationSeconds = coffee.durationMinutes * 60
      const cleanTitle = sessionTitle?.trim() || `${coffee.label} focus`
      setNow(ts)
      setSession((prev) => ({
        ...prev,
        sessionId: `fs-${ts}`,
        coffeeType: coffee.id,
        linkedTaskId: linkedTaskId || null,
        sessionTitle: cleanTitle,
        totalDurationSeconds: plannedDurationSeconds,
        breakDurationMinutes: breakDurationMinutes || 5,
        startTimestamp: ts,
        pauseTimestamp: null,
        accumulatedPausedMs: 0,
        status: 'running',
        completedRecorded: false,
      }))
      const isObjectId = linkedTaskId && /^[a-f0-9]{24}$/i.test(String(linkedTaskId))
      const res = await focusService.startFocusSession({
        plannedDurationSeconds,
        taskId: isObjectId ? linkedTaskId : null,
        sessionTitle: cleanTitle,
      })
      if (res.ok && res.data?.session) {
        setSession((prev) => ({
          ...prev,
          sessionId: res.data.session.id,
        }))
      }
    },
    []
  )

  const pauseSession = useCallback(async () => {
    const ts = Date.now()
    setNow(ts)
    let targetId = null
    setSession((prev) => {
      if (prev.status !== 'running') return prev
      targetId = prev.sessionId
      return { ...prev, status: 'paused', pauseTimestamp: ts }
    })
    if (targetId && !String(targetId).startsWith('fs-')) {
      await focusService.pauseFocusSession(targetId)
    }
  }, [])

  const resumeSession = useCallback(async () => {
    const ts = Date.now()
    setNow(ts)
    let targetId = null
    setSession((prev) => {
      if (prev.status !== 'paused' || !prev.pauseTimestamp) return prev
      targetId = prev.sessionId
      const pausedDelta = ts - prev.pauseTimestamp
      return {
        ...prev,
        status: 'running',
        pauseTimestamp: null,
        accumulatedPausedMs: (prev.accumulatedPausedMs || 0) + pausedDelta,
      }
    })
    if (targetId && !String(targetId).startsWith('fs-')) {
      await focusService.resumeFocusSession(targetId)
    }
  }, [])

  const addFiveMinutes = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      totalDurationSeconds: prev.totalDurationSeconds + 5 * 60,
    }))
  }, [])

  const resetSession = useCallback(async () => {
    completingRef.current = false
    let targetId = null
    setSession((prev) => {
      targetId = prev.sessionId
      return {
        ...prev,
        sessionId: null,
        startTimestamp: null,
        pauseTimestamp: null,
        accumulatedPausedMs: 0,
        status: 'idle',
        completedRecorded: false,
      }
    })
    if (targetId && !String(targetId).startsWith('fs-')) {
      await focusService.cancelFocusSession(targetId)
    }
  }, [])

  const startBreak = useCallback(() => {
    const ts = Date.now()
    setNow(ts)
    setSession((prev) => ({
      ...prev,
      status: 'break_running',
      breakStartTimestamp: ts,
      breakPauseTimestamp: null,
      breakAccumulatedPausedMs: 0,
      breakTotalSeconds: (prev.breakDurationMinutes || 5) * 60,
    }))
  }, [])

  const pauseBreak = useCallback(() => {
    const ts = Date.now()
    setNow(ts)
    setSession((prev) =>
      prev.status === 'break_running'
        ? { ...prev, status: 'break_paused', breakPauseTimestamp: ts }
        : prev
    )
  }, [])

  const resumeBreak = useCallback(() => {
    const ts = Date.now()
    setNow(ts)
    setSession((prev) => {
      if (prev.status !== 'break_paused' || !prev.breakPauseTimestamp) return prev
      const delta = ts - prev.breakPauseTimestamp
      return {
        ...prev,
        status: 'break_running',
        breakPauseTimestamp: null,
        breakAccumulatedPausedMs: (prev.breakAccumulatedPausedMs || 0) + delta,
      }
    })
  }, [])

  const finishToMenu = useCallback(() => {
    completingRef.current = false
    setSession((prev) => ({
      ...prev,
      sessionId: null,
      startTimestamp: null,
      pauseTimestamp: null,
      accumulatedPausedMs: 0,
      breakStartTimestamp: null,
      breakPauseTimestamp: null,
      breakAccumulatedPausedMs: 0,
      status: 'idle',
      completedRecorded: false,
      cupCycleIndex: prev.cupCycleIndex >= 4 ? 1 : prev.cupCycleIndex + 1,
    }))
  }, [])

  return {
    session,
    elapsedSeconds,
    remainingSeconds,
    progress,
    breakRemainingSeconds,
    startSession,
    pauseSession,
    resumeSession,
    addFiveMinutes,
    resetSession,
    startBreak,
    pauseBreak,
    resumeBreak,
    finishToMenu,
  }
}
