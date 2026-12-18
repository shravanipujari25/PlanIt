export default function CircularBrewProgress({ progress = 0, children }) {
  const clamped = Math.min(1, Math.max(0, progress))
  const size = 320
  const center = size / 2
  const radius = 144
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference * (1 - clamped)

  // Advancing coffee-bean marker angle (starts at top: -90deg)
  const angleRad = (clamped * 360 - 90) * (Math.PI / 180)
  const beanX = center + radius * Math.cos(angleRad)
  const beanY = center + radius * Math.sin(angleRad)

  // 12 subtle minute markers around the circle
  const markers = Array.from({ length: 12 }, (_, i) => {
    const a = ((i * 30 - 90) * Math.PI) / 180
    return {
      x1: center + (radius - 6) * Math.cos(a),
      y1: center + (radius - 6) * Math.sin(a),
      x2: center + (radius - 1) * Math.cos(a),
      y2: center + (radius - 1) * Math.sin(a),
    }
  })

  return (
    <div className="relative mx-auto flex h-[300px] w-[300px] items-center justify-center sm:h-[330px] sm:w-[330px]">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {/* Subtle Minute Markers */}
        {markers.map((m, idx) => (
          <line
            key={idx}
            x1={m.x1}
            y1={m.y1}
            x2={m.x2}
            y2={m.y2}
            stroke="#C7D2FE"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        ))}

        {/* Thin Dotted Circular Background Track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#C7D2FE"
          strokeWidth="2.5"
          strokeDasharray="2 7"
        />

        {/* Solid Cobalt-Blue Clockwise Progress Stroke */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#2142C5"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform={`rotate(-90 ${center} ${center})`}
          style={{ transition: 'stroke-dashoffset 0.25s linear' }}
        />

        {/* Advancing Coffee-Bean Marker */}
        <g transform={`translate(${beanX}, ${beanY})`}>
          <ellipse
            cx="0"
            cy="0"
            rx="6"
            ry="4.5"
            fill="#2142C5"
            stroke="#FFFEFA"
            strokeWidth="1.5"
            transform={`rotate(${clamped * 360})`}
          />
          <path
            d="M-3 0C-1 -1 1 1 3 0"
            stroke="#FFFEFA"
            strokeWidth="1.2"
            strokeLinecap="round"
            transform={`rotate(${clamped * 360})`}
          />
        </g>
      </svg>

      {/* Barista Illustration Centered Inside Ring */}
      <div className="relative z-10 flex items-center justify-center">
        {children}
      </div>
    </div>
  )
}
