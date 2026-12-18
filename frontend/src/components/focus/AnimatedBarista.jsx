import CoffeePourAnimation from './CoffeePourAnimation'
import { FillableBrewCup } from './CoffeeCup'

export default function AnimatedBarista({
  progress = 0,
  status = 'running',
}) {
  const isPouring = status === 'running'
  const isCompleted = status === 'completed'
  const cupLiquidY = 182 - Math.min(1, Math.max(0, progress)) * 28

  return (
    <svg
      viewBox="0 0 240 210"
      className="h-56 w-60 sm:h-64 sm:w-68"
      fill="none"
      role="img"
      aria-label="Hand-drawn café barista pouring coffee into a cup"
    >
      {/* Horizontal Countertop */}
      <line
        x1="28"
        y1="182"
        x2="212"
        y2="182"
        stroke="#2142C5"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Barista Upper Body & Apron */}
      <g>
        {/* Neck */}
        <path
          d="M128 90V99M136 90V99"
          stroke="#2142C5"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Shoulders & Torso */}
        <path
          d="M104 182L106 112C107 102 117 98 132 98C147 98 157 102 158 112L160 182H104Z"
          fill="#FFFEFA"
          stroke="#2142C5"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Café Apron */}
        <path
          d="M115 112H149L153 182H111L115 112Z"
          fill="#E9EDFA"
          stroke="#2142C5"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M120 99L118 112M144 99L146 112"
          stroke="#2142C5"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M124 140H140V150C140 152.2 138.2 154 136 154H128C125.8 154 124 152.2 124 150V140Z"
          fill="#FFFEFA"
          stroke="#2142C5"
          strokeWidth="1.8"
        />
      </g>

      {/* Right Arm: Connected to Right Shoulder (156, 108), Hand Resting on Countertop */}
      <g>
        <path
          d="M156 108C167 122 170 138 165 154C162 164 158 171 155 176"
          stroke="#2142C5"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M156 108C167 122 170 138 165 154C162 164 158 171 155 176"
          stroke="#FFFEFA"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M148 182C148 176.5 152 174 157 174C162 174 165 177 165 182H148Z"
          fill="#FFFEFA"
          stroke="#2142C5"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M152 179V182M157 179V182"
          stroke="#2142C5"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>

      {/* Head with Natural Curly Hair & Expressive Face */}
      <g>
        <path
          d="M107 78C101 72 101 60 108 53C108 43 119 36 131 38C141 34 154 40 156 51C164 57 164 70 157 77C160 85 154 93 146 92H118C110 93 104 85 107 78Z"
          fill="#2142C5"
        />
        <ellipse
          cx="132"
          cy="68"
          rx="22"
          ry="23"
          fill="#FFFEFA"
          stroke="#2142C5"
          strokeWidth="2.2"
        />
        <path
          d="M111 60C115 51 124 49 131 54C137 49 147 51 153 60C147 57 139 58 133 61C126 58 117 57 111 60Z"
          fill="#2142C5"
        />
        <path
          d="M120 62Q123 60 126 62M138 62Q141 60 144 62"
          stroke="#2142C5"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="123" cy="67" r="2.1" fill="#2142C5" />
        <circle cx="141" cy="67" r="2.1" fill="#2142C5" />
        <path
          d={
            isCompleted
              ? 'M125 76Q132 84 139 76'
              : 'M127 77Q132 82 137 77'
          }
          stroke="#2142C5"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      {/* Left Pouring Arm + Kettle in Static Connected Pouring Pose */}
      <g>
        {/* Upper Arm: Shoulder (108, 108) -> Elbow (98, 128) */}
        <path
          d="M108 108L98 128"
          stroke="#2142C5"
          strokeWidth="7.5"
          strokeLinecap="round"
        />
        <path
          d="M108 108L98 128"
          stroke="#FFFEFA"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Forearm: Elbow (98, 128) -> Wrist (95, 103) */}
        <path
          d="M98 128L95 103"
          stroke="#2142C5"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M98 128L95 103"
          stroke="#FFFEFA"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Kettle Handle (connected to hand at 95, 103) */}
        <path
          d="M93 96C99 95 102 103 97 107"
          stroke="#2142C5"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Tilted Kettle Body Above Cup */}
        <polygon
          points="68,96 88,86 98,106 78,116"
          fill="#E9EDFA"
          stroke="#2142C5"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Kettle Lid & Knob */}
        <path
          d="M71 94.5C73 88 81 84 85 87.5"
          stroke="#2142C5"
          strokeWidth="2"
          fill="#FFFEFA"
        />
        <circle cx="76" cy="86" r="1.8" fill="#2142C5" />

        {/* Tapered Spout Pointing Downward to (66, 120) */}
        <polygon
          points="73,106 66,120 78,113"
          fill="#FFFEFA"
          stroke="#2142C5"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Gripping Hand & Fingers Wrapped Around Kettle Handle */}
        <ellipse
          cx="96"
          cy="103"
          rx="4.8"
          ry="5.5"
          fill="#FFFEFA"
          stroke="#2142C5"
          strokeWidth="2"
        />
        <path
          d="M93 101H98M93 104H98M94 107H98"
          stroke="#2142C5"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>

      {/* Coffee Stream Originating Directly From Spout Tip (66, 120) Into Cup (81, 154) */}
      <CoffeePourAnimation
        isPouring={isPouring}
        spoutX={66}
        spoutY={120}
        targetX={81}
        targetY={Math.max(154, Math.min(180, cupLiquidY))}
      />

      {/* Coffee Cup Resting on Countertop */}
      <FillableBrewCup
        progress={progress}
        showSteam={isCompleted}
        isPouring={isPouring}
        x={64}
        y={152}
      />
    </svg>
  )
}
