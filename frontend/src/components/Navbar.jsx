import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, X } from 'lucide-react'
import Logo from './Logo'

const NAV_LINKS = [
  { label: 'Features', target: 'features' },
  { label: 'How It Works', target: 'how-it-works' },
  { label: 'About', target: 'about' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleSectionClick = (e, targetId) => {
    e.preventDefault()
    setMobileOpen(false)

    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: targetId } })
      return
    }

    const el = document.getElementById(targetId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <header className="sticky top-3 z-50 mx-auto w-full max-w-6xl px-4 sm:px-6">
      <nav
        aria-label="Primary navigation"
        className={`flex items-center justify-between rounded-full border-2 border-[#171717] bg-white/95 px-4 py-2.5 backdrop-blur-md transition-all duration-200 sm:px-6 ${
          scrolled
            ? 'shadow-[0_6px_0_#171717]'
            : 'shadow-[0_4px_0_#171717]'
        }`}
      >
        {/* Left: Existing PlanIt Logo */}
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <Logo size="sm" textClassName="text-lg font-extrabold tracking-tight text-[#171717]" />
        </Link>

        {/* Center: Section Links */}
        <ul className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
            <li key={item.target}>
              <a
                href={`#${item.target}`}
                onClick={(e) => handleSectionClick(e, item.target)}
                className="text-sm font-bold text-[#171717] transition-colors hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] rounded-md"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right: Auth Links */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            to="/signin"
            className="rounded-full px-4 py-2 text-sm font-bold text-[#171717] transition-colors hover:bg-[#F7F7F2]"
          >
            Sign In
          </Link>
          <motion.div whileHover={{ y: -1.5 }} whileTap={{ scale: 0.97 }}>
            <Link
              to="/signup"
              className="inline-flex items-center rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2 text-sm font-bold text-white shadow-[0_3px_0_#171717] transition hover:bg-[#1D4ED8]"
            >
              Get Started
            </Link>
          </motion.div>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#171717] bg-[#FDE047] text-[#171717] md:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="mt-2 overflow-hidden rounded-3xl border-2 border-[#171717] bg-white p-4 shadow-[0_6px_0_#171717] md:hidden"
          >
            <div className="flex flex-col gap-1.5">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.target}
                  href={`#${item.target}`}
                  onClick={(e) => handleSectionClick(e, item.target)}
                  className="rounded-2xl px-4 py-2.5 text-sm font-bold text-[#171717] hover:bg-[#F7F7F2]"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t-2 border-[#171717]/10 pt-3">
                <Link
                  to="/signin"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-2xl border-2 border-[#171717] bg-[#F7F7F2] py-2.5 text-center text-sm font-bold text-[#171717]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-2xl border-2 border-[#171717] bg-[#2563EB] py-2.5 text-center text-sm font-bold text-white shadow-[0_3px_0_#171717]"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
