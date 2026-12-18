import { motion } from 'motion/react'
import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-[#1677EF] to-[#2094F3] text-white shadow-[0_12px_26px_-8px_rgba(22,119,239,0.5)] hover:shadow-[0_16px_32px_-8px_rgba(22,119,239,0.6)] hover:brightness-[1.03]',
  secondary:
    'bg-white text-[#171717] border border-[#E5E7EB] hover:border-[#D1D5DB] hover:bg-[#F9FAFB] shadow-xs',
}

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  onClick,
  ...props
}) {
  const isDisabled = disabled || loading

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      whileHover={isDisabled ? undefined : { y: -1.5 }}
      whileTap={isDisabled ? undefined : { scale: 0.985 }}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1677EF] ${
        VARIANTS[variant] || VARIANTS.primary
      } ${fullWidth ? 'w-full' : ''} ${
        isDisabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
      } ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span>{children}</span>
    </motion.button>
  )
}
