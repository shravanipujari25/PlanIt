export function StickerSvg({ id, className = 'h-6 w-6' }) {
  switch (id) {
    case 'star':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 3L19.8 11.5L29 12.6L22.2 18.8L24 28L16 23.3L8 28L9.8 18.8L3 12.6L12.2 11.5L16 3Z" fill="#FDE047" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      )
    case 'heart':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 27C16 27 5 19.5 5 11.5C5 7.9 7.8 5 11.3 5C13.4 5 15.2 6.1 16 7.7C16.8 6.1 18.6 5 20.7 5C24.2 5 27 7.9 27 11.5C27 19.5 16 27 16 27Z" fill="#FDA4AF" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      )
    case 'lightning':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M17 3L6 17H15L13 29L26 14H17L17 3Z" fill="#FDE047" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      )
    case 'sun':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="7" fill="#FDE047" stroke="#171717" strokeWidth="2.5" />
          <path d="M16 3V6M16 26V29M3 16H6M26 16H29M6.8 6.8L9 9M23 23L25.2 25.2M25.2 6.8L23 9M9 23L6.8 25.2" stroke="#171717" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )
    case 'trophy':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M9 6H23V14C23 17.9 19.9 21 16 21C12.1 21 9 17.9 9 14V6Z" fill="#FDE047" stroke="#171717" strokeWidth="2.5" />
          <path d="M16 21V26M11 26H21" stroke="#171717" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )
    case 'butterfly':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <ellipse cx="10" cy="12" rx="6" ry="5" fill="#2563EB" stroke="#171717" strokeWidth="2.2" />
          <ellipse cx="22" cy="12" rx="6" ry="5" fill="#2563EB" stroke="#171717" strokeWidth="2.2" />
          <ellipse cx="11" cy="20" rx="4.5" ry="4" fill="#60A5FA" stroke="#171717" strokeWidth="2.2" />
          <ellipse cx="21" cy="20" rx="4.5" ry="4" fill="#60A5FA" stroke="#171717" strokeWidth="2.2" />
          <line x1="16" y1="8" x2="16" y2="25" stroke="#171717" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )
    case 'plane':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M4 15L28 5L20 27L14 18L4 15Z" fill="#FFFFFF" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M28 5L14 18" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )
    case 'coffee':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M7 12H22V20C22 23.3 19.3 26 16 26H13C9.7 26 7 23.3 7 20V12Z" fill="#FFFFFF" stroke="#171717" strokeWidth="2.5" />
          <path d="M22 14H24.5C26 14 27 15 27 16.5C27 18 26 19 24.5 19H22" stroke="#171717" strokeWidth="2.5" />
          <path d="M11 7C11 5 13 5 13 7M16 7C16 5 18 5 18 7" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 'flower':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="8" r="4" fill="#FDA4AF" stroke="#171717" strokeWidth="2" />
          <circle cx="24" cy="14" r="4" fill="#FDA4AF" stroke="#171717" strokeWidth="2" />
          <circle cx="21" cy="23" r="4" fill="#FDA4AF" stroke="#171717" strokeWidth="2" />
          <circle cx="11" cy="23" r="4" fill="#FDA4AF" stroke="#171717" strokeWidth="2" />
          <circle cx="8" cy="14" r="4" fill="#FDA4AF" stroke="#171717" strokeWidth="2" />
          <circle cx="16" cy="16" r="4.5" fill="#FDE047" stroke="#171717" strokeWidth="2" />
        </svg>
      )
    case 'moon':
    default:
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M22 20.5C16.8 20.5 12.5 16.2 12.5 11C12.5 8.5 13.5 6.2 15.1 4.5C9.5 5.3 5 10.1 5 16C5 22.4 10.1 27.5 16.5 27.5C21.2 27.5 25.2 24.7 27 20.7C25.5 20.6 23.8 20.5 22 20.5Z" fill="#FDE047" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      )
  }
}

export function MoodSvg({ id, className = 'h-7 w-7' }) {
  const fillMap = {
    amazing: '#FDE047',
    good: '#93C5FD',
    okay: '#86EFAC',
    tired: '#E5E7EB',
    low: '#FDA4AF',
  }
  const fill = fillMap[id] || '#FDE047'

  return (
    <svg viewBox="0 0 36 36" className={className} fill="none">
      <circle cx="18" cy="18" r="14" fill={fill} stroke="#171717" strokeWidth="2.5" />
      {id === 'amazing' ? (
        <>
          <path d="M11 15C12 12.5 14 12.5 15 15" stroke="#171717" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M21 15C22 12.5 24 12.5 25 15" stroke="#171717" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M12 20C14 25 22 25 24 20Z" fill="#171717" />
        </>
      ) : id === 'good' ? (
        <>
          <circle cx="13" cy="15" r="2" fill="#171717" />
          <circle cx="23" cy="15" r="2" fill="#171717" />
          <path d="M13 21C15 24 21 24 23 21" stroke="#171717" strokeWidth="2.3" strokeLinecap="round" />
        </>
      ) : id === 'okay' ? (
        <>
          <circle cx="13" cy="15" r="2" fill="#171717" />
          <circle cx="23" cy="15" r="2" fill="#171717" />
          <line x1="13" y1="22" x2="23" y2="22" stroke="#171717" strokeWidth="2.3" strokeLinecap="round" />
        </>
      ) : id === 'tired' ? (
        <>
          <line x1="11" y1="15" x2="15" y2="15" stroke="#171717" strokeWidth="2.3" strokeLinecap="round" />
          <line x1="21" y1="15" x2="25" y2="15" stroke="#171717" strokeWidth="2.3" strokeLinecap="round" />
          <ellipse cx="18" cy="22" rx="2.5" ry="2" fill="#171717" />
        </>
      ) : (
        <>
          <circle cx="13" cy="15" r="2" fill="#171717" />
          <circle cx="23" cy="15" r="2" fill="#171717" />
          <path d="M13 23C15 20 21 20 23 23" stroke="#171717" strokeWidth="2.3" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}
