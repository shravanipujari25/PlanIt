import { useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import AnimatedPlant from './AnimatedPlant'
import SeasonalGarden from './SeasonalGarden'

const PLANT_SLOTS = {
  'ms-seed': { left: '16%', top: '76%' },
  'ms-sprout': { left: '25%', top: '72%' },
  'ms-flower': { left: '35%', top: '75%' },
  'ms-sunflower': { left: '46%', top: '67%' },
  'ms-tree': { left: '19%', top: '54%' },
  'ms-butterflies': { left: '40%', top: '45%' },
  'ms-cherry': { left: '72%', top: '52%' },
  'ms-pond': { left: '61%', top: '77%' },
  'ms-meadow': { left: '54%', top: '64%' },
  'ms-cottage': { left: '84%', top: '58%' },
  'ms-forest': { left: '10%', top: '50%' },
  'ms-paradise': { left: '50%', top: '28%' },
}

export default function GardenLandscape({
  milestones,
  lifetimeCompleted,
  unlockedDates,
  monthIndex,
  onSelectReward,
}) {
  const containerRef = useRef(null)
  const isInView = useInView(containerRef, { margin: '-40px' })
  const prefersReduced = useReducedMotion()
  const [parallax, setParallax] = useState({ x: 0, y: 0 })

  const handleMouseMove = (e) => {
    if (prefersReduced || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setParallax({ x: nx * 10, y: ny * 6 })
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setParallax({ x: 0, y: 0 })}
      className="relative h-[340px] w-full overflow-hidden rounded-[28px] border-3 border-[#171717] bg-gradient-to-b from-[#E0F2FE] via-[#F0FDF4] to-[#DCFCE7] shadow-[0_6px_0_#171717] sm:h-[390px]"
    >
      {/* Seasonal Overlay */}
      <SeasonalGarden monthIndex={monthIndex} isInView={isInView} />

      {/* Cheerful Sun */}
      <motion.div
        animate={
          !prefersReduced && isInView
            ? { rotate: 360, x: parallax.x * -0.4, y: parallax.y * -0.4 }
            : undefined
        }
        transition={{
          rotate: { duration: 40, repeat: Infinity, ease: 'linear' },
        }}
        aria-hidden="true"
        className="pointer-events-none absolute top-5 right-7 z-10 h-14 w-14 rounded-full border-3 border-[#171717] bg-[#FDE047] shadow-[0_0_24px_rgba(253,224,71,0.75)]"
      />

      {/* Drifting Clouds */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 120 48"
        className="pointer-events-none absolute top-10 left-[22%] z-10 h-10 w-24 opacity-85"
        animate={
          !prefersReduced && isInView ? { x: [0, 26, 0] } : undefined
        }
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        fill="none"
      >
        <path
          d="M22 36H94C102 36 108 30 108 23C108 16.5 103 11 96 10.2C93 4 86 0 78 0C68 0 60 6 57 14C54 12.5 50 12 46 12C36 12 28 19 27 28C23 28.5 20 31.5 20 35"
          fill="#FFFFFF"
          stroke="#171717"
          strokeWidth="2.5"
        />
      </motion.svg>

      {/* Rolling Hills, Pathway, Wooden Fence & Stones */}
      <svg
        aria-hidden="true"
        viewBox="0 0 900 380"
        preserveAspectRatio="none"
        style={{
          transform: `translate3d(${parallax.x * 0.35}px, ${parallax.y * 0.35}px, 0)`,
        }}
        className="pointer-events-none absolute inset-0 h-full w-full transition-transform duration-200 ease-out"
        fill="none"
      >
        {/* Back Sage Hill */}
        <path
          d="M0 225C190 155 370 175 560 215C730 250 820 190 900 180V380H0V225Z"
          fill="#BBF7D0"
          stroke="#171717"
          strokeWidth="3"
        />
        {/* Foreground Meadow Hill */}
        <path
          d="M0 265C220 225 460 290 680 250C790 230 855 245 900 260V380H0V265Z"
          fill="#86EFAC"
          stroke="#171717"
          strokeWidth="3"
        />
        {/* Garden Soil Patch */}
        <ellipse
          cx="230"
          cy="315"
          rx="145"
          ry="28"
          fill="#D6B88D"
          stroke="#171717"
          strokeWidth="2.5"
        />
        {/* Winding Stone Pathway */}
        <path
          d="M365 378C385 330 430 305 490 285"
          stroke="#E5E7EB"
          strokeWidth="28"
          strokeLinecap="round"
        />
        {/* Wooden Fence */}
        <g stroke="#171717" strokeWidth="2.2" fill="#FDBA74">
          <rect x="65" y="218" width="10" height="36" rx="2" />
          <rect x="105" y="215" width="10" height="36" rx="2" />
          <rect x="145" y="212" width="10" height="36" rx="2" />
          <rect x="55" y="227" width="110" height="7" rx="2" />
        </g>
        {/* Decorative Stones */}
        <ellipse cx="320" cy="336" rx="10" ry="6" fill="#CBD5E1" stroke="#171717" strokeWidth="2" />
        <ellipse cx="342" cy="342" rx="7" ry="4.5" fill="#94A3B8" stroke="#171717" strokeWidth="2" />
      </svg>

      {/* Unlocked Interactive Plants & Landmarks */}
      <div className="relative z-20 h-full w-full">
        {milestones.map((ms) => (
          <AnimatedPlant
            key={ms.id}
            milestone={ms}
            unlocked={lifetimeCompleted >= ms.threshold}
            unlockedDate={unlockedDates[ms.id] || null}
            style={PLANT_SLOTS[ms.id] || { left: '50%', top: '65%' }}
            isInView={isInView}
            onSelect={onSelectReward}
          />
        ))}
      </div>

      {/* Helper Hint */}
      <div className="pointer-events-none absolute right-3 bottom-3 z-20 rounded-full border border-[#171717]/20 bg-white/85 px-3 py-1 text-[10px] font-bold text-[#525252]">
        Click any plant to inspect its story
      </div>
    </div>
  )
}
