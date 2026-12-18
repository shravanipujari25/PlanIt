import { StickerSvg } from './DiaryStickers'

export function MonthlyHeadingSvg({ monthIndex, className = 'h-12 w-12' }) {
  switch (monthIndex) {
    case 0: // January: Warm coffee & snowflake
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <rect x="10" y="20" width="22" height="18" rx="6" fill="#E0F2FE" stroke="#171717" strokeWidth="2.5" />
          <path d="M32 24H35.5C37.5 24 39 25.5 39 27.5C39 29.5 37.5 31 35.5 31H32" stroke="#171717" strokeWidth="2.5" />
          <path d="M16 14C16 11.5 18.5 11.5 18.5 14M22 13C22 10.5 24.5 10.5 24.5 13" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M36 9V17M32 13H40M33.2 10.2L38.8 15.8M38.8 10.2L33.2 15.8" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 1: // February: Love note envelope
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <rect x="7" y="14" width="34" height="22" rx="5" fill="#FFE4E6" stroke="#171717" strokeWidth="2.5" />
          <path d="M8 16L24 27L40 16" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M24 28C24 28 18 23.5 18 19.8C18 17.8 19.6 16.4 21.4 16.4C22.6 16.4 23.5 17.1 24 18C24.5 17.1 25.4 16.4 26.6 16.4C28.4 16.4 30 17.8 30 19.8C30 23.5 24 28 24 28Z" fill="#F43F5E" stroke="#171717" strokeWidth="2" />
        </svg>
      )
    case 2: // March: Wildflower & butterfly
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M24 40V22" stroke="#15803D" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M24 33C20 33 17 30 17 27C20 27 23 29 24 33Z" fill="#4ADE80" stroke="#171717" strokeWidth="2" />
          <circle cx="24" cy="14" r="4.5" fill="#FEF08A" stroke="#171717" strokeWidth="2" />
          <circle cx="31" cy="19" r="4.5" fill="#FEF08A" stroke="#171717" strokeWidth="2" />
          <circle cx="17" cy="19" r="4.5" fill="#FEF08A" stroke="#171717" strokeWidth="2" />
          <circle cx="24" cy="19" r="4" fill="#F59E0B" stroke="#171717" strokeWidth="2" />
          <ellipse cx="36" cy="11" rx="3.5" ry="2.8" fill="#60A5FA" stroke="#171717" strokeWidth="1.8" />
        </svg>
      )
    case 3: // April: Smiling sun
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="10" fill="#FDE047" stroke="#171717" strokeWidth="2.5" />
          <path d="M24 6V10M24 38V42M6 24H10M38 24H42M11.3 11.3L14.2 14.2M33.8 33.8L36.7 36.7M36.7 11.3L33.8 14.2M14.2 33.8L11.3 36.7" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="21" cy="22.5" r="1.3" fill="#171717" />
          <circle cx="27" cy="22.5" r="1.3" fill="#171717" />
          <path d="M21 26.5C22.2 28 25.8 28 27 26.5" stroke="#171717" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 4: // May: Ice cream & mango sun
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M16 24L24 41L32 24H16Z" fill="#FDBA74" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="24" cy="18" r="8" fill="#FB923C" stroke="#171717" strokeWidth="2.5" />
          <circle cx="29" cy="14" r="4.5" fill="#FDE047" stroke="#171717" strokeWidth="2" />
          <circle cx="24" cy="9" r="2.2" fill="#F43F5E" stroke="#171717" strokeWidth="1.8" />
        </svg>
      )
    case 5: // June: Rainy umbrella & paper boat
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M8 23C8 14.2 15.2 8 24 8C32.8 8 40 14.2 40 23H8Z" fill="#60A5FA" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M24 23V35C24 37.2 22.2 39 20 39C18.3 39 17 37.8 17 36" stroke="#171717" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M12 31L10 35M36 30L34 34" stroke="#3B82F6" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )
    case 6: // July: Little frog on mushroom
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M12 26C12 19 17.5 14 24 14C30.5 14 36 19 36 26H12Z" fill="#34D399" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="17" cy="15" r="4" fill="#34D399" stroke="#171717" strokeWidth="2.2" />
          <circle cx="31" cy="15" r="4" fill="#34D399" stroke="#171717" strokeWidth="2.2" />
          <circle cx="17" cy="15" r="1.4" fill="#171717" />
          <circle cx="31" cy="15" r="1.4" fill="#171717" />
          <path d="M20 22C22 24 26 24 28 22" stroke="#171717" strokeWidth="2" strokeLinecap="round" />
          <rect x="19" y="26" width="10" height="12" rx="3" fill="#FEF3C7" stroke="#171717" strokeWidth="2.2" />
        </svg>
      )
    case 7: // August: Hot-air balloon
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M24 6C16 6 11 12 11 19C11 25 18 30 20 33H28C30 30 37 25 37 19C37 12 32 6 24 6Z" fill="#38BDF8" stroke="#171717" strokeWidth="2.5" />
          <path d="M24 6C20 12 20 26 22 33M24 6C28 12 28 26 26 33" stroke="#171717" strokeWidth="2" />
          <rect x="19" y="36" width="10" height="6" rx="2" fill="#F5E6CA" stroke="#171717" strokeWidth="2.2" />
        </svg>
      )
    case 8: // September: Stacked books & coffee
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <rect x="8" y="26" width="26" height="8" rx="2" fill="#FDE68A" stroke="#171717" strokeWidth="2.3" />
          <rect x="11" y="18" width="24" height="8" rx="2" fill="#D6C2A3" stroke="#171717" strokeWidth="2.3" />
          <rect x="26" y="10" width="12" height="10" rx="3" fill="#FFFFFF" stroke="#171717" strokeWidth="2.2" />
          <path d="M30 7C30 5 32 5 32 7M34 7C34 5 36 5 36 7" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 9: // October: Pumpkin & autumn leaf
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M24 12C24 9 26 7 28 7" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="24" cy="27" rx="14" ry="11" fill="#FB923C" stroke="#171717" strokeWidth="2.5" />
          <ellipse cx="24" cy="27" rx="7" ry="11" fill="#FDBA74" stroke="#171717" strokeWidth="2.2" />
          <path d="M35 12L41 10L39 16L35 12Z" fill="#F59E0B" stroke="#171717" strokeWidth="1.8" />
        </svg>
      )
    case 10: // November: Glowing lantern
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M19 10H29" stroke="#171717" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="14" y="14" width="20" height="24" rx="6" fill="#EDE9FE" stroke="#171717" strokeWidth="2.5" />
          <path d="M24 20C21 24 21 28 24 31C27 28 27 24 24 20Z" fill="#FDE047" stroke="#171717" strokeWidth="2" />
          <path d="M9 14L11 16M39 14L37 16M9 30L11 28M39 30L37 28" stroke="#7C3AED" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )
    case 11: // December: Pine tree & star
    default:
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M24 8L13 24H20L11 35H37L28 24H35L24 8Z" fill="#4ADE80" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="21" y="35" width="6" height="6" rx="1" fill="#92400E" stroke="#171717" strokeWidth="2.2" />
          <circle cx="24" cy="7" r="2.8" fill="#FDE047" stroke="#171717" strokeWidth="1.8" />
          <circle cx="21" cy="21" r="1.8" fill="#DC2626" />
          <circle cx="27" cy="29" r="1.8" fill="#FDE047" />
        </svg>
      )
  }
}

