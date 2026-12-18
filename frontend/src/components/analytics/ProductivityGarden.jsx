import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sprout } from 'lucide-react'
import {
  GARDEN_MILESTONES,
  getUnlockedMilestones,
  getNextMilestone,
} from '../../config/gardenMilestones'
import GardenLandscape from './GardenLandscape'
import GardenMilestone from './GardenMilestone'
import GardenRewardModal from './GardenRewardModal'
import { PlantSvg } from './AnimatedPlant'

export default function ProductivityGarden({
  lifetimeCompleted,
  unlockedDates,
  monthIndex,
}) {
  const [selectedReward, setSelectedReward] = useState(null)

  const unlockedList = getUnlockedMilestones(lifetimeCompleted)
  const nextMilestone = getNextMilestone(lifetimeCompleted)

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-black text-[#171717] sm:text-xl">
            The Productivity Garden
          </h2>
          <p className="text-xs font-medium text-[#737373]">
            Lifetime garden growth — every completed personal task plants a permanent seed.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#DCFCE7] px-3 py-1 text-xs font-black text-[#14532D]">
          <Sprout className="h-3.5 w-3.5" />
          {lifetimeCompleted} Lifetime Tasks
        </span>
      </div>

      {lifetimeCompleted === 0 ? (
        <div className="flex flex-col items-center rounded-[28px] border-3 border-dashed border-[#171717] bg-[#FFFEF5] px-6 py-10 text-center">
          <PlantSvg plantType="seed" className="mb-3 h-16 w-16" />
          <h3 className="text-lg font-black text-[#171717]">
            Every beautiful garden begins with a tiny seed.
          </h3>
          <p className="mt-1 max-w-md text-xs font-medium text-[#737373]">
            Your little garden is waiting to bloom. Complete your first personal task to plant your first seed!
          </p>
          <Link
            to="/tasks"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] hover:bg-[#1D4ED8]"
          >
            Go to My Tasks
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <GardenLandscape
          milestones={GARDEN_MILESTONES}
          lifetimeCompleted={lifetimeCompleted}
          unlockedDates={unlockedDates}
          monthIndex={monthIndex}
          onSelectReward={(ms, date) =>
            setSelectedReward({ reward: ms, date })
          }
        />
      )}

      <GardenMilestone
        lifetimeCompleted={lifetimeCompleted}
        nextMilestone={nextMilestone}
        unlockedCount={unlockedList.length}
        totalMilestones={GARDEN_MILESTONES.length}
        onSelectMilestone={(ms, date) =>
          setSelectedReward({ reward: ms, date })
        }
      />

      {/* Plant Collection Strip */}
      <div className="rounded-3xl border-2 border-[#171717] bg-white p-4">
        <p className="mb-2.5 text-[11px] font-black tracking-wider text-[#525252] uppercase">
          Garden Collection ({unlockedList.length}/{GARDEN_MILESTONES.length})
        </p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-12">
          {GARDEN_MILESTONES.map((ms) => {
            const isUnlocked = lifetimeCompleted >= ms.threshold
            return (
              <button
                key={ms.id}
                type="button"
                onClick={() =>
                  setSelectedReward({
                    reward: ms,
                    date: unlockedDates[ms.id] || null,
                  })
                }
                title={`${ms.rewardName} (${ms.threshold} tasks)`}
                className={`flex flex-col items-center rounded-2xl border p-2 text-center transition cursor-pointer ${
                  isUnlocked
                    ? 'border-[#171717] bg-[#FFFEF5] hover:-translate-y-0.5'
                    : 'border-dashed border-[#D4D4D8] bg-[#FAFAFA] opacity-55 hover:opacity-80'
                }`}
              >
                <PlantSvg
                  plantType={ms.plantType}
                  className={`h-8 w-8 ${isUnlocked ? '' : 'grayscale'}`}
                />
                <span className="mt-1 line-clamp-1 text-[9px] font-extrabold text-[#171717]">
                  {ms.threshold}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <GardenRewardModal
        reward={selectedReward?.reward || null}
        unlockedDate={selectedReward?.date || null}
        lifetimeCompleted={lifetimeCompleted}
        onClose={() => setSelectedReward(null)}
      />
    </section>
  )
}
