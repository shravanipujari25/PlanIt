import { useState, useRef, useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Upload, Trash2, Sparkles, X, Image as ImageIcon } from 'lucide-react'

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
const MAX_SIZE_BYTES = 2 * 1024 * 1024 // 2 MB

export default function ProfilePhotoUpload({
  isOpen,
  currentPhotoUrl,
  onClose,
  onSavePhoto,
  onReturnToCharacter,
}) {
  const inputRef = useRef(null)
  const [previewUrl, setPreviewUrl] = useState(currentPhotoUrl || null)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const processFile = (file) => {
    if (!file) return
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Please choose a PNG, JPG, WebP, or GIF image.')
      return
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('Photo size must be 2 MB or less.')
      return
    }
    setError('')
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleConfirm = async () => {
    setSaving(true)
    setError('')
    try {
      if (!previewUrl) {
        const res = await onReturnToCharacter()
        if (res?.ok !== false) onClose()
        else setError(res?.message || 'Could not remove photo.')
        return
      }
      const res = await onSavePhoto({ dataUrl: previewUrl })
      if (res?.ok) {
        onClose()
      } else {
        setError(res?.message || 'Could not save photo.')
      }
    } finally {
      setSaving(false)
    }
  }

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
          className="relative w-full max-w-md rounded-[32px] border-3 border-[#171717] bg-[#FFFEF5] p-6 shadow-[0_10px_0_#171717]"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo upload"
            className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#171717] bg-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          <span className="text-[10px] font-black tracking-widest text-[#2563EB] uppercase">
            Polaroid Frame
          </span>
          <h2 className="mt-1 text-xl font-black text-[#171717]">
            Upload your photo.
          </h2>
          <p className="text-xs font-medium text-[#737373]">
            Drop a favorite snapshot or browse from your device.
          </p>

          {/* Polaroid Preview */}
          <div className="my-5 flex justify-center">
            <div className="w-44 rounded-2xl border-2 border-[#171717] bg-white p-2.5 pb-4 shadow-[0_4px_0_#171717]">
              <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F5F5F0]">
                {previewUrl ? (
                  <motion.img
                    key={previewUrl}
                    initial={{ y: -24, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 240, damping: 20 }}
                    src={previewUrl}
                    alt="Uploaded Polaroid preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageIcon className="h-8 w-8 text-[#A3A3A3]" />
                )}
              </div>
              <p
                style={{ fontFamily: 'var(--font-handwriting)' }}
                className="mt-2 text-center text-xs font-bold text-[#737373]"
              >
                {previewUrl ? 'Looking great!' : 'Waiting for a photo'}
              </p>
            </div>
          </div>

          {/* Drag & Drop Area */}
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setIsDragging(false)
              processFile(e.dataTransfer.files?.[0])
            }}
            className={`rounded-2xl border-2 border-dashed p-4 text-center transition ${
              isDragging
                ? 'border-[#2563EB] bg-[#EFF6FF]'
                : 'border-[#D4D4D8] bg-white'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={(e) => processFile(e.target.files?.[0])}
              className="hidden"
            />
            <p className="text-xs font-bold text-[#525252]">
              Drag &amp; drop your image here, or
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-2 inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#FDE047] px-4 py-1.5 text-xs font-extrabold text-[#171717] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              {previewUrl ? 'Replace photo' : 'Browse files'}
            </button>
            <p className="mt-1.5 text-[10px] font-medium text-[#737373]">
              PNG, JPG, WebP, or GIF up to 2 MB
            </p>
          </div>

          {error && (
            <p className="mt-2 text-center text-xs font-bold text-rose-600">
              {error}
            </p>
          )}

          {/* Bottom Actions */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {previewUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setPreviewUrl(null)
                    if (inputRef.current) inputRef.current.value = ''
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  Remove
                </button>
              )}

              <button
                type="button"
                onClick={async () => {
                  const res = await onReturnToCharacter()
                  if (res?.ok !== false) onClose()
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[11px] font-bold text-[#2563EB] hover:bg-[#EFF6FF] cursor-pointer"
              >
                <Sparkles className="h-3 w-3" />
                Use character avatar
              </button>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={handleConfirm}
              className="rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] hover:bg-[#1D4ED8] disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Photo'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
