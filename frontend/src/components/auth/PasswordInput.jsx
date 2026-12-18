import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Lock, Eye, EyeOff } from 'lucide-react'
import AuthInput from './AuthInput'

export default function PasswordInput({
  id = 'password',
  label = 'Password',
  value,
  onChange,
  onFocus,
  onBlur,
  onVisibilityChange,
  placeholder = 'Enter your password',
  autoComplete = 'current-password',
  disabled = false,
  error = '',
}) {
  const [visible, setVisible] = useState(false)

  const toggleVisibility = () => {
    const next = !visible
    setVisible(next)
    onVisibilityChange?.(next)
  }

  return (
    <AuthInput
      id={id}
      label={label}
      type={visible ? 'text' : 'password'}
      value={value}
      onChange={onChange}
      onFocus={onFocus}
      onBlur={onBlur}
      placeholder={placeholder}
      icon={Lock}
      autoComplete={autoComplete}
      disabled={disabled}
      error={error}
      rightElement={
        <button
          type="button"
          onClick={toggleVisibility}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="flex h-8 w-8 items-center justify-center rounded-xl text-[#737373] transition-colors hover:bg-[#F7F7F2] hover:text-[#171717] focus-visible:outline-2 focus-visible:outline-[#2563EB] cursor-pointer"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={visible ? 'hide' : 'show'}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.14 }}
              className="flex items-center justify-center"
            >
              {visible ? (
                <EyeOff className="h-4.5 w-4.5" />
              ) : (
                <Eye className="h-4.5 w-4.5" />
              )}
            </motion.span>
          </AnimatePresence>
        </button>
      }
    />
  )
}
