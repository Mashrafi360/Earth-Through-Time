import { useShapes } from './shapes'
// The edges of one path, so a scattered empire still fills its frame.
const boxes = new Map<string, string>()
function tight(d: string) {
  let box = boxes.get(d)
  if (!box) {
    const n = d.match(/-?\d+/g)!.map(Number),
      x = n.filter((_, i) => !(i % 2)),
      y = n.filter((_, i) => i % 2),
      left = Math.min(...x),
      top = Math.min(...y),
      w = Math.max(...x) - left,
      h = Math.max(...y) - top,
      pad = Math.max(w, h) * 0.02
    box = `${left - pad} ${top - pad} ${w + pad * 2} ${h + pad * 2}`
    boxes.set(d, box)
  }
  return box
}
// The largest piece of land on its own, for an empire strewn over the oceans.
function largest(d: string) {
  let best = d,
    size = 0
  for (const piece of d.match(/M[^M]+/g) ?? []) {
    const [, , w, h] = tight(piece).split(' ').map(Number)
    if (w * h > size) {
      size = w * h
      best = piece
    }
  }
  return best
}
// The mapped outline of a polity. With a year, every date of one polity shares
// a scale. Without one, the largest date fills the frame.
export function Outline({
  id,
  year,
  main,
  className,
}: {
  id: string
  year?: number
  // Frame the largest piece of land. The rest may lie outside.
  main?: boolean
  className?: string
}) {
  const s = useShapes()?.[id]
  if (!s)
    return <svg className={className} viewBox="0 0 1 1" aria-hidden="true" />
  const years = Object.keys(s.dates).map(Number),
    y = year ?? years.reduce((a, b) => (s.dates[b][1] > s.dates[a][1] ? b : a)),
    path = s.dates[y]?.[0]
  return (
    <svg
      className={className}
      viewBox={
        year === undefined && path
          ? tight(main ? largest(path) : path)
          : `-20 -20 ${s.w + 40} ${s.h + 40}`
      }
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <path d={path} fillRule="evenodd" />
    </svg>
  )
}
