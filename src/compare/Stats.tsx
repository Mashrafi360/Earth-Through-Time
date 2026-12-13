import { useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import {
  geo,
  metrics,
  number,
  path,
  load,
  subject,
  valid,
} from '../studies/model'
import { url } from '../library/records'
import { Year } from './Maps'
import { usePack } from './load'
import { difference, href, type Options, type Change } from './model'
export function SearchChoice({
  choices,
  value,
  choose,
  name,
}: {
  choices: string[][]
  value: string
  choose: (v: string) => void
  name: string
}) {
  const [q, type] = useState('')
  const filtered = choices.filter(([k, t, other]) =>
    (k + ' ' + t + ' ' + other).toLowerCase().includes(q.toLowerCase()),
  )
  return (
    <div className="cpSearch">
      <input
        type="search"
        value={q}
        aria-label={'Search ' + name}
        placeholder="Search…"
        onChange={(e) => type(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && filtered.length) {
            choose(filtered[0][0])
            type('')
          }
        }}
      />
      <select
        aria-label={name}
        value={value}
        onChange={(e) => {
          choose(e.target.value)
          type('')
        }}
      >
        {!filtered.some(([i]) => i === value) && (
          <option value={value} disabled>
            {filtered.length ? 'Choose a result' : 'No matches'}
          </option>
        )}
        {filtered.map(([id, t]) => (
          <option key={id} value={id}>
            {t}
          </option>
        ))}
      </select>
    </div>
  )
}
const places = Object.entries(geo)
  .filter(([, v]) => v[1] !== 'Aggregate')
  .map(([k, [v]]) => [k, v])
  .sort((a, b) => a[1].localeCompare(b[1]))
