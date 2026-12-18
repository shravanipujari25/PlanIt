import { motion } from 'motion/react'
import { Sparkles } from 'lucide-react'
import { LOYALTY_CARD_SIZE } from '../../config/coffeeTypes'
import CoffeeCup from './CoffeeCup'

function formatHoursMinutes(totalMinutes) {
  const hrs = Math.floor(totalMinutes / 60)
  const mins = totalMinutes % 60
  if (hrs === 0) return `${mins}m`
  return `${hrs}h ${String(mins).padStart(2, '0')}m`
}

export default function FocusClubCard({ focusSessions }) {
  const totalCups = focusSessions.length
  const totalMinutes = focusSessions.reduce(
    (sum, s) => sum + (s.durationMinutes || 0),
    0
  )

  const completedCards = Math.floor(totalCups / LOYALTY_CARD_SIZE)
  const currentCardCups =
    totalCups > 0 && totalCups % LOYALTY_CARD_SIZE === 0
      ? LOYALTY_CARD_SIZE
      : totalCups % LOYALTY_CARD_SIZE
  const cardFull = totalCups > 0 && currentCardCups === LOYALTY_CARD_SIZE

  return (
    <div className="space-y-4">
      <h2 className="font-editorial-serif text-2xl leading-snug font-normal text-[#14265C] sm:text-3xl">
        {totalCups} {totalCups === 1 ? 'cup' : 'cups'},{' '}
        <span className="italic text-[#2142C5]">
          {formatHoursMinutes(totalMinutes)}
        </span>{' '}
        of quiet focus.
      </h2>

      {/* Solid Cobalt-Blue Loyalty Card */}
      <div className="rounded-3xl bg-[#2142C5] p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-editorial-serif text-xl italic">Focus club</p>
            {completedCards > 0 && (
              <p className="mt-0.5 text-[10px] font-bold tracking-widest text-white/70 uppercase">
                {completedCards} {completedCards === 1 ? 'card' : 'cards'} completed
              </p>
            )}
          </div>
          <span className="rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[10px] font-bold tracking-[0.18em] uppercase">
            {currentCardCups} / {LOYALTY_CARD_SIZE} cups
          </span>
        </div>

        {/* 8 Illustrated Coffee Cup Slots (2 rows of 4) */}
        <div className="mt-6 grid grid-cols-4 gap-3">
          {Array.from({ length: LOYALTY_CARD_SIZE }, (_, i) => {
            const filled = i < currentCardCups
            const isRewardSlot = i === LOYALTY_CARD_SIZE - 1
            return (
              <motion.div
                key={i}
                initial={filled ? { scale: 1.18, opacity: 0.5 } : false}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className={`flex h-14 items-center justify-center rounded-2xl border ${
                  filled
                    ? 'border-white bg-white text-[#2142C5]'
                    : 'border-white/35 bg-transparent text-white/60'
                }`}
              >
                {isRewardSlot && !filled ? (
                  <Sparkles className="h-5 w-5" />
                ) : (
                  <CoffeeCup
                    type="cappuccino"
                    strokeColor={filled ? '#2142C5' : 'rgba(255,255,255,0.65)'}
                    className="h-8 w-8"
                  />
                )}
              </motion.div>
            )
          })}
        </div>

        {cardFull && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl bg-[#FDE047] px-4 py-2.5 text-xs font-bold text-[#14265C]">
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>Your little café regular! A full loyalty card achieved.</span>
          </div>
        )}
      </div>
    </div>
  )
}
