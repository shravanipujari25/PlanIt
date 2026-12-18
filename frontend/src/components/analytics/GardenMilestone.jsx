import { motion } from 'motion/react'
import { Sparkles } from 'lucide-react'
import { PlantSvg } from './AnimatedPlant'

export default function GardenMilestone({
  lifetimeCompleted,
  nextMilestone,
  unlockedCount,
  totalMilestones,
  onSelectMilestone,
}) {
  if (!nextMilestone) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-[#171717] bg-[#FDE047] px-5 py-4 shadow-[0_4px_0_#171717]">
        <div className="flex items-center gap-3">
          <Sparkles className="h-6 w-6 text-[#2563EB]" />
          <div>
            <p className="text-sm font-black text-[#171717]">
              Legendary Botanical Paradise Complete!
            </p>
            <p className="text-xs font-semibold text-[#525252]">
              You&apos;ve unlocked all {totalMilestones} garden rewards ({lifetimeCompleted} lifetime tasks).
            </p>
          </div>
        </div>
      </div>
    )
  }

  const remaining = Math.max(0, nextMilestone.threshold - lifetimeCompleted)
  const pct = Math.min(
    100,
    Math.round((lifetimeCompleted / nextMilestone.threshold) * 100)
  )

  return (
    <div className="flex flex-col justify-between gap-4 rounded-3xl border-2 border-[#171717] bg-[#FFFEF5] p-5 shadow-[0_4px_0_#171717] sm:flex-row sm:items-center">
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={() => onSelectMilestone(nextMilestone, null)}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#171717] bg-white hover:bg-[#FEFCE8] cursor-pointer"
          title={`Preview ${nextMilestone.rewardName}`}
        >
          <PlantSvg plantType={nextMilestone.plantType} className="h-10 w-10 opacity-75" />
        </button>

        <div>
          <span className="text-[10px] font-black tracking-wider text-[#2563EB] uppercase">
            Next Garden Milestone • {unlockedCount}/{totalMilestones} Unlocked
          </span>
          <h3 className="text-base font-black text-[#171717]">
            Your {nextMilestone.rewardName.toLowerCase()} is almost ready!
          </h3>
          <p className="text-xs font-semibold text-[#737373]">
            Just {remaining} more completed {remaining === 1 ? 'task' : 'tasks'} to unlock it.
          </p>
        </div>
      </div>

      <div className="w-full sm:w-64">
        <div className="mb-1.5 flex items-center justify-between text-xs font-black text-[#171717]">
          <span>
            {lifetimeCompleted} / {nextMilestone.threshold} tasks
          </span>
          <span className="text-[#2563EB]">{pct}%</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full border-2 border-[#171717] bg-white">
          <motion.div
            initial={false}
            animate={{ width: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 160, damping: 24 }}
            className="h-full bg-[#2563EB]"
          />
        </div>
      </div>
    </div>
  )
}
