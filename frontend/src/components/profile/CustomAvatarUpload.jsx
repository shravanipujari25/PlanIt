import { useRef, useState } from 'react'
import { Upload, Trash2, Image as ImageIcon } from 'lucide-react'

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
const MAX_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

export default function CustomAvatarUpload({
  previewUrl,
  onSelectFile,
  onRemove,
}) {
  const inputRef = useRef(null)
  const [error, setError] = useState('')

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Please select a PNG, JPG, WebP, or GIF image.')
      e.target.value = ''
      return
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError('Image size must be 5 MB or less.')
      e.target.value = ''
      return
    }

    setError('')
    const objectUrl = URL.createObjectURL(file)
    onSelectFile(file, objectUrl)
  }

  return (
    <div className="rounded-2xl border border-dashed border-[#D1D5DB] bg-[#FAFAFA] p-4 dark:border-slate-700 dark:bg-slate-800/50">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          {/* Circular Cropping Preview */}
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white shadow-sm ring-2 ring-[#E5E7EB] dark:border-slate-800 dark:bg-slate-800 dark:ring-slate-700">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Custom avatar preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageIcon className="h-5 w-5 text-[#A3A3A3]" />
            )}
          </div>

          <div>
            <p className="text-xs font-bold text-[#171717] dark:text-slate-100">
              Upload your own photo
            </p>
            <p className="mt-0.5 text-[11px] text-[#737373] dark:text-slate-400">
              PNG, JPG, WebP, or GIF up to 5 MB.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#171717] shadow-2xs transition hover:bg-[#F3F4F6] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5 text-[#1677EF]" />
            <span>{previewUrl ? 'Replace' : 'Choose Photo'}</span>
          </button>

          {previewUrl && (
            <button
              type="button"
              onClick={() => {
                setError('')
                if (inputRef.current) inputRef.current.value = ''
                onRemove()
              }}
              aria-label="Remove custom photo"
              className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2.5 text-xs font-medium text-rose-500">
          {error}
        </p>
      )}
    </div>
  )
}
