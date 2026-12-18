import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

export function PlantSvg({ plantType, className = 'h-14 w-14' }) {
  switch (plantType) {
    case 'seed':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <ellipse cx="24" cy="36" rx="14" ry="5" fill="#A16207" stroke="#171717" strokeWidth="2.2" />
          <path d="M24 22C20 26 20 33 24 35C28 33 28 26 24 22Z" fill="#FDE047" stroke="#171717" strokeWidth="2.2" />
        </svg>
      )
    case 'sprout':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <path d="M24 40V22" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
          <path d="M24 24C24 16 32 13 36 16C36 22 30 26 24 24Z" fill="#4ADE80" stroke="#171717" strokeWidth="2.2" />
          <path d="M24 27C24 19 16 16 12 19C12 25 18 29 24 27Z" fill="#86EFAC" stroke="#171717" strokeWidth="2.2" />
        </svg>
      )
    case 'flower':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <path d="M24 42V22" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
          <circle cx="24" cy="12" r="5" fill="#FDA4AF" stroke="#171717" strokeWidth="2" />
          <circle cx="32" cy="18" r="5" fill="#FDA4AF" stroke="#171717" strokeWidth="2" />
          <circle cx="16" cy="18" r="5" fill="#FDA4AF" stroke="#171717" strokeWidth="2" />
          <circle cx="20" cy="24" r="5" fill="#FDA4AF" stroke="#171717" strokeWidth="2" />
          <circle cx="28" cy="24" r="5" fill="#FDA4AF" stroke="#171717" strokeWidth="2" />
          <circle cx="24" cy="18" r="4.5" fill="#FDE047" stroke="#171717" strokeWidth="2" />
        </svg>
      )
    case 'sunflower':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none">
          <path d="M28 48V24" stroke="#15803D" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="28" cy="18" r="11" fill="#FDE047" stroke="#171717" strokeWidth="2.4" />
          <circle cx="28" cy="18" r="5.5" fill="#92400E" stroke="#171717" strokeWidth="2" />
          <path d="M28 36C22 36 18 32 18 29C22 29 26 32 28 36Z" fill="#4ADE80" stroke="#171717" strokeWidth="2" />
        </svg>
      )
    case 'tree':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="27" y="38" width="10" height="18" rx="3" fill="#92400E" stroke="#171717" strokeWidth="2.4" />
          <circle cx="32" cy="26" r="15" fill="#4ADE80" stroke="#171717" strokeWidth="2.5" />
          <circle cx="22" cy="30" r="10" fill="#86EFAC" stroke="#171717" strokeWidth="2.2" />
          <circle cx="42" cy="30" r="10" fill="#86EFAC" stroke="#171717" strokeWidth="2.2" />
        </svg>
      )
    case 'butterflies':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <ellipse cx="16" cy="20" rx="8" ry="6" fill="#60A5FA" stroke="#171717" strokeWidth="2.2" />
          <ellipse cx="32" cy="20" rx="8" ry="6" fill="#60A5FA" stroke="#171717" strokeWidth="2.2" />
          <ellipse cx="17" cy="30" rx="6" ry="5" fill="#FDE047" stroke="#171717" strokeWidth="2.2" />
          <ellipse cx="31" cy="30" rx="6" ry="5" fill="#FDE047" stroke="#171717" strokeWidth="2.2" />
          <line x1="24" y1="14" x2="24" y2="36" stroke="#171717" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      )
    case 'cherry':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="27" y="38" width="10" height="18" rx="3" fill="#78350F" stroke="#171717" strokeWidth="2.4" />
          <circle cx="32" cy="24" r="15" fill="#FBCFE8" stroke="#171717" strokeWidth="2.5" />
          <circle cx="21" cy="29" r="10" fill="#F9A8D4" stroke="#171717" strokeWidth="2.2" />
          <circle cx="43" cy="29" r="10" fill="#F9A8D4" stroke="#171717" strokeWidth="2.2" />
          <circle cx="30" cy="20" r="2.5" fill="#F43F5E" />
          <circle cx="38" cy="26" r="2.5" fill="#FFFFFF" />
        </svg>
      )
    case 'pond':
      return (
        <svg viewBox="0 0 72 44" className={className} fill="none">
          <ellipse cx="36" cy="24" rx="28" ry="13" fill="#7DD3FC" stroke="#171717" strokeWidth="2.5" />
          <ellipse cx="36" cy="24" rx="18" ry="7" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="5 4" />
          <circle cx="22" cy="22" r="4" fill="#4ADE80" stroke="#171717" strokeWidth="1.8" />
        </svg>
      )
    case 'meadow':
      return (
        <svg viewBox="0 0 64 48" className={className} fill="none">
          <path d="M8 38C16 26 48 26 56 38H8Z" fill="#86EFAC" stroke="#171717" strokeWidth="2.2" />
          <circle cx="20" cy="28" r="4" fill="#C084FC" stroke="#171717" strokeWidth="1.8" />
          <circle cx="32" cy="24" r="4.5" fill="#FDE047" stroke="#171717" strokeWidth="1.8" />
          <circle cx="44" cy="28" r="4" fill="#FDA4AF" stroke="#171717" strokeWidth="1.8" />
        </svg>
      )
    case 'cottage':
      return (
        <svg viewBox="0 0 68 64" className={className} fill="none">
          <rect x="14" y="30" width="40" height="26" rx="4" fill="#FFFEF5" stroke="#171717" strokeWidth="2.5" />
          <path d="M8 32L34 12L60 32H8Z" fill="#FB923C" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="29" y="40" width="10" height="16" rx="2" fill="#92400E" stroke="#171717" strokeWidth="2" />
          <circle cx="21" cy="42" r="4" fill="#BAE6FD" stroke="#171717" strokeWidth="2" />
          <circle cx="47" cy="42" r="4" fill="#BAE6FD" stroke="#171717" strokeWidth="2" />
        </svg>
      )
    case 'forest':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M22 14L10 38H34L22 14Z" fill="#34D399" stroke="#171717" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M42 18L30 42H54L42 18Z" fill="#10B981" stroke="#171717" strokeWidth="2.3" strokeLinejoin="round" />
          <rect x="19" y="38" width="6" height="12" fill="#78350F" stroke="#171717" strokeWidth="2" />
          <rect x="39" y="42" width="6" height="10" fill="#78350F" stroke="#171717" strokeWidth="2" />
        </svg>
      )
    case 'paradise':
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="30" r="18" fill="#DBEAFE" stroke="#171717" strokeWidth="2.4" />
          <path d="M32 10L35.5 22.5L48 26L35.5 29.5L32 42L28.5 29.5L16 26L28.5 22.5L32 10Z" fill="#FDE047" stroke="#171717" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      )
  }
}

