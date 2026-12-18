import { Link } from 'react-router-dom'
import { motion } from 'motion/react'

const VARIANTS = {
  primary:
    'bg-[#1677EF] text-white hover:bg-[#1266D4] shadow-[0_10px_24px_-6px_rgba(22,119,239,0.45)] hover:shadow-[0_14px_28px_-6px_rgba(22,119,239,0.55)]',
  secondary:
    'bg-white text-[#171717] border border-[#E5E7EB] hover:border-[#D1D5DB] hover:bg-[#F9FAFB] shadow-xs',
  ghost:
    'bg-transparent text-[#171717] hover:bg-[#171717]/5',
}

const SIZES = {
  sm: 'px-4 py-2 text-sm rounded-xl',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-7 py-3.5 text-base rounded-2xl',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  className = '',
  onClick,
  type = 'button',
  ...props
}) {
  const baseClasses = `inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1677EF] ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`

  if (to) {
    return (
      <motion.div
        whileHover={{ y: -1.5 }}
        whileTap={{ scale: 0.98 }}
        className="inline-block"
      >
        <Link to={to} className={baseClasses} {...props}>
          {children}
        </Link>
      </motion.div>
    )
  }

  if (href) {
    return (
      <motion.a
        href={href}
        whileHover={{ y: -1.5 }}
        whileTap={{ scale: 0.98 }}
        className={baseClasses}
        {...props}
      >
        {children}
      </motion.a>
    )
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      whileHover={{ y: -1.5 }}
      whileTap={{ scale: 0.98 }}
      className={baseClasses}
      {...props}
    >
      {children}
    </motion.button>
  )
}
