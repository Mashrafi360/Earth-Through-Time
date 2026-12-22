import { useEffect, useState } from 'react'
import { entity, profiles, span } from '../library/records'
import { say } from '../time/words'

type Size = [
  id: string,
  year: number,
  w: number,
  h: number,
  km: number,
  d: string,
]
const UNIT = 4
const compact = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumSignificantDigits: 2,
})
// Every polity at its largest mapped extent, all drawn at the same scale.
export function Sizes() {
  const [rows, set] = useState<Size[]>()
  useEffect(() => {
    const stop = new AbortController()
    fetch('/library/sizes.json', { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : []))
      .then(set)
      .catch(() => {})
    return () => stop.abort()
  }, [])
  const have = new Set(rows?.map((r) => r[0])),
    rest = profiles.filter((p) => !have.has(p.id))
  return (
    <section className="sizes plate">
      <h2>One scale for all</h2>
      <p>
        Each society at the largest extent this atlas has mapped, drawn on
        equal-area paper so the sizes compare. Older borders are modern
        estimates.
      </p>
      {rows && rows.length > 0 && (
        <>
          <ul>
            {rows.map(([id, y, w, h, km, d]) => (
              <li key={id}>
                <a href={'#/profile/' + id}>
                  <svg
                    viewBox={`0 0 ${w} ${h}`}
                    style={{
                      width: `calc(${w * UNIT} * var(--km))`,
                      aspectRatio: `${w} / ${h}`,
                    }}
                    aria-hidden="true"
                  >
                    <path d={d} fillRule="evenodd" />
                  </svg>
                  <b>{entity(id)?.name}</b>
                  <small>
                    {say(y)}, {compact.format(km)} km²
                  </small>
                </a>
              </li>
            ))}
          </ul>
          <h3>Stories without an outline</h3>
          <p>
            The map sources used here have no extent for these places and
            peoples.
          </p>
        </>
      )}
      <ul className="names">
        {rest.map((p) => (
          <li key={p.id}>
            <a href={'#/profile/' + p.id}>
              <b>{p.name}</b>
              <small>{span(p)}</small>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
