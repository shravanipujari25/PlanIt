import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X, Lock, CheckCircle2, Calendar } from 'lucide-react'
import { PlantSvg } from './AnimatedPlant'

export default function GardenRewardModal({
  reward,
  unlockedDate,
  lifetimeCompleted,
  onClose,
}) {
  useEffect(() => {
    if (!reward) return
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [reward, onClose])

  if (!reward) return null

  const unlocked = lifetimeCompleted >= reward.threshold

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 12 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md rounded-[28px] border-3 border-[#171717] bg-[#FFFEF5] p-6 shadow-[0_8px_0_#171717]"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reward details"
            className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#171717] bg-white text-[#171717] hover:bg-[#FDE047] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex flex-col items-center text-center">
            <div
              style={{ backgroundColor: reward.badgeColor }}
              className="mb-3 flex h-24 w-24 items-center justify-center rounded-3xl border-2 border-[#171717] shadow-[0_4px_0_#171717]"
            >
              <PlantSvg
                plantType={reward.plantType}
                className={`h-16 w-16 ${unlocked ? '' : 'opacity-45 grayscale'}`}
              />
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#171717] bg-white px-3 py-0.5 text-[10px] font-black uppercase">
              {unlocked ? (
                <>
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                  Unlocked Reward
                </>
              ) : (
                <>
                  <Lock className="h-3 w-3 text-[#737373]" />
                  Upcoming Reward
                </>
              )}
            </span>

            <h3 className="mt-2 text-xl font-black text-[#171717]">
              {reward.title}
            </h3>
            <p className="mt-1 text-sm font-medium text-[#525252]">
              {reward.description}
            </p>

            <div className="mt-4 w-full rounded-2xl border-2 border-[#171717] bg-white p-3.5 text-left text-xs font-bold text-[#171717]">
              <div className="flex items-center justify-between">
                <span className="text-[#737373]">Milestone requirement</span>
                <span>{reward.threshold} completed tasks</span>
              </div>
              {unlocked && unlockedDate && (
                <div className="mt-2 flex items-center justify-between border-t border-[#E5E7EB] pt-2">
                  <span className="inline-flex items-center gap-1 text-[#737373]">
                    <Calendar className="h-3.5 w-3.5" />
                    Unlocked on
                  </span>
                  <span className="text-[#2563EB]">{unlockedDate}</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
