import { HEIGHT, WIDTH, equal } from '../planet/camera'
import dots from './dots.json'

const size = WIDTH / dots.w,
  clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
// A small dotted map with places marked. The coasts are modern.
// `near` frames the first place closely. Without it the whole world shows.
// `joined` draws a line from the first place to the second.
export function Dots({
  at,
  near,
  joined,
}: {
  at: [lon: number, lat: number][]
  near?: boolean
  joined?: boolean
}) {
  const spots = at.map(([lon, lat]) => {
      const [x, y] = equal(lon, lat)
      return [
        (x + WIDTH / 2) / size - 0.5,
        (HEIGHT / 2 - y) / size - 0.5,
      ] as const
    }),
    [x, y] = spots[0],
    box = near
      ? [clamp(x - 24, 8, 62), clamp(y - 18, -3, 15), 48, 36]
      : [15, -2, 93, 52]
  return (
    <svg className="dots" viewBox={box.join(' ')} aria-hidden="true">
      <path d={dots.path} strokeDasharray="0 1" />
      {joined && (
        <path
          className="way"
          pathLength="1"
          d={`M${spots[0]}Q${(spots[0][0] + spots[1][0]) / 2} ${Math.min(spots[0][1], spots[1][1]) - 14} ${spots[1]}`}
        />
      )}
      {spots.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={near ? 1.3 : 1.7} />
      ))}
    </svg>
  )
}
