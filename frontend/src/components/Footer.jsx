import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import Logo from './Logo'

export default function Footer() {
  const currentYear = new Date().getFullYear()
  const location = useLocation()
  const navigate = useNavigate()

  const handleSection = (e, id) => {
    e.preventDefault()
    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: id } })
      return
    }
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <footer className="relative bg-[#171717] pt-16 pb-8 text-white">
      {/* Large Playful Cartoon Character Peeking Over the Top Edge */}
      <motion.div
        aria-hidden="true"
        initial={{ y: 20 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="pointer-events-none absolute -top-14 left-1/2 -translate-x-1/2 sm:left-auto sm:right-16 sm:translate-x-0"
      >
        <svg viewBox="0 0 180 86" className="h-16 w-36 sm:h-20 sm:w-44" fill="none">
          {/* Peeking Head */}
          <path
            d="M30 86C30 42 56 14 90 14C124 14 150 42 150 86H30Z"
            fill="#FDE047"
            stroke="#171717"
            strokeWidth="5"
          />
          {/* Eyes */}
          <ellipse cx="72" cy="52" rx="7" ry="9" fill="#171717" />
          <circle cx="70" cy="49" r="2.5" fill="#FFFFFF" />
          <ellipse cx="108" cy="52" rx="7" ry="9" fill="#171717" />
          <circle cx="106" cy="49" r="2.5" fill="#FFFFFF" />
          {/* Peeking Hands on Edge */}
          <ellipse cx="26" cy="78" rx="14" ry="8" fill="#FFFFFF" stroke="#171717" strokeWidth="4" />
          <ellipse cx="154" cy="78" rx="14" ry="8" fill="#FFFFFF" stroke="#171717" strokeWidth="4" />
        </svg>
      </motion.div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-10 border-b border-neutral-800 pb-12 md:flex-row md:items-start">
          {/* Brand & Description */}
          <div className="max-w-sm">
            <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <Logo size="md" textClassName="text-xl font-extrabold text-white" />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-neutral-400">
              Your cheerful personal productivity sidekick. Plan your day,
              focus deeply, and turn small steps into big wins.
            </p>
          </div>

          {/* Navigation Links */}
          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-x-12 gap-y-3 text-sm font-semibold sm:grid-cols-3"
          >
            <a
              href="#features"
              onClick={(e) => handleSection(e, 'features')}
              className="text-neutral-300 transition hover:text-[#FDE047]"
            >
              Features
            </a>
            <a
              href="#about"
              onClick={(e) => handleSection(e, 'about')}
              className="text-neutral-300 transition hover:text-[#FDE047]"
            >
              About
            </a>
            <Link to="/signin" className="text-neutral-300 transition hover:text-[#FDE047]">
              Sign In
            </Link>
            <Link to="/signup" className="text-neutral-300 transition hover:text-[#FDE047]">
              Get Started
            </Link>
            <Link to="/privacy" className="text-neutral-300 transition hover:text-[#FDE047]">
              Privacy Policy
            </Link>
            <Link to="/terms" className="text-neutral-300 transition hover:text-[#FDE047]">
              Terms of Service
            </Link>
          </nav>
        </div>

        {/* Copyright */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 text-xs text-neutral-500 sm:flex-row">
          <p>&copy; {currentYear} PlanIt. All rights reserved.</p>
          <p>Made for calm, joyful productivity.</p>
        </div>

        {/* Oversized PlanIt Creative Branding Typography */}
        <div
          aria-hidden="true"
          className="mt-10 select-none overflow-hidden text-center"
        >
          <p className="text-[20vw] leading-[0.82] font-black tracking-tighter text-neutral-800/90 sm:text-[150px] lg:text-[210px]">
            PlanIt
          </p>
        </div>
      </div>
    </footer>
  )
}
