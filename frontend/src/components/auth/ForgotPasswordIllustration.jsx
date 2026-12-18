import { motion } from 'motion/react'

export default function ForgotPasswordIllustration({ sent = false, compact = false }) {
  return (
    <div className="flex flex-col items-center justify-center py-2">
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg
          viewBox="0 0 260 220"
          className={`${compact ? 'h-32 w-40' : 'h-56 w-64'} drop-shadow-[0_8px_0_#171717]`}
          fill="none"
          role="img"
          aria-label="Playful PlanIt envelope and key character"
        >
          {/* Floating Key */}
          <motion.g
            animate={{ rotate: [-6, 6, -6], y: [0, -4, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '195px 60px' }}
          >
            <circle cx="188" cy="54" r="18" fill="#FDE047" stroke="#171717" strokeWidth="4.5" />
            <circle cx="188" cy="54" r="6" fill="#FFFFFF" stroke="#171717" strokeWidth="3" />
            <path d="M170 54H132V66M146 54V64" stroke="#171717" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>

          {/* Envelope Character Body */}
          <rect
            x="40"
            y="84"
            width="160"
            height="108"
            rx="24"
            fill="#FFFFFF"
            stroke="#171717"
            strokeWidth="5.5"
          />

          {/* Envelope Flap */}
          <path
            d="M44 92L120 144L196 92"
            stroke="#171717"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Expressive Eyes on Envelope */}
          <ellipse cx="96" cy="148" rx="7" ry="9" fill="#171717" />
          <circle cx="94" cy="145" r="2.5" fill="#FFFFFF" />
          <ellipse cx="144" cy="148" rx="7" ry="9" fill="#171717" />
          <circle cx="142" cy="145" r="2.5" fill="#FFFFFF" />

          {/* Smile */}
          <path
            d={sent ? 'M110 166C116 175 124 175 130 166' : 'M112 167C117 171 123 171 128 167'}
            stroke="#171717"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Little Blue Stamp */}
          <rect
            x="162"
            y="102"
            width="24"
            height="20"
            rx="5"
            fill="#2563EB"
            stroke="#171717"
            strokeWidth="3"
          />
        </svg>
      </motion.div>
    </div>
  )
}