export default function AnimatedPlant({
  milestone,
  unlocked,
  unlockedDate,
  style,
  isInView,
  onSelect,
}) {
  const prefersReduced = useReducedMotion()
  const [bursting, setBursting] = useState(false)

  if (!unlocked) return null

  const handleClick = () => {
    setBursting(true)
    setTimeout(() => setBursting(false), 500)
    onSelect(milestone, unlockedDate)
  }

  const sway =
    !prefersReduced && isInView
      ? milestone.plantType === 'butterflies'
        ? { y: [0, -8, 0], x: [0, 6, 0] }
        : { rotate: [-2.5, 2.5, -2.5] }
      : undefined

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      style={style}
      initial={prefersReduced ? { opacity: 0 } : { scale: 0, y: 12, opacity: 0 }}
      animate={prefersReduced ? { opacity: 1 } : { scale: 1, y: 0, opacity: 1 }}
      whileHover={{ scale: 1.14, y: -4 }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      title={`${milestone.rewardName} — ${milestone.title}`}
      aria-label={`${milestone.rewardName}: ${milestone.title}`}
      className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none cursor-pointer"
    >
      <motion.div
        animate={sway}
        transition={{
          duration: milestone.plantType === 'butterflies' ? 3.4 : 4.2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <PlantSvg plantType={milestone.plantType} className="h-12 w-12 sm:h-14 sm:w-14" />
      </motion.div>

      {/* Click Particle Burst */}
      {bursting && !prefersReduced && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          {[-14, 0, 14].map((dx, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 1, x: 0, y: 0, scale: 0.7 }}
              animate={{ opacity: 0, x: dx, y: -18 - i * 3, scale: 1.2 }}
              transition={{ duration: 0.45 }}
              className="absolute text-xs text-[#FDE047]"
            >
              ✦
            </motion.span>
          ))}
        </span>
      )}

      {/* Hover Tooltip */}
      <span className="pointer-events-none absolute -top-9 left-1/2 z-30 hidden -translate-x-1/2 whitespace-nowrap rounded-xl border-2 border-[#171717] bg-white px-2.5 py-1 text-[10px] font-black text-[#171717] shadow-[0_2px_0_#171717] group-hover:block">
        {milestone.rewardName}
      </span>
    </motion.button>
  )
}
