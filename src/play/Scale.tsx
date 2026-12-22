import { useEffect, useState } from 'react'
import { Crumb } from '../app/Crumb'
import { clear, go, veil } from '../app/director'
import { Foot } from '../app/Foot'
import { entity, profiles, span } from '../library/records'
import { say } from '../time/words'
import { useSizes } from '../library/useSizes'

const UNIT = 4,
  FIRST = 12
const compact = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumSignificantDigits: 2,
})
// Every polity at its largest mapped extent, all drawn at the same scale.
export default function Scale() {
  const { rows, failed, retry } = useSizes(),
    [all, setAll] = useState(false)
  const have = new Set(rows?.map((r) => r[0])),
    rest = profiles.filter((p) => !have.has(p.id))
  useEffect(() => {
    document.title = 'One scale for all · Earth Through Time'
    clear()
    veil(1)
    void go(1960)
    return () => veil(0)
  }, [])
  return (
    <main id="main" tabIndex={-1} className="sizes">
      <Crumb to="Play" />
      <h1>One scale for all</h1>
      <p>
        The largest civilizations at the greatest extent this atlas has mapped,
        all drawn at one scale. Older borders are modern estimates.
      </p>
      {failed ? (
        <p role="alert">
          The outlines did not load.{' '}
          <button className="text" onClick={retry}>
            Try again
          </button>
        </p>
      ) : !rows ? (
        <p role="status">Loading outlines</p>
      ) : (
        <>
          <ul>
            {(all ? rows : rows.slice(0, FIRST)).map(([id, y, w, h, km, d]) => (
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
          <button
            className="solid"
            aria-expanded={all}
            onClick={() => setAll(!all)}
          >
            {all ? 'Show only the largest' : `Show all ${rows.length}`}
          </button>
          <h2>Without an outline</h2>
          <p>
            The map sources used here have no extent for these places and
            peoples.
          </p>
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
        </>
      )}
      <Foot />
    </main>
  )
}
