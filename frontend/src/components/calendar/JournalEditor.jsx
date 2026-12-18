import { useState, useEffect, useRef } from 'react'
import { Trash2, Check, Loader2 } from 'lucide-react'

export default function JournalEditor({
  dateISO,
  initialText = '',
  onSave,
  onDelete,
}) {
  const [text, setText] = useState(initialText)
  const [saveState, setSaveState] = useState('idle') // 'idle' | 'saving' | 'saved' | 'error'
  const timerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleTextChange = (e) => {
    const nextText = e.target.value
    setText(nextText)
    setSaveState('saving')
    if (timerRef.current) clearTimeout(timerRef.current)

    timerRef.current = setTimeout(async () => {
      try {
        await onSave(dateISO, nextText)
        setSaveState('saved')
      } catch {
        setSaveState('error')
      }
    }, 550)
  }

  const handleDelete = async () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setText('')
    await onDelete(dateISO)
    setSaveState('idle')
  }

  return (
    <div className="rounded-2xl border border-[#E5E2D4] bg-white p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-xs font-extrabold tracking-wide text-[#171717] uppercase">
          A thought for today...
        </h3>

        <div className="flex items-center gap-2">
          {saveState === 'saving' && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#737373]">
              <Loader2 className="h-3 w-3 animate-spin" />
              Saving your thoughts...
            </span>
          )}
          {saveState === 'saved' && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
              <Check className="h-3 w-3" />
              Saved in your diary.
            </span>
          )}
          {saveState === 'error' && (
            <span className="text-[11px] font-bold text-rose-600">
              Could not save entry.
            </span>
          )}

          {text.trim().length > 0 && (
            <button
              type="button"
              onClick={handleDelete}
              aria-label="Delete journal entry"
              title="Clear entry"
              className="rounded-lg p-1 text-[#A3A3A3] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Lined-Paper Writing Area */}
      <textarea
        rows={4}
        value={text}
        onChange={handleTextChange}
        placeholder="Dear diary, today I..."
        aria-label="Personal journal entry"
        style={{
          fontFamily: 'var(--font-handwriting)',
          lineHeight: '28px',
          backgroundImage:
            'repeating-linear-gradient(transparent, transparent 27px, #E5E7EB 28px)',
        }}
        className="w-full resize-none rounded-xl bg-[#FFFEF5] px-3 py-1 text-sm font-medium text-[#171717] placeholder:text-[#A3A3A3] focus:outline-none"
      />

      {!text.trim() && (
        <p className="mt-1.5 text-[11px] font-medium italic text-[#737373]">
          Every day has a story. What&apos;s yours?
        </p>
      )}
    </div>
  )
}
