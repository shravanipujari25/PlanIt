import { motion, useReducedMotion } from 'motion/react'
import { Sparkles, Camera, Stamp } from 'lucide-react'
import { getAvatarById } from '../../constants/avatars'
import Avatar from '../ui/Avatar'

export default function PersonalPassport({
  user,
  stampKey,
  onOpenCharacterModal,
  onOpenPhotoUpload,
}) {
  const prefersReduced = useReducedMotion()
  const activeAvatar = getAvatarById(user.avatarId)

  return (
    <motion.div
      initial={
        prefersReduced
          ? { opacity: 0 }
          : { opacity: 0, rotateX: 8, y: 14, scale: 0.97 }
      }
      animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      {/* Slightly Rotated Collectible Passport Card */}
      <div className="relative rounded-[32px] border-3 border-[#171717] bg-[#FFFEF5] shadow-[0_8px_0_#171717] sm:-rotate-1">
        {/* Decorative Masking Tape */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 left-10 z-20 h-6 w-24 -rotate-3 rounded-xs border border-[#171717]/20 bg-[#FDE047]/80 shadow-xs"
        />

        {/* Blue PlanIt Passport Header */}
        <div className="flex items-center justify-between rounded-t-[29px] border-b-3 border-[#171717] bg-[#2563EB] px-6 py-4 text-white">
          <div>
            <p className="text-[10px] font-black tracking-[0.24em] text-white/80 uppercase">
              PlanIt Republic
            </p>
            <h2 className="text-lg font-black tracking-tight">
              Personal Passport
            </h2>
          </div>
          <span className="rounded-full border border-white/40 bg-white/15 px-3 py-1 text-[10px] font-black tracking-wider uppercase">
            ID #{user.id?.slice(-4) || '0001'}
          </span>
        </div>

        {/* Passport Body */}
        <div className="relative space-y-5 p-6">
          {/* Polaroid-Style Character Frame */}
          <motion.div
            animate={prefersReduced ? undefined : { y: [0, -4, 0] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            className="relative mx-auto w-56 rounded-2xl border-2 border-[#171717] bg-white p-3 pb-5 shadow-[0_5px_0_#171717]"
          >
            {/* Tape on Polaroid */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-1/2 h-4 w-14 -translate-x-1/2 rounded-xs bg-[#DBEAFE] opacity-90"
            />

            <Avatar
              avatarId={user.avatarId}
              customAvatarUrl={user.customAvatarUrl}
              alt={
                user.customAvatarUrl
                  ? `${user.fullName}'s profile photo`
                  : `${activeAvatar.name} (${activeAvatar.character})`
              }
              className="h-44 w-full border border-[#E5E7EB]"
              imgClassName={
                user.customAvatarUrl ? 'h-full w-full' : 'h-36 w-36'
              }
              rounded="rounded-xl"
            />

            <p
              style={{ fontFamily: 'var(--font-handwriting)' }}
              className="mt-2.5 text-center text-sm font-bold text-[#171717]"
            >
              {user.customAvatarUrl
                ? user.fullName
                : `${activeAvatar.name} • ${activeAvatar.character}`}
            </p>
          </motion.div>

          {/* Identity Details & Animated Stamp */}
          <div className="relative flex items-end justify-between gap-3 rounded-2xl border-2 border-[#E5E2D4] bg-white px-4 py-3.5">
            <div className="min-w-0">
              <p className="text-[10px] font-black tracking-wider text-[#737373] uppercase">
                Passport Holder
              </p>
              <p className="truncate text-lg font-black text-[#171717]">
                {user.fullName}
              </p>
              {!user.customAvatarUrl && (
                <p className="mt-0.5 text-xs font-semibold text-[#2563EB]">
                  {activeAvatar.name} — {activeAvatar.description}
                </p>
              )}
              {user.memberSince && (
                <p className="mt-1 text-[11px] font-medium text-[#737373]">
                  Member since {user.memberSince}
                </p>
              )}
            </div>

            {/* Decorative Passport Stamp */}
            <motion.div
              key={stampKey}
              initial={
                stampKey > 0 && !prefersReduced
                  ? { scale: 1.7, rotate: -22, opacity: 0 }
                  : false
              }
              animate={{ scale: 1, rotate: -8, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 280, damping: 16 }}
              className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]"
            >
              <Stamp className="h-4 w-4" />
              <span className="mt-0.5 text-[8px] font-black tracking-wider uppercase">
                Verified
              </span>
            </motion.div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={onOpenCharacterModal}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-[#171717] bg-[#2563EB] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_3px_0_#171717] transition hover:bg-[#1D4ED8] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Customize my character
            </button>

            <button
              type="button"
              onClick={onOpenPhotoUpload}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-[#171717] bg-white px-4 py-2.5 text-xs font-extrabold text-[#171717] transition hover:bg-[#FDE047] cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" />
              Upload my photo
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
