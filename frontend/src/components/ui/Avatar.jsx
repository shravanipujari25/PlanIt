import { getAvatarById } from '../../constants/avatars'

export default function Avatar({
  avatarId,
  alt,
  className = 'h-9 w-9',
  imgClassName = 'h-full w-full',
  rounded = 'rounded-full',
}) {
  const activeAvatar = getAvatarById(avatarId)
  const label = alt || `${activeAvatar.name} (${activeAvatar.character})`

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden ${rounded} ${activeAvatar.pastelBg} ${className}`}
    >
      <img
        src={activeAvatar.image}
        alt={label}
        className={`object-contain p-0.5 ${imgClassName}`}
      />
    </div>
  )
}
