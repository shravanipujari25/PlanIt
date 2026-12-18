import { motion } from 'motion/react'
import { Check } from 'lucide-react'

export default function AvatarCard({ avatar, selected, onSelect }) {
  return (
    <motion.button
      type="button"
      onClick={() => onSelect(avatar.id)}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
      aria-pressed={selected}
      className={`group relative flex flex-col items-center rounded-2xl border p-3.5 text-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1677EF] ${
        selected
          ? 'border-[#1677EF] bg-[#1677EF]/5 ring-2 ring-[#1677EF]/20 dark:bg-[#1677EF]/15'
          : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:shadow-sm dark:border-slate-700 dark:bg-slate-800/80 dark:hover:border-slate-600'
      }`}
    >
      {/* Selected Checkmark */}
      {selected && (
        <span className="absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#1677EF] text-white shadow-xs">
          <Check className="h-3 w-3 stroke-[3]" />
        </span>
      )}

      {/* Character Image */}
      <div
        className={`relative mb-2.5 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl shadow-inner transition-transform duration-200 group-hover:scale-105 ${avatar.pastelBg}`}
      >
        <img
          src={avatar.image}
          alt={`${avatar.character} — ${avatar.name}`}
          className="h-full w-full object-cover"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute text-2xl select-none drop-shadow-xs"
        >
          {avatar.emoji}
        </span>
      </div>

      <p className="text-xs font-bold text-[#171717] dark:text-slate-100">
        {avatar.name}
      </p>
      <p className="mt-0.5 text-[11px] leading-snug text-[#737373] dark:text-slate-400">
        {avatar.description}
      </p>
    </motion.button>
  )
}
