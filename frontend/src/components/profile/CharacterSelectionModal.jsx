import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X, Sparkles } from 'lucide-react'
import { PERSONALITY_AVATARS, getAvatarById } from '../../constants/avatars'
import CharacterCard from './CharacterCard'
import Avatar from '../ui/Avatar'

export default function CharacterSelectionModal({
  isOpen,
  currentAvatarId,
  onClose,
  onConfirm,
}) {
  const [selectedId, setSelectedId] = useState(currentAvatarId || 'owl')

  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleEsc)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const previewAvatar = getAvatarById(selectedId)

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 14 }}
          onClick={(e) => e.stopPropagation()}
          className="relative flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-[28px] sm:rounded-[32px] border-3 border-[#171717] bg-[#FFFEF5] shadow-[0_10px_0_#171717]"
        >
          {/* Header */}
          <div className="flex shrink-0 items-start justify-between gap-4 border-b-2 border-[#E5E2D4] px-6 py-5">
            <div>
              <span className="inline-flex items-center gap-1 text-[10px] font-black tracking-widest text-[#2563EB] uppercase">
                <Sparkles className="h-3 w-3" />
                Character Customization
              </span>
              <h2 className="mt-1 text-2xl font-black text-[#171717]">
                Meet your little alter ego.
              </h2>
              <p className="text-xs font-medium text-[#737373]">
                Pick the character that feels most like you.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close character selection"
              className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#171717] bg-white text-[#171717] hover:bg-[#FDE047] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Character Gallery (4 cols desktop, 3 tablet, 2 mobile; clean scroll without clipping) */}
          <div className="min-h-0 flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {PERSONALITY_AVATARS.map((avatar) => (
                <CharacterCard
                  key={avatar.id}
                  avatar={avatar}
                  selected={selectedId === avatar.id}
                  onSelect={setSelectedId}
                />
              ))}
            </div>
          </div>

          {/* Footer Preview & Confirmation */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t-2 border-[#E5E2D4] bg-white px-6 py-4">
            <div className="flex items-center gap-3">
              <Avatar
                avatarId={selectedId}
                className="h-11 w-11 border-2 border-[#171717]"
                rounded="rounded-2xl"
              />
              <div>
                <p className="text-xs font-black text-[#171717]">
                  {previewAvatar.name} — {previewAvatar.character}
                </p>
                <p className="text-[11px] font-medium text-[#737373]">
                  {previewAvatar.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border-2 border-[#171717] bg-white px-4 py-2 text-xs font-extrabold text-[#171717] hover:bg-[#F5F5F0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => onConfirm(selectedId)}
                className="rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] hover:bg-[#1D4ED8] cursor-pointer"
              >
                That&apos;s me!
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
