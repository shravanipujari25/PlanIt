import { useState } from 'react'
import { motion } from 'motion/react'
import SeasonalDecorations from './SeasonalDecorations'
import SeasonalAnimation from './SeasonalAnimation'

const SPIRAL_RINGS = Array.from({ length: 12 }, (_, i) => i)

export default function NotebookLayout({ theme, leftPage, rightPage }) {
  const [mobileTab, setMobileTab] = useState('calendar') // 'calendar' | 'diary'

  const cssVars = theme
    ? {
        '--diary-primary': theme.primaryColor,
        '--diary-secondary': theme.secondaryColor,
        '--diary-paper': theme.paperBg,
        '--diary-accent': theme.accentColor,
        '--diary-border': theme.borderColor,
        '--diary-today-bg': theme.todayBg,
        '--diary-today-text': theme.todayText,
      }
    : {}

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={cssVars}
      className="relative"
    >
      {/* Mobile Page Switcher */}
      <div className="mb-4 flex rounded-2xl border-2 border-[#171717] bg-white p-1 shadow-[0_3px_0_#171717] lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('calendar')}
          style={
            mobileTab === 'calendar' && theme
              ? { backgroundColor: theme.tabBg, color: theme.tabText }
              : undefined
          }
          className={`flex-1 rounded-xl py-2 text-xs font-extrabold transition cursor-pointer ${
            mobileTab === 'calendar'
              ? 'border border-[#171717]'
              : 'text-[#525252]'
          }`}
        >
          Calendar Page
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('diary')}
          style={
            mobileTab === 'diary' && theme
              ? { backgroundColor: theme.tabBg, color: theme.tabText }
              : undefined
          }
          className={`flex-1 rounded-xl py-2 text-xs font-extrabold transition cursor-pointer ${
            mobileTab === 'diary'
              ? 'border border-[#171717]'
              : 'text-[#525252]'
          }`}
        >
          Daily Diary
        </button>
      </div>

      {/* Open Two-Page Notebook with Seasonal Cover Accent */}
      <motion.div
        animate={{ backgroundColor: theme?.coverAccent || '#171717' }}
        transition={{ duration: 0.4 }}
        className="relative rounded-[34px] border-3 border-[#171717] p-2 shadow-[0_10px_0_#171717] sm:p-3"
      >
        {theme && <SeasonalDecorations theme={theme} />}

        <div className="relative grid grid-cols-1 gap-0 overflow-hidden rounded-[26px] border-2 border-[#171717] bg-[#FFFEF5] lg:grid-cols-12">
          {theme && (
            <SeasonalAnimation
              animationType={theme.animationType}
              primaryColor={theme.primaryColor}
            />
          )}

          {/* Left Page */}
          <motion.div
            animate={{
              backgroundColor: theme?.leftPageBg || '#FFFEF5',
              borderColor: theme?.borderColor || '#E5E2D4',
            }}
            transition={{ duration: 0.35 }}
            className={`relative z-10 p-5 sm:p-7 lg:col-span-6 lg:block lg:border-r-2 ${
              mobileTab === 'calendar' ? 'block' : 'hidden'
            }`}
            style={{
              boxShadow: 'inset -12px 0 24px -14px rgba(23, 23, 23, 0.12)',
            }}
          >
            {leftPage}
          </motion.div>

          {/* Central Spiral Binding Rings (Desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-8 bottom-8 left-1/2 z-20 hidden -translate-x-1/2 flex-col justify-between lg:flex"
          >
            {SPIRAL_RINGS.map((ring) => (
              <div key={ring} className="flex items-center">
                <div className="h-2.5 w-2.5 rounded-full bg-[#171717]/20" />
                <div className="-mx-1 h-2 w-7 rounded-full border-2 border-[#171717] bg-gradient-to-b from-white to-[#D4D4D8] shadow-xs" />
                <div className="h-2.5 w-2.5 rounded-full bg-[#171717]/20" />
              </div>
            ))}
          </div>

          {/* Right Page */}
          <motion.div
            animate={{
              backgroundColor: theme?.rightPageBg || '#FFFEF5',
            }}
            transition={{ duration: 0.35 }}
            className={`relative z-10 p-5 sm:p-7 lg:col-span-6 lg:block lg:pl-9 ${
              mobileTab === 'diary' ? 'block' : 'hidden'
            }`}
            style={{
              boxShadow: 'inset 12px 0 24px -14px rgba(23, 23, 23, 0.12)',
            }}
          >
            {rightPage}
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  )
}
