import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Sticker, X } from 'lucide-react'
import { SeasonalStickerSvg } from './SeasonalIllustrations'
import { DIARY_STICKERS } from './diaryConstants'

export default function SeasonalStickerPicker({
  theme,
  attachedStickers = [],
  onAddSticker,
  onRemoveSticker,
}) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0 })
  const btnRef = useRef(null)
  const sheetRef = useRef(null)

  const openSheet = () => {
    if (!btnRef.current) return
    const rect = btnRef.current.getBoundingClientRect()
    const width = 276
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))
    const top = Math.max(8, rect.top - 220)
    setCoords({ top, left })
    setOpen((p) => !p)
  }

  useEffect(() => {
    if (!open) return
    const handleOutside = (e) => {
      if (btnRef.current?.contains(e.target) || sheetRef.current?.contains(e.target)) {
        return
      }
      setOpen(false)
    }
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    window.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      window.removeEventListener('keydown', handleEsc)
    }
  }, [open])

  const seasonalStickers = theme?.stickers || []

  return (
    <div
      style={{ borderColor: theme?.borderColor || '#E5E2D4' }}
      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-white/85 px-4 py-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-extrabold tracking-wide text-[#525252] uppercase">
          Stickers:
        </span>
        {attachedStickers.length === 0 ? (
          <span className="text-xs font-medium text-[#A3A3A3]">
            Decorate with {theme?.monthName || 'seasonal'} stickers
          </span>
        ) : (
          <AnimatePresence>
            {attachedStickers.map((id, idx) => (
              <motion.div
                key={`${id}-${idx}`}
                initial={{ scale: 1.4, rotate: -14, opacity: 0 }}
                animate={{ scale: 1, rotate: idx % 2 === 0 ? -4 : 4, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                className="group relative inline-flex items-center rounded-xl border border-[#171717] bg-[#FFFEF5] p-1 shadow-2xs"
              >
                <SeasonalStickerSvg id={id} className="h-5 w-5" />
                <button
                  type="button"
                  onClick={() => onRemoveSticker(idx)}
                  aria-label="Remove sticker"
                  className="absolute -top-1.5 -right-1.5 hidden h-4 w-4 items-center justify-center rounded-full bg-[#171717] text-white group-hover:flex cursor-pointer"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      <button
        ref={btnRef}
        type="button"
        onClick={openSheet}
        style={{ backgroundColor: theme?.secondaryColor || '#FDE047' }}
        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] px-3 py-1 text-[11px] font-extrabold text-[#171717] shadow-[0_2px_0_#171717] hover:bg-white cursor-pointer"
      >
        <Sticker className="h-3.5 w-3.5" />
        Add Sticker
      </button>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={sheetRef}
                initial={{ opacity: 0, scale: 0.94, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 8 }}
                style={{
                  position: 'fixed',
                  top: coords.top,
                  left: coords.left,
                  width: 276,
                  zIndex: 60,
                }}
                className="rounded-3xl border-2 border-[#171717] bg-white p-3.5 shadow-[0_6px_0_#171717]"
              >
                {seasonalStickers.length > 0 && (
                  <>
                    <p className="mb-1.5 text-[10px] font-black tracking-wider text-[#2563EB] uppercase">
                      {theme.monthName} Collection
                    </p>
                    <div className="mb-3 grid grid-cols-4 gap-2">
                      {seasonalStickers.map((st) => (
                        <motion.button
                          key={st.id}
                          type="button"
                          whileHover={{ scale: 1.15, rotate: -6 }}
                          whileTap={{ scale: 0.9 }}
                          title={st.label}
                          onClick={() => {
                            onAddSticker(st.id)
                            setOpen(false)
                          }}
                          style={{ backgroundColor: theme.paperBg }}
                          className="flex h-11 w-full items-center justify-center rounded-xl border border-[#E5E7EB] hover:border-[#171717] cursor-pointer"
                        >
                          <SeasonalStickerSvg id={st.id} className="h-6 w-6" />
                        </motion.button>
                      ))}
                    </div>
                  </>
                )}

                <p className="mb-1.5 text-[10px] font-black tracking-wider text-[#737373] uppercase">
                  Classic Stickers
                </p>
                <div className="grid grid-cols-5 gap-1.5">
                  {DIARY_STICKERS.slice(0, 5).map((st) => (
                    <motion.button
                      key={st.id}
                      type="button"
                      whileHover={{ scale: 1.15, rotate: 6 }}
                      whileTap={{ scale: 0.9 }}
                      title={st.label}
                      onClick={() => {
                        onAddSticker(st.id)
                        setOpen(false)
                      }}
                      className="flex h-9 w-full items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#FFFEF5] hover:border-[#171717] cursor-pointer"
                    >
                      <SeasonalStickerSvg id={st.id} className="h-5 w-5" />
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  )
}
