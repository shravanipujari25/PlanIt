import { motion } from 'motion/react'

export default function LoginMascot({
  state = 'wave',
  validFields = 0,
  compact = false,
}) {
  const isWaving = state === 'wave'
  const isSuccess = state === 'success'
  const isLoading = state === 'loading'

  // Pencil subtly moves forward as the user completes valid inputs; flies forward on success
  const forwardX = isSuccess ? 90 : validFields * 12

  return (
    <div className={`relative flex w-full items-center justify-center ${compact ? 'py-1' : 'py-2'}`}>
      <svg
        viewBox="0 0 420 280"
        className={`${compact ? 'h-36 w-full max-w-[280px]' : 'h-auto w-full max-w-[440px]'} overflow-visible drop-shadow-[0_10px_0_#171717]`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Playful character riding an oversized electric-blue pencil with stars and motion trails"
      >
        {/* Floating Paper Sheet 1 (Top Left) */}
        <motion.g
          animate={{ y: [0, -7, 0], rotate: [-8, -4, -8] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '54px 66px' }}
        >
          <rect
            x="24"
            y="40"
            width="58"
            height="52"
            rx="10"
            fill="#FFFFFF"
            stroke="#171717"
            strokeWidth="4"
          />
          <line x1="34" y1="56" x2="70" y2="56" stroke="#171717" strokeWidth="3" strokeLinecap="round" />
          <line x1="34" y1="68" x2="62" y2="68" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <path d="M35 80L40 84L49 75" stroke="#171717" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </motion.g>

        {/* Floating Paper Sheet 2 (Bottom Right) */}
        <motion.g
          animate={{ y: [0, 8, 0], rotate: [10, 5, 10] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          style={{ transformOrigin: '355px 218px' }}
        >
          <rect
            x="328"
            y="194"
            width="54"
            height="48"
            rx="10"
            fill="#F7F7F2"
            stroke="#171717"
            strokeWidth="4"
          />
          <path d="M343 216L350 223L365 208" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </motion.g>

        {/* Sparkling Hand-Drawn Stars at Different Intervals */}
        <motion.path
          animate={{ scale: [0.85, 1.15, 0.85], rotate: [0, 12, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '348px 54px' }}
          d="M348 28L354 44L370 46L358 56L361 72L348 63L335 72L338 56L326 46L342 44L348 28Z"
          fill="#2563EB"
          stroke="#171717"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <motion.path
          animate={{ scale: [1.1, 0.8, 1.1], rotate: [0, -10, 0] }}
          transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
          style={{ transformOrigin: '78px 226px' }}
          d="M78 206L83 219L96 221L86 229L89 242L78 235L67 242L70 229L60 221L73 219L78 206Z"
          fill="#FFFFFF"
          stroke="#171717"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <motion.path
          animate={{ scale: [0.8, 1.2, 0.8] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
          style={{ transformOrigin: '250px 36px' }}
          d="M250 22L253 31L262 32L255 38L257 47L250 42L243 47L245 38L238 32L247 31L250 22Z"
          fill="#FFFFFF"
          stroke="#171717"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Animated Curved Motion Trails Behind the Pencil */}
        <motion.path
          d="M16 178C56 178 72 156 106 156"
          stroke="#171717"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray="10 10"
          initial={{ pathLength: 0.2, opacity: 0.4 }}
          animate={{ pathLength: [0.3, 1, 0.3], opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.path
          d="M28 202C64 202 88 184 118 184"
          stroke="#2563EB"
          strokeWidth="5"
          strokeLinecap="round"
          initial={{ pathLength: 0.2, opacity: 0.5 }}
          animate={{ pathLength: [0.2, 1, 0.2], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
        />

        {/* Main Hero Assembly: Character Riding Oversized Electric-Blue Pencil */}
        <motion.g
          animate={{
            x: forwardX,
            y: isSuccess ? -18 : isLoading ? [0, -4, 0] : [0, -9, 0],
            opacity: isSuccess ? [1, 1, 0.95] : 1,
          }}
          transition={
            isSuccess
              ? { type: 'spring', stiffness: 160, damping: 16 }
              : {
                  x: { type: 'spring', stiffness: 200, damping: 20 },
                  y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
                }
          }
        >
          {/* Oversized Electric-Blue Pencil (Tilted Upward for Momentum) */}
          <g transform="rotate(-10 210 155)">
            {/* Eraser */}
            <rect
              x="74"
              y="144"
              width="32"
              height="44"
              rx="10"
              fill="#FDA4AF"
              stroke="#171717"
              strokeWidth="5"
            />
            {/* Metal Ferrule */}
            <rect
              x="102"
              y="144"
              width="18"
              height="44"
              fill="#E5E7EB"
              stroke="#171717"
              strokeWidth="5"
            />
            {/* Pencil Body (#2563EB) */}
            <rect
              x="120"
              y="144"
              width="186"
              height="44"
              fill="#2563EB"
              stroke="#171717"
              strokeWidth="5"
            />
            {/* Pencil Highlight Stripe */}
            <line
              x1="132"
              y1="158"
              x2="294"
              y2="158"
              stroke="#60A5FA"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Wooden Tip */}
            <polygon
              points="306,144 358,166 306,188"
              fill="#FEF3C7"
              stroke="#171717"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            {/* Graphite Point */}
            <polygon
              points="338,157 358,166 338,175"
              fill="#171717"
            />
          </g>

          {/* Playful Rider Character Sitting on the Pencil */}
          <g>
            {/* Back Leg */}
            <path d="M188 148L178 184" stroke="#171717" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="174" cy="187" rx="12" ry="6.5" fill="#FFFFFF" stroke="#171717" strokeWidth="4" />

            {/* Rounded Character Body */}
            <circle
              cx="206"
              cy="112"
              r="42"
              fill="#FFFFFF"
              stroke="#171717"
              strokeWidth="5.5"
            />

            {/* Expressive Eyes Looking Forward */}
            <ellipse cx="212" cy="104" rx="5.5" ry="7.5" fill="#171717" />
            <circle cx="214" cy="101" r="2.2" fill="#FFFFFF" />
            <ellipse cx="232" cy="104" rx="5.5" ry="7.5" fill="#171717" />
            <circle cx="234" cy="101" r="2.2" fill="#FFFFFF" />

            {/* Cheerful Smile */}
            <path
              d="M210 120C216 128 228 128 234 120"
              stroke="#171717"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Rosy Cheek */}
            <ellipse cx="198" cy="116" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.85" />

            {/* Front Arm Holding the Pencil */}
            <path
              d="M226 132C242 140 250 148 254 156"
              stroke="#171717"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <circle cx="255" cy="157" r="8" fill="#FDE047" stroke="#171717" strokeWidth="4" />

            {/* Left Arm — Waves When Page Opens */}
            <motion.g
              animate={
                isWaving
                  ? { rotate: [0, 18, -8, 18, 0] }
                  : { rotate: [0, 4, 0] }
              }
              transition={
                isWaving
                  ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 3, repeat: Infinity, ease: 'easeInOut' }
              }
              style={{ transformOrigin: '174px 108px' }}
            >
              <path
                d="M174 108C154 96 146 74 156 58"
                stroke="#171717"
                strokeWidth="6.5"
                strokeLinecap="round"
              />
              <circle cx="156" cy="57" r="9" fill="#FDE047" stroke="#171717" strokeWidth="4" />
            </motion.g>

            {/* Front Leg */}
            <path d="M212 150L224 182" stroke="#171717" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="228" cy="185" rx="12" ry="6.5" fill="#FDE047" stroke="#171717" strokeWidth="4" />
          </g>
        </motion.g>
      </svg>
    </div>
  )
}
