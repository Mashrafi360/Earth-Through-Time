import { useMemo, useState } from 'react'
import { place } from '../time/scale'
import { digits, era } from '../time/words'
import { nameOf, show, type Metric, type Row } from './model'

const W = 384,
  H = 214,
  top = 14,
  foot = 24
type Line = { id: string; row: Row; kind: 'a' | 'b' | 'whole' }
// Lines join neighbouring years only. A gap in the record stays a gap.
export function Chart({
  m,
  lines,
  year,
  go,
}: {
  m: Metric
  lines: Line[]
  year: number
  go: (y: number) => void
}) {
  const [over, set] = useState<number>()
  const view = useMemo(() => {
    const years = [
        ...new Set(lines.flatMap((l) => Object.keys(l.row).map(Number))),
      ].sort((a, b) => a - b),
      values = lines.flatMap((l) => Object.values(l.row).map(Number)),
      hi = Math.max(...values, 0) || 1,
      lo = Math.min(0, ...values),
      // Percent and index lines that never come near zero keep their detail.
      least =
        lo === 0 && Math.min(...values) > hi * 0.55
          ? Math.min(...values) - (hi - Math.min(...values)) * 0.15
          : lo,
      // A single figure still needs an axis to stand on.
      min = least === hi ? (hi > 0 ? 0 : hi - 1) : least,
      wide = years.at(-1)! - years[0] > 300,
      t = wide ? place : (y: number) => y,
      [a, b] = [t(years[0]), t(years.at(-1)!)]
    const x = (y: number) =>
        b === a ? W / 2 : 4 + ((t(y) - a) / (b - a)) * (W - 8),
      y = (v: number) => top + (1 - (v - min) / (hi - min)) * (H - top - foot)
    return { years, hi, min, x, y, wide }
  }, [lines])
  const { years, hi, min, x, y } = view
  if (!years.length) return null
  const paths = lines.map((l) => {
    const pts = Object.entries(l.row)
      .map(([k, v]) => [Number(k), Number(v)] as const)
      .sort((a, b) => a[0] - b[0])
    let d = ''
    const alone: (readonly [number, number])[] = []
    pts.forEach(([k, v], i) => {
      const joined = i > 0 && k - pts[i - 1][0] === 1
      d += (joined ? 'L' : 'M') + x(k).toFixed(1) + ',' + y(v).toFixed(1)
      if (!joined && pts[i + 1]?.[0] - k !== 1) alone.push([k, v])
    })
    return { ...l, d, alone }
  })
  const at = over ?? year,
    find = (e: React.PointerEvent | React.MouseEvent) => {
      const r = e.currentTarget.getBoundingClientRect(),
        px = ((e.clientX - r.left) / r.width) * W
      return years.reduce((a, b) =>
        Math.abs(x(b) - px) < Math.abs(x(a) - px) ? b : a,
      )
    }
  const read = lines.map((l) => ({ ...l, v: l.row[at] })),
    say = (n: number) => digits(n) + (years[0] < 1000 ? ' ' + era(n) : '')
  return (
    <figure className="chart">
      <figcaption>
        <b>{say(at)}</b>
        {read.map((l) => (
          <span key={l.id} className={l.kind}>
            <i />
            <b>{l.v === undefined ? 'No figure' : show(m, Number(l.v))}</b>{' '}
            {nameOf(l.id)}
          </span>
        ))}
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        aria-hidden="true"
        onPointerMove={(e) => set(find(e))}
        onPointerLeave={() => set(undefined)}
        onClick={(e) => go(find(e))}
      >
        {[min, (min + hi) / 2, hi].map((v, i) => (
          <g key={i} className="rule">
            <line x1={0} x2={W} y1={y(v)} y2={y(v)} />
            <text x={0} y={y(v) - 4}>
              {show(m, v)}
            </text>
          </g>
        ))}
        {min < 0 && <line className="zero" x1={0} x2={W} y1={y(0)} y2={y(0)} />}
        <line
          className="now"
          x1={x(at)}
          x2={x(at)}
          y1={top - 8}
          y2={H - foot}
        />
        {paths.toReversed().map((l) => (
          <g key={l.id} className={l.kind}>
            <path d={l.d} />
            {l.alone.map(([k, v]) => (
              <circle key={k} cx={x(k)} cy={y(v)} r={2.4} />
            ))}
            {l.row[at] !== undefined && (
              <circle
                className="dot"
                cx={x(at)}
                cy={y(Number(l.row[at]))}
                r={5}
              />
            )}
          </g>
        ))}
        <text className="tick" x={0} y={H - 6}>
          {say(years[0])}
        </text>
        <text className="tick" x={W} y={H - 6} textAnchor="end">
          {say(years.at(-1)!)}
        </text>
      </svg>
    </figure>
  )
}
