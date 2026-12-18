import { AnimatePresence, motion } from 'motion/react'

export default function AuthInput({
  id,
  label,
  type = 'text',
  value,
  onChange,
  onFocus,
  onBlur,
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
          className="mb-1.5 block text-xs font-extrabold tracking-wide text-[#171717]"
        >
          {label}
        </label>
      )}

      <div
        className={`group relative flex items-center rounded-2xl border-2 bg-white transition-all duration-200 ${
          error
            ? 'border-rose-500 ring-4 ring-rose-500/15'
            : 'border-[#171717] shadow-[0_3px_0_#171717] focus-within:border-[#2563EB] focus-within:ring-4 focus-within:ring-[#2563EB]/15'
        } ${disabled ? 'opacity-60' : ''}`}
      >
        {Icon && (
          <span className="pointer-events-none pl-4 text-[#737373] transition-colors duration-200 group-focus-within:text-[#2563EB]">
            <Icon className="h-4.5 w-4.5" />
          </span>
        )}

        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full bg-transparent py-3 text-sm font-semibold text-[#171717] placeholder:font-medium placeholder:text-[#A3A3A3] focus:outline-none ${
            Icon ? 'pl-3' : 'pl-4'
          } ${rightElement ? 'pr-2' : 'pr-4'}`}
          {...props}
        />

        {rightElement && <div className="pr-2.5">{rightElement}</div>}
      </div>

      <AnimatePresence mode="wait">
        {error && (
          <motion.p
            id={`${id}-error`}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="mt-1.5 pl-1 text-xs font-bold text-rose-600"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
