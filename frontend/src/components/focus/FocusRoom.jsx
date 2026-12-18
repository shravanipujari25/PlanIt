import { useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { usePlanIt } from '../../context/PlanItContext'
import { useToast } from '../../context/ToastContext'
import { createFocusSession } from '../../services/focusService'
import { useFocusTimer } from '../../hooks/useFocusTimer'
import BrewMenu from './BrewMenu'
import BrewingTimer from './BrewingTimer'
import RefillBreak from './RefillBreak'
import FocusClubCard from './FocusClubCard'
import FocusSessionHistory from './FocusSessionHistory'
import ConfirmDialog from '../ui/ConfirmDialog'

export default function FocusRoom() {
  const { user, tasks, focusSessions, addFocusSession } = usePlanIt()
  const { showToast } = useToast()

  // Setup state
  const [selectedCoffeeId, setSelectedCoffeeId] = useState('cappuccino')
  const [selectedTaskId, setSelectedTaskId] = useState(null)
  const [sessionTitle, setSessionTitle] = useState('')
  const [breakMinutes, setBreakMinutes] = useState(5)

  // UI state
  const [screenOverride, setScreenOverride] = useState(null) // null | 'club'
  const [expanded, setExpanded] = useState(false)
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false)

  const handleSessionCompleted = useCallback(
    async (payload) => {
      addFocusSession(payload)
      try {
        await createFocusSession(payload)
      } catch {
        // Temporary frontend fallback already persisted in PlanItContext
      }
      showToast({
        title: `${payload.coffeeLabel} brewed! +1 cup added to your Focus Club.`,
        type: 'success',
      })
    },
    [addFocusSession, showToast]
  )

  const {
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
  } = useFocusTimer({
    userId: user.id,
    onSessionCompleted: handleSessionCompleted,
  })

  const isTimerScreen =
    session.status === 'running' ||
    session.status === 'paused' ||
    session.status === 'completed'
  const isBreakScreen =
    session.status === 'break_running' ||
    session.status === 'break_paused' ||
    session.status === 'break_done'

  const handleStartBrewing = () => {
    setScreenOverride(null)
    startSession({
      coffeeType: selectedCoffeeId,
      linkedTaskId: selectedTaskId,
      sessionTitle,
      breakDurationMinutes: breakMinutes,
    })
  }

  const handleRequestReset = () => {
    if (elapsedSeconds > 0 && session.status !== 'completed') {
      setResetConfirmOpen(true)
    } else {
      resetSession()
    }
  }

  return (
    <div
      className={`bg-cafe-dots rounded-[32px] border border-[#C7D2FE] p-5 sm:p-8 ${
        expanded ? 'fixed inset-3 z-50 overflow-y-auto shadow-2xl' : ''
      }`}
    >
      {/* Mobile State Tabs when idle */}
      {!isTimerScreen && !isBreakScreen && (
        <div className="mb-6 flex rounded-full border border-[#C7D2FE] bg-white p-1 lg:hidden">
          <button
            type="button"
            onClick={() => setScreenOverride(null)}
            className={`flex-1 rounded-full py-2 text-xs font-bold transition cursor-pointer ${
              screenOverride !== 'club'
                ? 'bg-[#2142C5] text-white'
                : 'text-[#2142C5]'
            }`}
          >
            Choose your brew
          </button>
          <button
            type="button"
            onClick={() => setScreenOverride('club')}
            className={`flex-1 rounded-full py-2 text-xs font-bold transition cursor-pointer ${
              screenOverride === 'club'
                ? 'bg-[#2142C5] text-white'
                : 'text-[#2142C5]'
            }`}
          >
            Focus club
          </button>
        </div>
      )}

      <AnimatePresence mode="wait">
        {isBreakScreen ? (
          <motion.div
            key="break"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <RefillBreak
              status={session.status}
              breakRemainingSeconds={breakRemainingSeconds}
              onPauseBreak={pauseBreak}
              onResumeBreak={resumeBreak}
              onSkipBreak={finishToMenu}
              onStartNextFocus={finishToMenu}
            />
          </motion.div>
        ) : isTimerScreen ? (
          <motion.div
            key="timer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <BrewingTimer
              session={session}
              elapsedSeconds={elapsedSeconds}
              remainingSeconds={remainingSeconds}
              progress={progress}
              expanded={expanded}
              onToggleExpand={() => setExpanded((p) => !p)}
              onBack={handleRequestReset}
              onPause={pauseSession}
              onResume={resumeSession}
              onRequestReset={handleRequestReset}
              onAddFiveMinutes={addFiveMinutes}
              onStartBreak={startBreak}
              onFinishSession={() => {
                finishToMenu()
                setScreenOverride('club')
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="setup"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 gap-10 lg:grid-cols-12"
          >
            {/* Left: Choose your brew */}
            <div
              className={`lg:col-span-7 ${
                screenOverride === 'club' ? 'hidden lg:block' : 'block'
              }`}
            >
              <BrewMenu
                selectedCoffeeId={selectedCoffeeId}
                onSelectCoffee={setSelectedCoffeeId}
                tasks={tasks}
                selectedTaskId={selectedTaskId}
                sessionTitle={sessionTitle}
                onSelectTask={setSelectedTaskId}
                onChangeTitle={setSessionTitle}
                breakMinutes={breakMinutes}
                onChangeBreakMinutes={setBreakMinutes}
                onStartBrewing={handleStartBrewing}
              />
            </div>

            {/* Right: Focus Club Loyalty Card & Today's History */}
            <div
              className={`space-y-8 border-[#C7D2FE] lg:col-span-5 lg:border-l lg:pl-8 ${
                screenOverride === 'club' ? 'block' : 'hidden lg:block'
              }`}
            >
              <FocusClubCard focusSessions={focusSessions} />
              <FocusSessionHistory
                focusSessions={focusSessions}
                showBrewButton={screenOverride === 'club'}
                onBrewNext={() => setScreenOverride(null)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          setResetConfirmOpen(false)
          resetSession()
          setExpanded(false)
        }}
        title="Reset current brew?"
        taskTitle={session.sessionTitle || 'Active focus session'}
        description="Resetting now will empty your cup and will not award a Focus Club cup."
        confirmLabel="Reset Brew"
        cancelLabel="Keep Brewing"
      />
    </div>
  )
}
