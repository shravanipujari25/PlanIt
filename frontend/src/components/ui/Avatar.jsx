import { getAvatarById } from '../../constants/avatars'

export default function Avatar({
  avatarId,
  customAvatarUrl,
  alt,
  className = 'h-9 w-9',
  imgClassName = 'h-full w-full',
  rounded = 'rounded-full',
}) {
  const activeAvatar = getAvatarById(avatarId)
  const src = customAvatarUrl || activeAvatar.image
  const label = alt || `${activeAvatar.name} (${activeAvatar.character})`

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden ${rounded} ${
        customAvatarUrl ? 'bg-[#F5F5F0]' : activeAvatar.pastelBg
      } ${className}`}
    >
      <img
        src={src}
        alt={label}
        className={`${
          customAvatarUrl ? 'object-cover' : 'object-contain p-0.5'
        } ${imgClassName}`}
      />
    </div>
  )
}