export function SeasonalEmptyStateSvg({ monthIndex, className = 'mb-3 h-20 w-24' }) {
  return (
    <div className="relative flex flex-col items-center">
      <MonthlyHeadingSvg monthIndex={monthIndex} className={className} />
    </div>
  )
}

export function SeasonalStickerSvg({ id, className = 'h-6 w-6' }) {
  switch (id) {
    // January
    case 'jan-snowflake':
    case 'dec-snowflake':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 4V28M4 16H28M7.5 7.5L24.5 24.5M24.5 7.5L7.5 24.5" stroke="#0284C7" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="16" cy="16" r="3" fill="#E0F2FE" stroke="#171717" strokeWidth="2" />
        </svg>
      )
    case 'jan-scarf':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="6" y="8" width="20" height="8" rx="4" fill="#38BDF8" stroke="#171717" strokeWidth="2.2" />
          <path d="M18 16H24V26L21 24L18 26V16Z" fill="#BAE6FD" stroke="#171717" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      )
    case 'jan-coffee':
    case 'sep-mug':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M7 12H22V20C22 23.3 19.3 26 16 26H13C9.7 26 7 23.3 7 20V12Z" fill="#FEF3C7" stroke="#171717" strokeWidth="2.3" />
          <path d="M22 14H24.5C26 14 27 15 27 16.5C27 18 26 19 24.5 19H22" stroke="#171717" strokeWidth="2.3" />
          <path d="M11 7C11 5 13 5 13 7M16 7C16 5 18 5 18 7" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 'jan-sparkle':
    case 'apr-ray':
    case 'nov-star':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 3L19 13L29 16L19 19L16 29L13 19L3 16L13 13L16 3Z" fill="#FDE047" stroke="#171717" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      )

    // February
    case 'feb-heart':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 27C16 27 5 19.5 5 11.5C5 7.9 7.8 5 11.3 5C13.4 5 15.2 6.1 16 7.7C16.8 6.1 18.6 5 20.7 5C24.2 5 27 7.9 27 11.5C27 19.5 16 27 16 27Z" fill="#F43F5E" stroke="#171717" strokeWidth="2.3" />
        </svg>
      )
    case 'feb-envelope':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="4" y="8" width="24" height="16" rx="3" fill="#FFE4E6" stroke="#171717" strokeWidth="2.3" />
          <path d="M5 10L16 18L27 10" stroke="#171717" strokeWidth="2.2" />
          <circle cx="16" cy="17" r="2.5" fill="#F43F5E" />
        </svg>
      )
    case 'feb-rose':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 16V28" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="16" cy="11" r="6" fill="#FB7185" stroke="#171717" strokeWidth="2.2" />
          <path d="M13 11C13 9 19 9 19 11" stroke="#881337" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 'feb-quill':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M25 5C17 6 11 13 8 24L11 26C19 22 25 14 25 5Z" fill="#FECDD3" stroke="#171717" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M7 27L19 12" stroke="#171717" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )

    // March
    case 'mar-butterfly':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <ellipse cx="10" cy="12" rx="6" ry="5" fill="#FEF08A" stroke="#171717" strokeWidth="2.1" />
          <ellipse cx="22" cy="12" rx="6" ry="5" fill="#FEF08A" stroke="#171717" strokeWidth="2.1" />
          <ellipse cx="11" cy="20" rx="4.5" ry="4" fill="#4ADE80" stroke="#171717" strokeWidth="2.1" />
          <ellipse cx="21" cy="20" rx="4.5" ry="4" fill="#4ADE80" stroke="#171717" strokeWidth="2.1" />
          <line x1="16" y1="8" x2="16" y2="25" stroke="#171717" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )
    case 'mar-flower':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="8" r="4" fill="#FEF08A" stroke="#171717" strokeWidth="2" />
          <circle cx="24" cy="14" r="4" fill="#FEF08A" stroke="#171717" strokeWidth="2" />
          <circle cx="21" cy="23" r="4" fill="#FEF08A" stroke="#171717" strokeWidth="2" />
          <circle cx="11" cy="23" r="4" fill="#FEF08A" stroke="#171717" strokeWidth="2" />
          <circle cx="8" cy="14" r="4" fill="#FEF08A" stroke="#171717" strokeWidth="2" />
          <circle cx="16" cy="16" r="4.2" fill="#4ADE80" stroke="#171717" strokeWidth="2" />
        </svg>
      )
    case 'mar-sprout':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 27V14" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M16 15C16 9 22 6 26 8C26 13 21 16 16 15Z" fill="#4ADE80" stroke="#171717" strokeWidth="2" />
          <path d="M16 18C16 12 10 9 6 11C6 16 11 19 16 18Z" fill="#86EFAC" stroke="#171717" strokeWidth="2" />
        </svg>
      )
    case 'mar-bee':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <ellipse cx="16" cy="18" rx="8" ry="6" fill="#FDE047" stroke="#171717" strokeWidth="2.2" />
          <path d="M14 12V24M19 12.5V23.5" stroke="#171717" strokeWidth="2.2" />
          <ellipse cx="13" cy="10" rx="3.5" ry="4" fill="#E0F2FE" stroke="#171717" strokeWidth="1.8" />
          <ellipse cx="19" cy="10" rx="3.5" ry="4" fill="#E0F2FE" stroke="#171717" strokeWidth="1.8" />
        </svg>
      )

    // April
    case 'apr-sun':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="7" fill="#FDE047" stroke="#171717" strokeWidth="2.3" />
          <path d="M16 3V6M16 26V29M3 16H6M26 16H29M6.8 6.8L9 9M23 23L25.2 25.2M25.2 6.8L23 9M9 23L6.8 25.2" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )
    case 'apr-lemon':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <ellipse cx="16" cy="17" rx="10" ry="7.5" fill="#FDE047" stroke="#171717" strokeWidth="2.3" />
          <path d="M16 9C18 6 22 6 23 8" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )
    case 'apr-sunflower':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="10" fill="#FDE047" stroke="#171717" strokeWidth="2.2" />
          <circle cx="16" cy="16" r="5" fill="#92400E" stroke="#171717" strokeWidth="2" />
        </svg>
      )

    // May
    case 'may-mango':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M18 6C24 6 27 11 25 18C23 24 16 27 11 25C7 23 8 15 12 10C14 7 16 6 18 6Z" fill="#FB923C" stroke="#171717" strokeWidth="2.3" />
          <path d="M18 6C19 4 22 4 23 5" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )
    case 'may-icecream':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M10 16L16 28L22 16H10Z" fill="#FDBA74" stroke="#171717" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="16" cy="12" r="6" fill="#FDA4AF" stroke="#171717" strokeWidth="2.2" />
        </svg>
      )
    case 'may-sunglasses':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="4" y="12" width="10" height="8" rx="3" fill="#171717" />
          <rect x="18" y="12" width="10" height="8" rx="3" fill="#171717" />
          <path d="M14 14H18" stroke="#171717" strokeWidth="2.5" />
          <path d="M6 14L9 17M20 14L23 17" stroke="#FDE047" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )
    case 'may-umbrella':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M5 17C5 10.5 10 6 16 6C22 6 27 10.5 27 17H5Z" fill="#FB923C" stroke="#171717" strokeWidth="2.2" />
          <path d="M16 17V27" stroke="#171717" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      )

    // June
    case 'jun-umbrella':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M5 16C5 10 10 6 16 6C22 6 27 10 27 16H5Z" fill="#60A5FA" stroke="#171717" strokeWidth="2.3" />
          <path d="M16 16V24C16 25.7 14.7 27 13 27" stroke="#171717" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      )
    case 'jun-cloud':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M9 22H23C25.8 22 28 19.8 28 17C28 14.5 26.2 12.5 23.8 12.1C22.9 9.1 20.2 7 17 7C13.1 7 10 10.1 10 14C7.8 14.4 6 16.3 6 18.6C6 20.5 7.3 22 9 22Z" fill="#E2E8F0" stroke="#171717" strokeWidth="2.2" />
        </svg>
      )
    case 'jun-boat':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M4 20H28L24 26H8L4 20Z" fill="#FFFFFF" stroke="#171717" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M16 7L24 20H8L16 7Z" fill="#DBEAFE" stroke="#171717" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      )
    case 'jun-raindrop':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 5C16 5 8 14.5 8 20C8 24.4 11.6 28 16 28C20.4 28 24 24.4 24 20C24 14.5 16 5 16 5Z" fill="#60A5FA" stroke="#171717" strokeWidth="2.2" />
        </svg>
      )

    // July
    case 'jul-frog':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <ellipse cx="16" cy="19" rx="10" ry="7" fill="#34D399" stroke="#171717" strokeWidth="2.2" />
          <circle cx="11" cy="12" r="3" fill="#34D399" stroke="#171717" strokeWidth="2" />
          <circle cx="21" cy="12" r="3" fill="#34D399" stroke="#171717" strokeWidth="2" />
          <circle cx="11" cy="12" r="1" fill="#171717" />
          <circle cx="21" cy="12" r="1" fill="#171717" />
        </svg>
      )
    case 'jul-mushroom':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M6 17C6 10.5 10.5 6 16 6C21.5 6 26 10.5 26 17H6Z" fill="#FB7185" stroke="#171717" strokeWidth="2.2" />
          <rect x="12" y="17" width="8" height="10" rx="2" fill="#FEF3C7" stroke="#171717" strokeWidth="2.2" />
          <circle cx="12" cy="12" r="1.5" fill="#FFFFFF" />
          <circle cx="19" cy="11" r="1.5" fill="#FFFFFF" />
        </svg>
      )
    case 'jul-leaf':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M7 24C7 13 14 7 25 7C25 18 19 25 8 25" fill="#4ADE80" stroke="#171717" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M6 26L19 13" stroke="#171717" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 'jul-clover':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="12" cy="12" r="4.5" fill="#34D399" stroke="#171717" strokeWidth="2" />
          <circle cx="20" cy="12" r="4.5" fill="#34D399" stroke="#171717" strokeWidth="2" />
          <circle cx="12" cy="20" r="4.5" fill="#34D399" stroke="#171717" strokeWidth="2" />
          <circle cx="20" cy="20" r="4.5" fill="#34D399" stroke="#171717" strokeWidth="2" />
          <path d="M16 20V28" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )

    // August
    case 'aug-balloon':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 4C10.5 4 7 8.5 7 13.5C7 17.5 12 21 13.5 23H18.5C20 21 25 17.5 25 13.5C25 8.5 21.5 4 16 4Z" fill="#38BDF8" stroke="#171717" strokeWidth="2.2" />
          <rect x="13" y="25" width="6" height="4" rx="1" fill="#F5E6CA" stroke="#171717" strokeWidth="2" />
        </svg>
      )
    case 'aug-mountain':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M4 25L13 9L20 20L24 14L28 25H4Z" fill="#BAE6FD" stroke="#171717" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      )
    case 'aug-postcard':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="4" y="8" width="24" height="16" rx="2" fill="#FDFBF7" stroke="#171717" strokeWidth="2.2" />
          <rect x="20" y="11" width="5" height="5" fill="#38BDF8" stroke="#171717" strokeWidth="1.5" />
          <path d="M8 14H16M8 18H14" stroke="#171717" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 'aug-compass':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="11" fill="#F5E6CA" stroke="#171717" strokeWidth="2.2" />
          <path d="M20 12L17 17L12 20L15 15L20 12Z" fill="#0284C7" stroke="#171717" strokeWidth="1.8" />
        </svg>
      )

    // September
    case 'sep-book':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M4 8H15V25H4V8Z" fill="#FEF3C7" stroke="#171717" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M17 8H28V25H17V8Z" fill="#FDE68A" stroke="#171717" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      )
    case 'sep-pencil':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M6 26L8 19L21 6L26 11L13 24L6 26Z" fill="#FDE047" stroke="#171717" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      )
    case 'sep-bookmark':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M10 5H22V27L16 22L10 27V5Z" fill="#92400E" stroke="#171717" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      )

    // October
    case 'oct-leaf':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 5L20 11L26 10L22 17L26 22L17 22L16 27L15 22L6 22L10 17L6 10L12 11L16 5Z" fill="#EA580C" stroke="#171717" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      )
    case 'oct-pumpkin':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 9V6" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="16" cy="19" rx="11" ry="8.5" fill="#FB923C" stroke="#171717" strokeWidth="2.2" />
          <ellipse cx="16" cy="19" rx="5" ry="8.5" fill="#FDBA74" stroke="#171717" strokeWidth="2" />
        </svg>
      )
    case 'oct-acorn':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M8 14C8 10 24 10 24 14H8Z" fill="#92400E" stroke="#171717" strokeWidth="2.2" />
          <path d="M10 14H22C22 21 19 26 16 27C13 26 10 21 10 14Z" fill="#FDBA74" stroke="#171717" strokeWidth="2.2" />
        </svg>
      )
    case 'oct-cider':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="8" y="11" width="14" height="15" rx="3" fill="#FDBA74" stroke="#171717" strokeWidth="2.2" />
          <path d="M22 14H25C26 14 27 15 27 16.5C27 18 26 19 25 19H22" stroke="#171717" strokeWidth="2.2" />
        </svg>
      )

    // November
    case 'nov-lantern':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <rect x="9" y="8" width="14" height="18" rx="4" fill="#EDE9FE" stroke="#171717" strokeWidth="2.2" />
          <circle cx="16" cy="17" r="3.5" fill="#FDE047" stroke="#171717" strokeWidth="1.8" />
        </svg>
      )
    case 'nov-diya':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M6 19H26C26 24 21.5 27 16 27C10.5 27 6 24 6 19Z" fill="#F59E0B" stroke="#171717" strokeWidth="2.2" />
          <path d="M16 7C13 11 13 15 16 18C19 15 19 11 16 7Z" fill="#FDE047" stroke="#171717" strokeWidth="2" />
        </svg>
      )
    case 'nov-sparkler':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M8 26L18 14" stroke="#171717" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M20 5V11M20 15V21M12 13H18M22 13H28" stroke="#7C3AED" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )

    // December
    case 'dec-pine':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 4L8 16H13L6 25H26L19 16H24L16 4Z" fill="#4ADE80" stroke="#171717" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="14" y="25" width="4" height="4" fill="#92400E" stroke="#171717" strokeWidth="1.8" />
        </svg>
      )
    case 'dec-mitten':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M10 14C10 9.5 13 6 17 6C21 6 24 9.5 24 14V23H10V14Z" fill="#FCA5A5" stroke="#171717" strokeWidth="2.2" />
          <rect x="9" y="22" width="16" height="5" rx="2" fill="#FFFFFF" stroke="#171717" strokeWidth="2" />
        </svg>
      )
    case 'dec-cocoa':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M7 12H22V20C22 23.3 19.3 26 16 26H13C9.7 26 7 23.3 7 20V12Z" fill="#FCA5A5" stroke="#171717" strokeWidth="2.2" />
          <circle cx="12" cy="12" r="2" fill="#FFFFFF" stroke="#171717" strokeWidth="1.5" />
          <circle cx="17" cy="12" r="2" fill="#FFFFFF" stroke="#171717" strokeWidth="1.5" />
        </svg>
      )

    default:
      return <StickerSvg id={id} className={className} />
  }
}
