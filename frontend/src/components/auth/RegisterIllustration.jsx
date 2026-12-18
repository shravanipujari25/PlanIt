import { useState } from 'react'
import { motion } from 'motion/react'

export default function RegisterIllustration() {
  const [parallax, setParallax] = useState({ x: 0, y: 0 })

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setParallax({ x: nx, y: ny })
  }

  const handleMouseLeave = () => {
    setParallax({ x: 0, y: 0 })
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[28px] border border-[#E5E7EB]/90 bg-gradient-to-br from-[#F4F8FF] via-[#FAFAFA] to-[#EFF6FF] p-8 shadow-[0_20px_60px_-24px_rgba(22,119,239,0.12)] lg:rounded-[36px] lg:p-12"
    >
      {/* Subtle architectural ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#20C4E8]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-[#1677EF]/10 blur-3xl"
      />

      {/* Top Copy */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-md"
      >
        <span className="inline-block rounded-full border border-[#1677EF]/20 bg-white/80 px-3.5 py-1 text-[11px] font-semibold tracking-wide text-[#1677EF] uppercase backdrop-blur-xs">
          Personal Growth
        </span>
        <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#171717] lg:text-4xl lg:leading-[1.15]">
          Your next chapter starts here.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#525252] lg:text-base">
          Small actions. Better habits. Bigger achievements.
        </p>
      </motion.div>

      {/* Abstract 3D Geometric Composition (Replaceable with src/assets/images/signup-illustration.webp) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        style={{
          transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 12}px, 0)`,
        }}
        className="relative z-10 my-auto flex items-center justify-center py-4 transition-transform duration-200 ease-out"
      >
        <svg
          viewBox="0 0 520 380"
          className="h-auto w-full max-w-[480px] drop-shadow-[0_28px_40px_rgba(15,23,42,0.08)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Blue Step Gradients */}
            <linearGradient id="stepTopBlue" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3B93FF" />
              <stop offset="100%" stopColor="#1677EF" />
            </linearGradient>
            <linearGradient id="stepFrontBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1677EF" />
              <stop offset="100%" stopColor="#0F5DC2" />
            </linearGradient>
            <linearGradient id="stepSideBlue" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1266D4" />
              <stop offset="100%" stopColor="#0B4AA0" />
            </linearGradient>

            {/* White Architectural Material */}
            <linearGradient id="archWhiteTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F1F5F9" />
            </linearGradient>
            <linearGradient id="archWhiteFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
            <linearGradient id="archWhiteSide" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>

            {/* Cyan Accent Arch */}
            <linearGradient id="cyanArch" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#20C4E8" />
              <stop offset="100%" stopColor="#1677EF" />
            </linearGradient>

            {/* Yellow 3D Sphere */}
            <radialGradient id="yellowSphere" cx="35%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#FFFDF0" />
              <stop offset="28%" stopColor="#FFF29A" />
              <stop offset="75%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#CA8A04" />
            </radialGradient>

            {/* Soft Floor Shadow */}
            <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ground Ambient Shadow */}
          <ellipse cx="265" cy="336" rx="195" ry="26" fill="url(#floorShadow)" />

          {/* Background Rounded Architectural Arch */}
          <motion.g
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M95 310V170C95 112 142 65 200 65C258 65 305 112 305 170V310H265V170C265 134 236 105 200 105C164 105 135 134 135 170V310H95Z"
              fill="url(#archWhiteFront)"
              stroke="#E2E8F0"
              strokeWidth="1.5"
            />
            <path
              d="M200 65C258 65 305 112 305 170V310H286V170C286 122 248 84 200 84C194 84 188 85 182 86C188 73 194 65 200 65Z"
              fill="url(#archWhiteSide)"
              opacity="0.45"
            />
          </motion.g>

          {/* Floating Minimalist Blue Pill Pillar */}
          <motion.g
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
          >
            <rect
              x="362"
              y="112"
              width="52"
              height="168"
              rx="26"
              fill="url(#cyanArch)"
              opacity="0.18"
            />
            <rect
              x="374"
              y="124"
              width="28"
              height="144"
              rx="14"
              fill="url(#archWhiteTop)"
              stroke="#E2E8F0"
              strokeWidth="1.5"
            />
          </motion.g>

          {/* Ascending Geometric Stairs (4 3D Steps) */}
          {/* Step 1 (Lowest - White) */}
          <g>
            <polygon points="88,284 158,284 176,270 106,270" fill="url(#archWhiteTop)" />
            <rect x="88" y="284" width="70" height="34" rx="4" fill="url(#archWhiteFront)" />
            <polygon points="158,284 176,270 176,304 158,318" fill="url(#archWhiteSide)" />
          </g>

          {/* Step 2 (White/Blue Tint) */}
          <g>
            <polygon points="154,250 224,250 242,236 172,236" fill="url(#archWhiteTop)" />
            <rect x="154" y="250" width="70" height="68" rx="4" fill="url(#archWhiteFront)" />
            <polygon points="224,250 242,236 242,304 224,318" fill="url(#archWhiteSide)" />
          </g>

          {/* Step 3 (Accent Blue) */}
          <g>
            <polygon points="220,214 290,214 308,200 238,200" fill="url(#stepTopBlue)" />
            <rect x="220" y="214" width="70" height="104" rx="4" fill="url(#stepFrontBlue)" />
            <polygon points="290,214 308,200 308,304 290,318" fill="url(#stepSideBlue)" />
          </g>

          {/* Step 4 (Highest Step - Crisp White Architectural Block) */}
          <g>
            <polygon points="286,176 364,176 384,160 306,160" fill="url(#archWhiteTop)" />
            <rect x="286" y="176" width="78" height="142" rx="6" fill="url(#archWhiteFront)" />
            <polygon points="364,176 384,160 384,302 364,318" fill="url(#archWhiteSide)" />
          </g>

          {/* Yellow Sphere Near Highest Step */}
          <motion.g
            animate={{ y: [0, -7, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Sphere Shadow on Highest Step */}
            <ellipse cx="334" cy="166" rx="22" ry="6" fill="#0F172A" opacity="0.12" />
            <circle cx="334" cy="126" r="32" fill="url(#yellowSphere)" />
            {/* Specular highlight */}
            <ellipse
              cx="322"
              cy="114"
              rx="9"
              ry="5"
              transform="rotate(-25 322 114)"
              fill="#FFFFFF"
              opacity="0.65"
            />
          </motion.g>

          {/* Small Floating Blue Sphere Accent */}
          <motion.circle
            cx="132"
            cy="224"
            r="11"
            fill="url(#stepTopBlue)"
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          />
        </svg>
      </motion.div>

      {/* Bottom Minimal Caption */}
      <div className="relative z-10 flex items-center gap-3 text-xs font-medium text-[#737373]">
        <span className="h-2 w-2 rounded-full bg-[#1677EF]" />
        <span>Designed for calm, focused daily progress</span>
      </div>
    </div>
  )
}
