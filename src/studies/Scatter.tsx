import { useState } from 'react'
import { geo, number, path, type Row } from './model'
export function Scatter({
  data,
  y,
}: {
  data: Record<string, Record<string, Row>>
  y: number
}) {
  const x = 'EG.ELC.ACCS.ZS',
    v = 'IT.NET.USER.ZS'
  const rows = Object.keys(data[x]).filter(
    (k) =>
      k !== 'WLD' &&
      data[x][k][y] !== undefined &&
      data[v][k]?.[y] !== undefined,
  )
  const [key, choose] = useState('')
  if (rows.length < 2) return null
  const describe = (k: string) =>
    geo[k][0] +
    ' · ' +
    number(data[x][k][y]) +
    '% electricity access · ' +
    number(data[v][k][y]) +
    '% Internet use'
  return (
    <section>
      <h2>Power and connection · {y}</h2>
      <p>
        Electricity can power a device without putting a network within reach.
        Compare two shares of the population across reporting regions. These
        averages cannot tell us whether the same people had both.
      </p>
      <svg
        viewBox="0 0 380 206"
        role="img"
        aria-label="Electricity access horizontally and internet use vertically, both zero to 100 percent. See regional values below."
      >
        {[0, 50, 100].map((n) => (
          <g key={n}>
            <path
              stroke="#c9bda5"
              d={'M45 ' + (160 - n * 1.4) + 'H345 M' + (45 + n * 3) + ' 20V160'}
            />
            <text x="3" y={165 - n * 1.4}>
              {n}%
            </text>
            <text textAnchor="middle" x={45 + n * 3} y="180">
              {n}%
            </text>
          </g>
        ))}
        {rows.map((k) => (
          <circle
            key={k}
            cx={45 + 3 * Number(data[x][k][y])}
            cy={160 - 1.4 * Number(data[v][k][y])}
            r={key === k ? 8 : 6}
            fill={key === k ? '#904329' : '#295646'}
            stroke="#fff"
            onPointerEnter={() => choose(k)}
            onClick={() => choose(k)}
          >
            <title>{describe(k)}</title>
          </circle>
        ))}
      </svg>
      <label>
        Horizontal · <a href={path(x, 'WLD', y)}>Electricity access</a>
        <br />
        Vertical · <a href={path(v, 'WLD', y)}>Internet use</a>
        <select
          aria-label="Inspect region"
          value={key}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">Choose a region</option>
          {rows.map((k) => (
            <option key={k} value={k}>
              {geo[k][0]}
            </option>
          ))}
        </select>
      </label>
      <p aria-live="polite">{key && describe(key)}</p>
      <details>
        <summary>Regional values · World Bank WDI</summary>
        <table>
          <thead>
            <tr>
              <th>Region</th>
              <th>Power %</th>
              <th>Internet %</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((k) => (
              <tr key={k}>
                <th>{geo[k][0]}</th>
                <td>{number(data[x][k][y])}</td>
                <td>{number(data[v][k][y])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}
