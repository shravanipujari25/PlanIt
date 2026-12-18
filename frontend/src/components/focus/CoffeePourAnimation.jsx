export default function CoffeePourAnimation({
  isPouring,
  spoutX = 66,
  spoutY = 120,
  targetX = 81,
  targetY = 154,
}) {
  if (!isPouring) return null

  const ctrlX = (spoutX + targetX) / 2 - 2
  const ctrlY = (spoutY + targetY) / 2

  return (
    <path
      d={`M${spoutX} ${spoutY} Q ${ctrlX} ${ctrlY} ${targetX} ${targetY}`}
      stroke="#2142C5"
      strokeWidth="2.2"
      strokeLinecap="round"
      fill="none"
    />
  )
}
