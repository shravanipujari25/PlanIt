import { useState } from 'react'
import AppLayout from '../layouts/AppLayout'
import { usePlanIt } from '../context/PlanItContext'
import { useToast } from '../context/ToastContext'
import {
  updateProfileInfo,
  updateSelectedAvatar,
  uploadCustomAvatar,
  removeCustomAvatar,
  changePassword,
} from '../services/profileService'
import ProfileHeader from '../components/profile/ProfileHeader'
import PersonalPassport from '../components/profile/PersonalPassport'
import CharacterSelectionModal from '../components/profile/CharacterSelectionModal'
import ProfilePhotoUpload from '../components/profile/ProfilePhotoUpload'
import PersonalInformation from '../components/profile/PersonalInformation'
import AccountSecurity from '../components/profile/AccountSecurity'

export default function ProfilePage() {
  const { user, updateUser } = usePlanIt()
  const { showToast } = useToast()

  const [characterModalOpen, setCharacterModalOpen] = useState(false)
  const [photoModalOpen, setPhotoModalOpen] = useState(false)
  const [stampKey, setStampKey] = useState(0)

  const handleSaveProfile = async ({ fullName, email }) => {
    const res = await updateProfileInfo({ fullName, email })
    if (res?.ok) {
      updateUser({ fullName, email })
    }
    return res
  }

  const handleConfirmCharacter = async (avatarId) => {
    if (user.customAvatarUrl) {
      await removeCustomAvatar()
    }
    await updateSelectedAvatar({ avatarId })
    updateUser({ avatarId, customAvatarUrl: null })
    setCharacterModalOpen(false)
    setStampKey((k) => k + 1)
    showToast({ title: 'Passport stamped! Alter ego updated.', type: 'success' })
  }

  const handleSavePhoto = async ({ file, previewUrl }) => {
    if (file) {
      await uploadCustomAvatar(file)
    }
    updateUser({ customAvatarUrl: previewUrl || null })
    setStampKey((k) => k + 1)
    showToast({ title: 'Polaroid photo added to your passport!', type: 'success' })
  }

  const handleReturnToCharacter = async () => {
    await removeCustomAvatar()
    updateUser({ customAvatarUrl: null })
    setStampKey((k) => k + 1)
  }

  const handleChangePassword = async ({ currentPassword, newPassword }) => {
    return changePassword({ currentPassword, newPassword })
  }

  return (
    <AppLayout>
      <div className="space-y-8">
        <ProfileHeader />

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Column: Personal Passport */}
          <div className="lg:col-span-5">
            <PersonalPassport
              user={user}
              stampKey={stampKey}
              onOpenCharacterModal={() => setCharacterModalOpen(true)}
              onOpenPhotoUpload={() => setPhotoModalOpen(true)}
            />
          </div>

          {/* Right Column: Personal Information & Account Security */}
          <div className="space-y-6 lg:col-span-7">
            <PersonalInformation
              user={user}
              onSaveProfile={handleSaveProfile}
            />
            <AccountSecurity onChangePassword={handleChangePassword} />
          </div>
        </div>

        <CharacterSelectionModal
          key={`${characterModalOpen}-${user.avatarId}`}
          isOpen={characterModalOpen}
          currentAvatarId={user.avatarId}
          onClose={() => setCharacterModalOpen(false)}
          onConfirm={handleConfirmCharacter}
        />

        <ProfilePhotoUpload
          key={`${photoModalOpen}-${user.customAvatarUrl || 'none'}`}
          isOpen={photoModalOpen}
          currentPhotoUrl={user.customAvatarUrl}
          onClose={() => setPhotoModalOpen(false)}
          onSavePhoto={handleSavePhoto}
          onReturnToCharacter={handleReturnToCharacter}
        />
      </div>
    </AppLayout>
  )
}
