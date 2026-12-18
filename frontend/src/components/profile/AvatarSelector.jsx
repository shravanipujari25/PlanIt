import { useState } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import AvatarCard from './AvatarCard'
import CustomAvatarUpload from './CustomAvatarUpload'
import { PERSONALITY_AVATARS, getAvatarById } from '../../constants/avatars'

export default function AvatarSelector({
  isOpen,
  onClose,
  currentAvatarId,
  currentCustomUrl,
  onConfirm,
}) {
  const [selectedId, setSelectedId] = useState(currentAvatarId)
  const [customUrl, setCustomUrl] = useState(currentCustomUrl)
  const [customFile, setCustomFile] = useState(null)

  const previewAvatar = getAvatarById(selectedId)

  const handleConfirm = () => {
    onConfirm({
      avatarId: selectedId,
      customAvatarUrl: customUrl,
      customFile,
    })
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Choose your character"
      description="Pick a little personality that feels like you."
      maxWidth="max-w-3xl"
    >
      {/* Selected Avatar Preview */}
      <div className="mb-5 flex items-center gap-4 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-4 dark:border-slate-800 dark:bg-slate-800/60">
        <div
          className={`relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl shadow-sm ${
            customUrl ? 'rounded-full bg-white' : previewAvatar.pastelBg
          }`}
        >
          <img
            src={customUrl || previewAvatar.image}
            alt={customUrl ? 'Custom profile picture' : previewAvatar.name}
            className="h-full w-full object-cover"
          />
          {!customUrl && (
            <span aria-hidden="true" className="pointer-events-none absolute text-2xl">
              {previewAvatar.emoji}
            </span>
          )}
        </div>

        <div>
          <span className="text-[11px] font-semibold tracking-wide text-[#1677EF] uppercase">
            {customUrl ? 'Custom Photo Selected' : 'Selected Character'}
          </span>
          <h3 className="text-base font-bold text-[#171717] dark:text-slate-100">
            {customUrl ? 'Your Uploaded Photo' : `${previewAvatar.name} — ${previewAvatar.character}`}
          </h3>
          <p className="text-xs text-[#737373] dark:text-slate-400">
            {customUrl
              ? 'Circular preview shown. Click Remove below to switch back to a character.'
              : previewAvatar.description}
          </p>
        </div>
      </div>

      {/* 12-Character Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {PERSONALITY_AVATARS.map((avatar) => (
          <AvatarCard
            key={avatar.id}
            avatar={avatar}
            selected={!customUrl && selectedId === avatar.id}
            onSelect={(id) => {
              setSelectedId(id)
              setCustomUrl(null)
              setCustomFile(null)
            }}
          />
        ))}
      </div>

      {/* Optional Custom Upload */}
      <div className="mt-5">
        <CustomAvatarUpload
          previewUrl={customUrl}
          onSelectFile={(file, url) => {
            setCustomFile(file)
            setCustomUrl(url)
          }}
          onRemove={() => {
            setCustomFile(null)
            setCustomUrl(null)
          }}
        />
      </div>

      {/* Modal Actions */}
      <div className="mt-6 flex flex-col-reverse justify-end gap-3 border-t border-[#E5E7EB] pt-4 sm:flex-row dark:border-slate-800">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="button" variant="primary" onClick={handleConfirm}>
          Use This Avatar
        </Button>
      </div>
    </Modal>
  )
}
