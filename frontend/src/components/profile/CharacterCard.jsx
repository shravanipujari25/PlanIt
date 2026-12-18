import { motion, useReducedMotion } from 'motion/react'
import { Check, Sparkles } from 'lucide-react'

export default function CharacterCard({ avatar, selected, onSelect }) {
  const prefersReduced = useReducedMotion()

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(avatar.id)}
      whileHover={prefersReduced ? undefined : { y: -4 }}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      aria-pressed={selected}
      className={`group relative flex flex-col items-center rounded-3xl border-2 p-4 text-center transition cursor-pointer ${
        selected
          ? 'border-[#2563EB] bg-[#EFF6FF] shadow-[0_4px_0_#2563EB]'
          : 'border-[#E5E7EB] bg-white hover:border-[#171717]'
      }`}
    >
      {/* Yellow Checkmark Sticker When Selected */}
      {selected && (
        <motion.span
          initial={prefersReduced ? false : { scale: 0.5, rotate: -15 }}
          animate={{ scale: 1, rotate: 6 }}
          className="absolute -top-2.5 -right-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#171717] bg-[#FDE047] text-[#171717] shadow-[0_2px_0_#171717]"
        >
          <Check className="h-3.5 w-3.5 stroke-[3]" />
        </motion.span>
      )}

      {/* Subtle Hover Sparkles */}
      <Sparkles
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 h-3.5 w-3.5 text-[#F59E0B] opacity-0 transition group-hover:opacity-100"
      />

      {/* Existing Character Illustration */}
      <div
        className={`flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-[#E5E7EB] ${avatar.pastelBg}`}
      >
        <motion.img
          src={avatar.image}
          alt={`${avatar.name} (${avatar.character})`}
          className="h-20 w-20 object-contain"
          whileHover={prefersReduced ? undefined : { y: -3, scale: 1.06 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        />
      </div>

      <p className="mt-2.5 text-xs font-black text-[#171717]">{avatar.name}</p>
      <p className="text-[10px] font-bold text-[#2563EB]">{avatar.character}</p>
      <p className="mt-1 line-clamp-2 text-[11px] font-medium text-[#737373]">
        {avatar.description}
      </p>
    </motion.button>
  )
}
