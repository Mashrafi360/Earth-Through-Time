import { useState } from 'react'
import { number, geo, valid, type Metric, type Pack, type Row } from './model'
import { format } from '../dates'
export function Chart({
  row,
  year,
  m,
}: {
  row: Row
  year?: number
  m: Metric
}) {
  const [hover, set] = useState<number>(),
    [area, fill] = useState(false)
  const points = Object.entries(row).map(([x, y]) => [Number(x), Number(y)])
  if (!points.length) return <p>No observations in this period.</p>
  const a = points[0][0],
    b = points.at(-1)![0],
    values = points.map((p) => p[1]),
    min = Math.min(0, ...values),
    max = Math.max(0, ...values)
  const X = (x: number) => 12 + (576 * (x - a)) / (b - a || 1),
    Y = (v: number) => 176 - (158 * (v - min)) / (max - min || 1)
  const cursor = hover ?? year ?? b
  const groups: number[][][] = []
  for (const point of points) {
    if (groups.at(-1)?.at(-1)?.[0] !== point[0] - 1) groups.push([])
    groups.at(-1)!.push(point)
  }
  return (
    <div className="plot">
      <div className="pair">
        <strong aria-live="polite">
          {format(cursor)} ·{' '}
          {row[cursor] === undefined
            ? 'No observation'
            : number(row[cursor]) + ' ' + m.unit}
        </strong>
        <button aria-pressed={area} onClick={() => fill(!area)}>
          Area fill
        </button>
      </div>
      <svg
        viewBox="0 0 600 192"
        role="img"
        aria-label={
          m.name + ', ' + a + ' to ' + b + '. Values in the following table.'
        }
        onPointerLeave={() => set(undefined)}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          set(
            Math.round(
              a +
                Math.min(
                  1,
                  Math.max(
                    0,
                    (((e.clientX - r.left) * 600) / r.width - 12) / 576,
                  ),
                ) *
                  (b - a),
            ),
          )
        }}
      >
        {[min, (min + max) / 2, max].map((v, i) => (
          <g key={i}>
            <path d={'M12 ' + Y(v) + 'H588'} stroke="#bbaf96" />
            <text x="12" y={Y(v) - 4} fill="#443d30" fontSize="16">
              {number(v)}
            </text>
          </g>
        ))}
        {groups.map((g) => {
          const d = g.map(([x, y]) => X(x) + ',' + Y(y)).join(' ')
          return g.length === 1 ? (
            <circle
              key={d}
              cx={X(g[0][0])}
              cy={Y(g[0][1])}
              r="3"
              fill="#28564a"
            />
          ) : (
            <g key={d}>
              {area && (
                <polygon
                  points={
                    X(g[0][0]) +
                    ',' +
                    Y(0) +
                    ' ' +
                    d +
                    ' ' +
                    X(g.at(-1)![0]) +
                    ',' +
                    Y(0)
                  }
                  fill="#78866b44"
                />
              )}
              <polyline
                points={d}
                stroke="#28564a"
                fill="none"
                strokeWidth="3.6"
              />
            </g>
          )
        })}
        {[...new Set([year, cursor])].map((v) =>
          v && v >= a && v <= b ? (
            <g key={v}>
              <path
                d={'M' + X(v) + ' 8V183'}
                stroke="#904329"
                strokeDasharray="4 3"
              />
              {row[v] !== undefined && (
                <circle cx={X(v)} cy={Y(+row[v])} r="5" fill="#904329" />
              )}
            </g>
          ) : null,
        )}
      </svg>
      <div className="pair">
        <span>{a}</span>
        <span>{b}</span>
      </div>
      <input
        type="range"
        min={a}
        max={b}
        value={Math.max(a, Math.min(cursor, b))}
        aria-label="Inspect observation year"
        onChange={(e) => set(+e.target.value)}
        onBlur={() => set(undefined)}
      />
      <details>
        <summary>Data table · {points.length} observations</summary>
        <table tabIndex={0} aria-label="Recorded observations">
          <thead>
            <tr>
              <th>Year</th>
              <th>{m.unit}</th>
            </tr>
          </thead>
          <tbody>
            {points.map(([y]) => (
              <tr key={y}>
                <td>{y}</td>
                <td>{row[y]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
export function Ranking({
  data,
  m,
  y,
  choose,
}: {
  data: Pack
  m: Metric
  y: number
  choose: (k: string) => void
}) {
  if (
    ![
      'SP.POP.TOTL',
      'SP.URB.TOTL',
      'NY.GDP.MKTP.CD',
      'IT.NET.USER.ZS',
      'SP.DYN.LE00.IN',
      'EG.ELC.ACCS.ZS',
    ].includes(m.id)
  )
    return null
  const rows = m.scope
    .filter(
      (k) =>
        geo[k][1] !== 'Aggregate' &&
        valid(k, y, m.id) &&
        data.rows[k][y] !== undefined,
    )
    .sort((a, b) => +data.rows[b][y] - +data.rows[a][y])
  if (!rows.length) return null
  return (
    <section>
      <h2>Highest reported values</h2>
      <p>
        {y} · {m.unit} · Top {Math.min(6, rows.length)} of {rows.length}{' '}
        reporting economies. Coverage varies.
      </p>
      {rows.slice(0, 6).map((k) => (
        <button className="bar" key={k} onClick={() => choose(k)}>
          {geo[k][0]} <b>{number(data.rows[k][y])}</b>
          <i
            style={{
              width: (100 * +data.rows[k][y]) / +data.rows[rows[0]][y] + '%',
            }}
          />
        </button>
      ))}
    </section>
  )
}
