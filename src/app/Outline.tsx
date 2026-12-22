import { useShapes } from './shapes'
// The mapped outline of a polity. Every date of one polity shares a scale.
export function Outline({
  id,
  year,
  className,
}: {
  id: string
  year?: number
  className?: string
}) {
  const s = useShapes()?.[id]
  if (!s)
    return <svg className={className} viewBox="0 0 1 1" aria-hidden="true" />
  const years = Object.keys(s.dates).map(Number),
    y = year ?? years.reduce((a, b) => (s.dates[b][1] > s.dates[a][1] ? b : a))
  return (
    <svg
      className={className}
      viewBox={`-20 -20 ${s.w + 40} ${s.h + 40}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <path d={s.dates[y]?.[0]} fillRule="evenodd" />
    </svg>
  )
}