export function Stats({
  o,
  set,
  x,
  y,
}: {
  o: Options
  set: Change
  x: number
  y: number
}) {
  const m = metrics.find((a) => a.id === o.m) ?? metrics[0]
  const ids = [o.a, o.b].map((i, j) =>
    places.some(([k]) => k === i) ? i : j ? 'BGD' : 'IND',
  )
  const { data, error, retry } = usePack('series' + m.id, () =>
    load(m, new AbortController().signal),
  )
  const [a, b] = ids,
    years = [x, y],
    values = ids.map((id, i) => {
      const raw = data?.rows[id]?.[years[i]]
      return raw !== undefined && valid(id, years[i], m.id)
        ? Number(raw)
        : undefined
    })
  const compatible =
    (a === b || x === y) &&
    !(a !== b && m.id === 'AG.PRD.CROP.XD') &&
    !['SI.POV.NAHC', 'SI.POV.GINI'].includes(m.id) &&
    !(x !== y && m.id.endsWith('.CD'))
  const diff = compatible ? difference(...values) : undefined
  const points = ids.map((id) =>
    Object.entries(data?.rows[id] ?? {})
      .filter(([t]) => valid(id, +t, m.id))
      .map(([t, v]) => [+t, +v]),
  )
  const max = Math.max(0, ...points.flat().map((p) => p[1])),
    min = Math.min(0, ...points.flat().map((p) => p[1]))
  const X = (t: number) => 12 + (566 * (t - m.start)) / (m.end - m.start || 1),
    Y = (v: number) => 165 - (148 * (v - min)) / (max - min || 1)
  const bars = Math.max(...values.map((v) => Math.abs(v ?? 0))) || 1
  const pc = m.unit.includes('%') || m.unit.toLowerCase().includes('percent')
  return (
    <>
      <div className="cpControls">
        <select
          aria-label="Compare indicator"
          value={m.id}
          onChange={(e) => set({ m: e.target.value })}
        >
          {metrics.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
        <button
          title="Swap sides"
          onClick={() => set({ a: b, b: a, x: String(y), y: String(x) })}
        >
          <ArrowLeftRight /> Swap
        </button>
      </div>
      {error ? (
        <button onClick={retry}>Series unavailable · Retry</button>
      ) : !data ? (
        <p role="status">Loading observations…</p>
      ) : (
        <>
          <div className="cpTwo">
            {ids.map((id, i) => (
              <section key={i} className="cpReading">
                <SearchChoice
                  name={i ? 'Second area' : 'First area'}
                  choices={places}
                  value={id}
                  choose={(v) => set({ [i ? 'b' : 'a']: v })}
                />
                <Year
                  value={years[i]}
                  side={i ? 'Right' : 'Left'}
                  stats
                  set={(n) => set({ [i ? 'y' : 'x']: String(n) })}
                />
                <strong>
                  {values[i] === undefined
                    ? 'No observation'
                    : number(values[i])}
                </strong>{' '}
                {m.unit}
                {values[i] !== undefined && values[i]! >= 0 && (
                  <div className="cpBar">
                    <i style={{ width: (100 * values[i]!) / bars + '%' }} />
                    <b style={{ width: 34 * Math.sqrt(values[i]! / bars) }} />
                  </div>
                )}
                <a href={path(m.id, id, years[i])}>Inspect series →</a>{' '}
                {subject(id) && <a href={url(subject(id)!.id)}>Profile →</a>}
              </section>
            ))}
          </div>
          {['MPD.PC', 'HIST.POP'].includes(m.id) && <p>{data?.definition}</p>}
          <p className="cpDelta" role="status">
            {diff ? (
              <>
                Second minus first ·{' '}
                <b>
                  {number(diff.delta)} {pc ? 'percentage points' : m.unit}
                </b>
                {diff.percent !== undefined &&
                  !pc &&
                  ' · ' + number(diff.percent) + '% relative to first'}
              </>
            ) : compatible ? (
              'No difference calculated. An observation is missing.'
            ) : (
              'Separate observations only. Match years or areas and use comparable definitions and price bases.'
            )}
          </p>
          <h2>
            {m.name} · {m.unit}
          </h2>
          <p>
            {geo[a][0]} (solid) {a !== b && ' · ' + geo[b][0] + ' (dashed)'} ·{' '}
            {m.start}–{m.end} · gaps left open
          </p>
          <svg
            className="cpTrend"
            viewBox="0 0 590 186"
            role="img"
            aria-label="Annual trends. Exact values in table below"
          >
            <path stroke="#796e58" d={'M12 ' + Y(0) + 'h566'} />
            {points.map((line, j) =>
              a === b && j ? null : (
                <g key={j} stroke={j ? '#994424' : '#206059'}>
                  <path
                    d={line
                      .map(
                        ([t, v], i) =>
                          (line[i - 1]?.[0] === t - 1 ? 'L' : 'M') +
                          X(t) +
                          ' ' +
                          Y(v),
                      )
                      .join(' ')}
                    strokeWidth="2.5"
                    strokeDasharray={j ? '6 4' : undefined}
                    fill="none"
                  />
                  {line.map(([t, v]) => (
                    <circle
                      key={t}
                      cx={X(t)}
                      cy={Y(v)}
                      r={years.includes(t) ? 4 : 1.4}
                      fill="currentColor"
                    >
                      <title>
                        {geo[ids[j]][0]} · {t} · {number(v)}
                      </title>
                    </circle>
                  ))}
                </g>
              ),
            )}
            <text x="12" y="14">
              {number(max)}
            </text>
            <text x="12" y="182">
              {m.start}
            </text>
            <text x="578" y="182" textAnchor="end">
              {m.end}
            </text>
          </svg>
          <details>
            <summary>
              Annual values and methods ·{' '}
              {['OWID.CO2', 'MPD.PC', 'HIST.POP'].includes(m.id)
                ? 'OWID'
                : 'World Bank'}{' '}
              · CC BY 4.0
            </summary>
            <p>
              {data.definition} {data.provider}
            </p>
            <a href={m.source}>Source · {m.release}</a>
            <table>
              <thead>
                <tr>
                  <th>Year</th>
                  <th>{geo[a][0]}</th>
                  <th>{geo[b][0]}</th>
                </tr>
              </thead>
              <tbody>
                {Array.from(
                  { length: m.end - m.start + 1 },
                  (_, i) => m.start + i,
                ).map((t) => (
                  <tr key={t}>
                    <td>{t}</td>
                    {ids.map((id, i) => (
                      <td key={i}>
                        {valid(id, t, m.id) ? (data.rows[id]?.[t] ?? '—') : '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
          <p>
            Reporting areas and national definitions may change. Estimates can
            be revised. Bars and circle areas scale from zero to the larger
            selection.
          </p>
          <a
            href={href('maps', {
              x: String(x),
              y: String(y),
              layer: [
                'SP.POP.TOTL',
                'SP.URB.TOTL.IN.ZS',
                'SP.DYN.LE00.IN',
                'NY.GDP.PCAP.KD',
                'IT.NET.USER.ZS',
              ].includes(m.id)
                ? m.id
                : 'political',
            })}
          >
            Compare maps for these dates →
          </a>
        </>
      )}
    </>
  )
}
