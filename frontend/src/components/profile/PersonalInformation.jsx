import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Pencil, AlertCircle } from 'lucide-react'
import EditProfileForm from './EditProfileForm'

export default function PersonalInformation({ user, onSaveProfile }) {
  const [editing, setEditing] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const handleSave = async ({ fullName, email }) => {
    setFeedback(null)
    try {
      const result = await onSaveProfile({ fullName, email })
      if (result?.ok) {
        setEditing(false)
        setFeedback({ type: 'success', text: 'All updated. Looking good!' })
      } else {
        setFeedback({
          type: 'info',
          text:
            result?.message ||
            'Details validated. Connect backend API (with email verification for email changes) to persist.',
        })
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Unable to save profile changes right now.',
      })
    }
  }

  return (
    <section className="relative rounded-[30px] border-3 border-[#171717] bg-[#FFFEF5] p-6 shadow-[0_6px_0_#171717]">
      {/* Decorative Masking Tape */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 right-8 h-5 w-20 rotate-2 rounded-xs bg-[#DBEAFE] opacity-90"
      />

      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#E5E2D4] pb-4">
        <div>
          <span className="text-[10px] font-black tracking-widest text-[#2563EB] uppercase">
            Handwritten Sheet
          </span>
          <h2 className="mt-0.5 text-2xl font-black text-[#171717]">
            A little about me.
          </h2>
          <p className="text-xs font-medium text-[#737373]">
            The details that make you, you.
          </p>
        </div>

        {!editing && (
          <button
            type="button"
            onClick={() => {
              setFeedback(null)
              setEditing(true)
            }}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#FDE047] px-4 py-2 text-xs font-extrabold text-[#171717] shadow-[0_2px_0_#171717] hover:bg-white cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit my details
          </button>
        )}
      </div>

      <div className="mt-5">
        <AnimatePresence mode="wait">
          {editing ? (
            <EditProfileForm
              key="edit"
              user={user}
              onSave={handleSave}
              onCancel={() => {
                setEditing(false)
                setFeedback(null)
              }}
            />
          ) : (
            <motion.div
              key="readonly"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4 rounded-2xl border border-[#E5E2D4] bg-white p-4"
            >
              <div className="border-b border-dashed border-[#E5E7EB] pb-3">
                <p className="text-[10px] font-black tracking-wider text-[#737373] uppercase">
                  Full name
                </p>
                <p
                  style={{ fontFamily: 'var(--font-handwriting)' }}
                  className="mt-0.5 text-lg font-bold text-[#171717]"
                >
                  {user.fullName}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-black tracking-wider text-[#737373] uppercase">
                  Email address
                </p>
                <p
                  style={{ fontFamily: 'var(--font-handwriting)' }}
                  className="mt-0.5 text-lg font-bold text-[#171717]"
                >
                  {user.email}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-4 flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold ${
              feedback.type === 'success'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                : feedback.type === 'error'
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-[#C7D2FE] bg-[#EFF6FF] text-[#2563EB]'
            }`}
          >
            {feedback.type === 'success' ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
                <motion.path
                  d="M5 13l4 4L19 7"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35 }}
                />
              </svg>
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </motion.div>
        )}
      </div>
    </section>
  )
}
