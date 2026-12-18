import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { RefreshCw, AlertCircle } from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import { useAuth } from '../context/AuthContext'
import { usePlanIt } from '../context/PlanItContext'
import { useToast } from '../context/ToastContext'
import {
  fetchUserProfile,
  updateProfileInfo,
  updateSelectedAvatar,
  changePassword,
} from '../services/profileService'
import ProfileHeader from '../components/profile/ProfileHeader'
import PersonalPassport from '../components/profile/PersonalPassport'
import CharacterSelectionModal from '../components/profile/CharacterSelectionModal'
import PersonalInformation from '../components/profile/PersonalInformation'
import AccountSecurity from '../components/profile/AccountSecurity'

export default function ProfilePage() {
  const navigate = useNavigate()
  const { currentUser, updateAuthUser, invalidateSession } = useAuth()
  const { user, updateUser } = usePlanIt()
  const { showToast } = useToast()

  const [profileLoading, setProfileLoading] = useState(true)
  const [profileError, setProfileError] = useState('')
  const [characterModalOpen, setCharacterModalOpen] = useState(false)
  const [stampKey, setStampKey] = useState(0)

  const loadProfile = useCallback(async () => {
    setProfileLoading(true)
    setProfileError('')
    const res = await fetchUserProfile()
    if (res.ok && res.data?.user) {
      updateAuthUser(res.data.user)
      updateUser(res.data.user)
    } else {
      setProfileError(res.message || 'Unable to load your profile.')
    }
    setProfileLoading(false)
  }, [updateAuthUser, updateUser])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProfile()
    }, 0)
    return () => clearTimeout(timer)
  }, [loadProfile])

  const activeUser = user.id ? user : currentUser || user

  const handleSaveProfile = async ({ fullName }) => {
    const res = await updateProfileInfo({ fullName })
    if (res.ok && res.data?.user) {
      updateAuthUser(res.data.user)
      updateUser(res.data.user)
      showToast({ title: 'Profile updated successfully', type: 'success' })
    }
    return res
  }

  const handleConfirmCharacter = async (avatarId) => {
    const res = await updateSelectedAvatar({ avatarId })
    if (res.ok && res.data?.user) {
      updateAuthUser(res.data.user)
      updateUser(res.data.user)
      setCharacterModalOpen(false)
      setStampKey((k) => k + 1)
      showToast({
        title: 'Passport stamped! Alter ego updated.',
        type: 'success',
      })
    } else {
      showToast({
        title: res.message || 'Could not update character avatar.',
        type: 'error',
      })
    }
  }

  const handleChangePassword = async ({
    currentPassword,
    newPassword,
    confirmPassword,
  }) => {
    const res = await changePassword({
      currentPassword,
      newPassword,
      confirmPassword,
    })
    if (res.ok) {
      showToast({
        title: 'Password updated! Please sign in again.',
        type: 'success',
      })
      setTimeout(() => {
        invalidateSession()
        navigate('/signin', { replace: true })
      }, 900)
    }
    return res
  }

  return (
    <AppLayout>
      <div className="space-y-8">
        <ProfileHeader />

        {profileLoading ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="h-[440px] animate-pulse rounded-[32px] border-2 border-[#E5E7EB] bg-white lg:col-span-5" />
            <div className="space-y-6 lg:col-span-7">
              <div className="h-56 animate-pulse rounded-[30px] border-2 border-[#E5E7EB] bg-white" />
              <div className="h-36 animate-pulse rounded-[30px] border-2 border-[#E5E7EB] bg-white" />
            </div>
          </div>
        ) : profileError ? (
          <div className="flex flex-col items-center rounded-[28px] border-2 border-[#171717] bg-[#FFFEF5] p-8 text-center">
            <AlertCircle className="mb-2 h-8 w-8 text-rose-600" />
            <p className="text-sm font-black text-[#171717]">{profileError}</p>
            <button
              type="button"
              onClick={loadProfile}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#2563EB] px-5 py-2 text-xs font-extrabold text-white cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left Column: Personal Passport */}
            <div className="lg:col-span-5">
              <PersonalPassport
                user={activeUser}
                stampKey={stampKey}
                onOpenCharacterModal={() => setCharacterModalOpen(true)}
              />
            </div>

            {/* Right Column: Personal Information & Account Security */}
            <div className="space-y-6 lg:col-span-7">
              <PersonalInformation
                user={activeUser}
                onSaveProfile={handleSaveProfile}
              />
              <AccountSecurity onChangePassword={handleChangePassword} />
            </div>
          </div>
        )}

        <CharacterSelectionModal
          key={`${characterModalOpen}-${activeUser.avatarId}`}
          isOpen={characterModalOpen}
          currentAvatarId={activeUser.avatarId}
          onClose={() => setCharacterModalOpen(false)}
          onConfirm={handleConfirmCharacter}
        />
      </div>
    </AppLayout>
  )
}
