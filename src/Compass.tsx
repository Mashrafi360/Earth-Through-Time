export function Compass() {
  return (
    <svg
      className="rose"
      aria-hidden
      viewBox="-60 -60 120 120"
      fill="none"
      stroke="currentColor"
      strokeWidth=".8"
    >
      {[28, 31, 34].map((r) => (
        <circle key={r} r={r} />
      ))}
      <circle r="30" strokeDasharray="0.7 2.44" strokeWidth="4" />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 45}) scale(${i % 2 ? 0.68 : 1})`}>
          <path d="M-6 -6L0 -45L6 -6L0 0Z" fill="#f7efd7" />
          <path d="M0 0V-45L6 -6Z" fill="currentColor" />
        </g>
      ))}
      <circle r="4" fill="currentColor" stroke="#f7efd7" />
      <g
        stroke="none"
        fill="currentColor"
        fontFamily="serif"
        fontSize="13"
        textAnchor="middle"
      >
        <text y="-47">N</text>
        <text y="56">S</text>
        <text x="-52" y="4">
          W
        </text>
        <text x="52" y="4">
          E
        </text>
      </g>
    </svg>
  )
}
