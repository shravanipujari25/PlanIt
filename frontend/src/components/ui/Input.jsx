import { motion, AnimatePresence } from 'motion/react'

export default function Input({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  icon: Icon,
  rightElement = null,
  error = '',
  autoComplete,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold tracking-wide text-[#171717] dark:text-slate-200"
        >
          {label}
        </label>
      )}

      <div
        className={`group relative flex items-center rounded-2xl border bg-white shadow-[0_4px_14px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 dark:bg-slate-800/90 ${
          error
            ? 'border-rose-400 ring-4 ring-rose-500/10'
            : 'border-[#E5E7EB] hover:border-[#D1D5DB] focus-within:border-[#1677EF] focus-within:ring-4 focus-within:ring-[#1677EF]/10 dark:border-slate-700 dark:hover:border-slate-600'
        } ${disabled ? 'opacity-60' : ''}`}
      >
        {Icon && (
          <span className="pointer-events-none pl-4 text-[#A3A3A3] transition-colors duration-200 group-focus-within:text-[#1677EF]">
            <Icon className="h-4.5 w-4.5" />
          </span>
        )}

        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full bg-transparent py-3.5 text-sm font-medium text-[#171717] placeholder:font-normal placeholder:text-[#A3A3A3] focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500 ${
            Icon ? 'pl-3' : 'pl-4'
          } ${rightElement ? 'pr-2' : 'pr-4'}`}
          {...props}
        />

        {rightElement && <div className="pr-3">{rightElement}</div>}
      </div>

      <AnimatePresence mode="wait">
        {error && (
          <motion.p
            id={`${id}-error`}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="mt-1.5 pl-1 text-xs font-medium text-rose-500"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
