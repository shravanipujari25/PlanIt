import { motion, useReducedMotion } from 'motion/react'

export default function CoffeeCup({
  type = 'cappuccino',
  strokeColor = '#2142C5',
  className = 'h-14 w-14',
}) {
  if (type === 'espresso') {
    return (
      <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
        <path
          d="M16 24H38V33C38 38.5 33.5 43 28 43H26C20.5 43 16 38.5 16 33V24Z"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M38 26.5H41C43 26.5 44.5 28 44.5 30C44.5 32 43 33.5 41 33.5H38"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M12 45H42"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M23 17C23 14.5 25.5 14.5 25.5 17M29 16C29 13.5 31.5 13.5 31.5 16"
          stroke={strokeColor}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (type === 'americano') {
    return (
      <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
        <path
          d="M15 15H37V38C37 41.3 34.3 44 31 44H21C17.7 44 15 41.3 15 38V15Z"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M37 20H41C43.5 20 45 21.8 45 24.5V29.5C45 32.2 43.5 34 41 34H37"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M15 21H37"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
      </svg>
    )
  }

  // Default: Cappuccino (wide cup & saucer)
  return (
    <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
      <path
        d="M11 21H41V29C41 36.2 35.2 42 28 42H24C16.8 42 11 36.2 11 29V21Z"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M41 24H44.5C46.8 24 48.5 25.8 48.5 28C48.5 30.2 46.8 32 44.5 32H41"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M14 21C17 17.5 22 17.5 26 19.5C30 17.5 35 17.5 38 21"
        stroke={strokeColor}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M9 45H43"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function FillableBrewCup({
  progress = 0,
  showSteam = false,
  isPouring = false,
  x = 64,
  y = 152,
}) {
  const prefersReduced = useReducedMotion()
  const clamped = Math.min(1, Math.max(0, progress))
  // Realistically proportioned cup: width 34px (~77% of 44px head width), height 30px (y=152..182)
  const fillHeight = clamped * 28
  const fillY = y + 30 - fillHeight
  const centerX = x + 17

  const cupPath = `M${x} ${y} H${x + 34} V${y + 12} C${x + 34} ${
    y + 23
  } ${x + 27} ${y + 30} ${x + 17} ${y + 30} C${x + 7} ${y + 30} ${x} ${
    y + 23
  } ${x} ${y + 12} V${y} Z`

  return (
    <g>
      <defs>
        <clipPath id="brewCupInteriorClip">
          <path d={cupPath} />
        </clipPath>
      </defs>

      {/* Gentle Steam Rising When Completed */}
      {showSteam &&
        [0, 1, 2].map((i) => (
          <motion.path
            key={i}
            d={`M${x + 9 + i * 8} ${y - 4}C${x + 7 + i * 8} ${y - 10} ${
              x + 11 + i * 8
            } ${y - 15} ${x + 9 + i * 8} ${y - 21}`}
            stroke="#2142C5"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
            animate={
              prefersReduced
                ? { opacity: 0.55 }
                : { y: [0, -5, 0], opacity: [0.25, 0.85, 0.25] }
            }
            transition={{
              duration: 2.6,
              delay: i * 0.45,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}

      {/* Cup Handle on Left */}
      <path
        d={`M${x} ${y + 6} H${x - 5} C${x - 8} ${y + 6} ${x - 9.5} ${
          y + 8.5
        } ${x - 9.5} ${y + 11.5} C${x - 9.5} ${y + 14.5} ${x - 8} ${
          y + 17
        } ${x - 5} ${y + 17} H${x}`}
        stroke="#2142C5"
        strokeWidth="2.1"
        strokeLinecap="round"
        fill="#FFFEFA"
      />

      {/* Cup White Base */}
      <path d={cupPath} fill="#FFFEFA" />

      {/* Clipped Coffee Liquid Driven by Actual Progress */}
      <g clipPath="url(#brewCupInteriorClip)">
        <rect
          x={x - 2}
          y={fillY}
          width={38}
          height={fillHeight + 2}
          fill="#2142C5"
          opacity="0.9"
        />
        {isPouring && !prefersReduced && clamped > 0.01 && (
          <motion.ellipse
            cx={centerX}
            cy={fillY}
            rx={3}
            ry={1.1}
            stroke="#FFFEFA"
            strokeWidth="1.2"
            fill="none"
            animate={{ rx: [2.5, 9], opacity: [0.85, 0] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
      </g>

      {/* Cup Outline */}
      <path
        d={cupPath}
        stroke="#2142C5"
        strokeWidth="2.1"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Saucer Resting Directly on Countertop */}
      <line
        x1={x - 5}
        y1={y + 30}
        x2={x + 39}
        y2={y + 30}
        stroke="#2142C5"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </g>
  )
}
