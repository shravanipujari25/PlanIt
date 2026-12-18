import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'

export default function CTASection() {
  return (
    <section
      id="about"
      className="relative overflow-hidden border-t-3 border-[#171717] bg-[#2563EB] py-20 text-white sm:py-28"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
        {/* Left: Oversized Typography */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-8"
        >
          <h2 className="text-5xl leading-[0.98] font-black tracking-tight uppercase sm:text-6xl lg:text-7xl">
            STOP WISHING.
            <span className="mt-2 block text-[#FDE047]">START DOING.</span>
          </h2>
          <p className="mt-5 max-w-xl text-base font-medium text-white/90 sm:text-lg">
            A little planning today can make a big difference tomorrow.
          </p>
          <div className="mt-8">
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className="inline-block">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2.5 rounded-full border-2 border-[#171717] bg-[#FDE047] px-8 py-4 text-base font-black text-[#171717] shadow-[0_6px_0_#171717] transition hover:bg-white"
              >
                Let&apos;s PlanIt
                <ArrowRight className="h-5 w-5" />
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Right: Cheerful Original Mascot Interacting with Typography */}
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="flex justify-center lg:col-span-4"
        >
          <svg
            viewBox="0 0 220 220"
            className="h-48 w-48 sm:h-56 sm:w-56 drop-shadow-[0_8px_0_#171717]"
            fill="none"
            role="img"
            aria-label="Cheerful PlanIt rocket star mascot"
          >
            {/* Star/Badge Body */}
            <circle
              cx="110"
              cy="110"
              r="76"
              fill="#FDE047"
              stroke="#171717"
              strokeWidth="6"
            />
            {/* Cheering Arms */}
            <path
              d="M36 96C20 80 18 58 30 48"
              stroke="#171717"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M184 96C200 80 202 58 190 48"
              stroke="#171717"
              strokeWidth="7"
              strokeLinecap="round"
            />
            {/* Eyes */}
            <ellipse cx="88" cy="100" rx="8" ry="11" fill="#171717" />
            <circle cx="85" cy="96" r="3" fill="#FFFFFF" />
            <ellipse cx="132" cy="100" rx="8" ry="11" fill="#171717" />
            <circle cx="129" cy="96" r="3" fill="#FFFFFF" />
            {/* Smile */}
            <path
              d="M92 124C102 138 118 138 128 124"
              stroke="#171717"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            {/* Checkmark Crown */}
            <path
              d="M92 46L104 58L128 32"
              stroke="#FFFFFF"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      </div>
    </section>
  )
}
