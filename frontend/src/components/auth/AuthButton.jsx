import { motion } from 'motion/react'
import { Loader2 } from 'lucide-react'

export default function AuthButton({
  children,
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = true,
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
      whileHover={isDisabled ? undefined : { y: -2 }}
      whileTap={isDisabled ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 350, damping: 22 }}
      className={`inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#171717] bg-[#2563EB] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_0_#171717] transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
        fullWidth ? 'w-full' : ''
      } ${isDisabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span>{children}</span>
    </motion.button>
  )
}
