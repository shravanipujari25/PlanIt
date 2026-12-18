import planitLogo from '../assets/images/planit-logo.png'

const SIZES = {
  sm: 'h-9 w-9',
  md: 'h-10 w-10',
  lg: 'h-14 w-14',
  xl: 'h-16 w-16',
}

export default function Logo({
  size = 'md',
  showText = true,
  className = '',
  textClassName = '',
}) {
  const sizeClass = SIZES[size] || SIZES.md

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <img
        src={planitLogo}
        alt="PlanIt logo"
        className={`${sizeClass} rounded-xl object-contain shrink-0`}
      />
      {showText && (
        <span
          className={`font-bold tracking-tight text-[#171717] ${textClassName || 'text-xl'}`}
        >
          PlanIt
        </span>
      )}
    </span>
  )
}
