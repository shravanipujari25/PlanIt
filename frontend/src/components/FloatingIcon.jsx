import { motion } from 'motion/react'

export default function FloatingIcon({
  icon: Icon,
  label,
  iconColor = 'text-[#1677EF]',
  bgTint = 'bg-[#1677EF]/10',
  rotate = 0,
  delay = 0,
  duration = 5,
  className = '',
}) {
  return (
    <motion.div
      aria-label={label}
      title={label}
      initial={{ opacity: 0, y: 16, rotate }}
      whileInView={{ opacity: 1, y: 0, rotate }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay }}
      className={`inline-block ${className}`}
    >
      <motion.div
        animate={{ y: [0, -7, 0] }}
        transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay }}
        whileHover={{ scale: 1.1, rotate: 0 }}
        style={{ transform: `rotate(${rotate}deg)` }}
        className="shadow-soft-3d flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E5E7EB]/90 bg-white transition-shadow hover:shadow-lg sm:h-16 sm:w-16"
      >
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${bgTint} ${iconColor} sm:h-10 sm:w-10`}
        >
          <Icon className="h-5 w-5 sm:h-5.5 sm:w-5.5" />
        </div>
      </motion.div>
    </motion.div>
  )
}
