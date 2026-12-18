import { motion } from 'motion/react'
import { Sun, Moon, Monitor } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import ThemeCard from './ThemeCard'

const THEME_OPTIONS = [
  {
    id: 'light',
    title: 'Light Mode',
    description: 'Clean bright workspace for daytime clarity.',
    icon: Sun,
  },
  {
    id: 'dark',
    title: 'Dark Mode',
    description: 'Easy on the eyes in low-light environments.',
    icon: Moon,
  },
  {
    id: 'system',
    title: 'System Default',
    description: 'Automatically matches your device appearance.',
    icon: Monitor,
  },
]

export default function AppearanceSettings({ onThemeChange }) {
  const { theme, setTheme } = useTheme()

  const handleSelect = (nextTheme) => {
    setTheme(nextTheme)
    onThemeChange?.(nextTheme)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#171717] dark:text-slate-100">
          Make PlanIt yours
        </h1>
        <p className="mt-1 text-sm text-[#737373] dark:text-slate-400">
          Choose the appearance that works best for you.
        </p>
      </div>

      <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {THEME_OPTIONS.map((option) => (
            <ThemeCard
              key={option.id}
              id={option.id}
              title={option.title}
              description={option.description}
              icon={option.icon}
              selected={theme === option.id}
              onSelect={handleSelect}
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
}
