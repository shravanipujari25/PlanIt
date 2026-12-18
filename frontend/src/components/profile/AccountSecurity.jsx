import { useState } from 'react'
import { KeyRound } from 'lucide-react'
import ChangePasswordModal from './ChangePasswordModal'

function IllustratedLockSvg() {
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M15 22V16C15 11 19 7 24 7C29 7 33 11 33 16V22"
        stroke="#171717"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <rect
        x="10"
        y="21"
        width="28"
        height="20"
        rx="6"
        fill="#FDE047"
        stroke="#171717"
        strokeWidth="2.8"
      />
      <circle cx="24" cy="30" r="2.8" fill="#171717" />
      <path d="M24 32V36" stroke="#171717" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export default function AccountSecurity({ onChangePassword }) {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <section className="rounded-[30px] border-3 border-[#171717] bg-white p-6 shadow-[0_6px_0_#171717]">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <div className="rounded-2xl border-2 border-[#171717] bg-[#FFFEF5] p-1.5">
            <IllustratedLockSvg />
          </div>
          <div>
            <span className="text-[10px] font-black tracking-widest text-[#2563EB] uppercase">
              Account Security
            </span>
            <h2 className="mt-0.5 text-xl font-black text-[#171717]">
              Under lock &amp; key.
            </h2>
            <p className="text-xs font-medium text-[#737373]">
              Keep your little world safe and secure.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] hover:bg-[#1D4ED8] cursor-pointer"
        >
          <KeyRound className="h-3.5 w-3.5" />
          Change Password
        </button>
      </div>

      <ChangePasswordModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onChangePassword={onChangePassword}
      />
    </section>
  )
}
