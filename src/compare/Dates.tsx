import { useEffect, useMemo, useRef, useState } from 'react'
import {
  clear,
  face,
  frame,
  label,
  phone,
  planet,
  pose,
  still,
  useDirector,
  wear,
} from '../app/director'
import { Icon } from '../app/Icon'
import { note, stops, useRoute } from '../app/route'
import { clamp, wrap } from '../planet/camera'
import { geometry, type Geometry, type Place } from '../planet/geometry'
import { bridge } from '../world/World'
import { say, survey } from '../time/words'
import { useDates } from './Versus'

// Pairs of dates worth a look, with where to look.
const looks: [string, number, number, number, number, number][] = [
  ['Europe, 1914 and 1925', 1914, 1925, 18, 48, 3.6],
  ['Eurasia, 1200 and 1280', 1200, 1280, 80, 42, 1.35],
  ['Africa, 1886 and 1960', 1886, 1960, 18, 4, 1.7],
  ['South Asia, 1700 and 1800', 1700, 1800, 79, 22, 3.4],
]
const seat = () => ({
  x: 0,
  y: phone() ? -0.03 : 0.035,
  fit: phone()
    ? 0.98
    : Math.min(0.94, (innerHeight - 190) / (0.82 * innerHeight)),
})
// Names found on one survey and not on the other, largest first.
function missing(a: Geometry, ya: number, b: Geometry, yb: number) {
  const have = new Set(b.places.map((p) => label(p, yb))),
    seen = new Set<string>()
  return a.places
    .toSorted((p, q) => q.area - p.area)
    .filter((p) => {
      const n = label(p, ya)
      if (have.has(n) || seen.has(n)) return false
      seen.add(n)
      return true
    })
}
export function Dates() {
  const [a, b] = useDates(),
    { query } = useRoute(),
    { loading, failed, ready, geometry: g } = useDirector(),
    [listing, list] = useState(false),
    [maps, setMaps] = useState<{
      a: number
      b: number
      A: Geometry
      B: Geometry
    }>(),
    line = useRef<HTMLDivElement>(null),
    cut = useRef(0.5)
  const change = (o: Record<string, string>) => {
    const n = new URLSearchParams(query)
    n.set('tab', 'maps')
    for (const [k, v] of Object.entries(o)) n.set(k, v)
    note('#/compare?' + n)
  }
  const divide = (t: number) => {
    cut.current = Math.max(0.02, Math.min(0.98, t))
    document.documentElement.style.setProperty(
      '--split',
      cut.current * 100 + '%',
    )
    planet?.divide(cut.current * innerWidth)
    line.current?.setAttribute(
      'aria-valuenow',
      String(Math.round(cut.current * 100)),
    )
  }
  useEffect(() => {
    document.title = 'Two dates · Earth Through Time'
    clear()
    const c = query.get('c')?.split(',').map(Number),
      s = Number(query.get('s'))
    const start =
      c?.length === 3 && c.every(Number.isFinite)
        ? {
            lon: wrap(c[0]),
            lat: clamp(c[1], -80, 80),
            zoom: clamp(c[2], 1, 12),
          }
        : { lon: looks[0][3], lat: looks[0][4], zoom: looks[0][5] }
    void pose({ ...start, tilt: 0, flat: 0, ...seat() }, 1600)
    cut.current = s > 0 && s < 100 ? s / 100 : 0.5
    bridge.pick = (p) => {
      if (p) void planet?.fly({ ...frame(p, seat(), 6), tilt: 0 })
    }
    const size = () => {
      divide(cut.current)
      planet?.seat(seat())
    }
    addEventListener('resize', size)
    return () => {
      bridge.pick = undefined
      removeEventListener('resize', size)
      clear()
      document.documentElement.style.removeProperty('--split')
    }
    // The address is read once. After that the reader's hand leads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // Open the comparison like a curtain, once.
  const opened = useRef(false)
  useEffect(() => {
    if (!ready) return
    let raf = 0,
      on = true
    void face(a, b).then((ok) => {
      if (!ok || !on) return
      if (opened.current || still.matches) {
        divide(cut.current)
        opened.current = true
        return
      }
      const end = cut.current,
        from = performance.now(),
        step = (now: number) => {
          // A hand on the divider takes over.
          if (opened.current) return
          const t = Math.min(1, (now - from) / 1700),
            e = 1 - (1 - t) ** 4
          divide(0.98 + (end - 0.98) * e)
          if (t < 1) raf = requestAnimationFrame(step)
          else opened.current = true
        }
      raf = requestAnimationFrame(step)
    })
    return () => {
      on = false
      cancelAnimationFrame(raf)
    }
  }, [a, b, ready])
  useEffect(() => {
    let on = true
    void Promise.all([geometry(a), geometry(b)])
      .then(([A, B]) => on && setMaps({ a, b, A, B }))
      .catch(() => {})
    return () => {
      on = false
    }
  }, [a, b, g])
  const differ = useMemo(
      () =>
        maps && [
          missing(maps.A, maps.a, maps.B, maps.b),
          missing(maps.B, maps.b, maps.A, maps.a),
        ],
      [maps],
    ),
    [sa, sb] = [survey(a), survey(b)],
    save = () => {
      const v = planet?.view
      if (v)
        change({
          s: String(Math.round(cut.current * 100)),
          c: [v.lon, v.lat, v.zoom].map((n) => +n.toFixed(2)).join(','),
        })
    }
  const pick = (k: 'x' | 'y', y: number) => change({ [k]: String(y) })
  const show = (p: Place) => {
    void planet?.fly({ ...frame(p, seat(), 5), tilt: 0 })
  }
  return (
    <div className="duel">
      <h1 className="hidden">
        The world in {say(a)} and {say(b)}
      </h1>
      <nav className="looks" aria-label="Suggested comparisons">
        {looks.map(([text, x, y, lon, lat, zoom]) => (
          <button
            key={text}
            aria-pressed={a === x && b === y}
            onClick={() => {
              change({
                x: String(x),
                y: String(y),
                c: [lon, lat, zoom].join(','),
              })
              void pose({ lon, lat, zoom, tilt: 0, flat: 0, ...seat() }, 1600)
            }}
          >
            {text}
          </button>
        ))}
      </nav>
      <div
        ref={line}
        className="cut"
        role="slider"
        tabIndex={0}
        aria-label={`Divider between ${say(a)} and ${say(b)}`}
        aria-valuemin={2}
        aria-valuemax={98}
        aria-valuenow={50}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          opened.current = true
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            divide(e.clientX / innerWidth)
        }}
        onPointerUp={save}
        onKeyDown={(e) => {
          const d = { ArrowLeft: -0.03, ArrowRight: 0.03, Home: -1, End: 1 }[
            e.key
          ]
          if (!d) return
          e.preventDefault()
          opened.current = true
          divide(cut.current + d)
        }}
        onKeyUp={save}
      >
        <span>
          <Icon name="left" />
          <Icon name="right" />
        </span>
      </div>
      {(
        [
          ['x', a, sa, 'Left'],
          ['y', b, sb, 'Right'],
        ] as const
      ).map(([k, y, s, word]) => {
        const i = stops.indexOf(y)
        return (
          <div
            key={k}
            className={'when ' + (k === 'x' ? 'before' : 'after')}
            style={wear(y)}
          >
            <div>
              <button
                className="square"
                disabled={!i}
                onClick={() => pick(k, stops[i - 1])}
                aria-label={word + ' map: previous date'}
              >
                <Icon name="left" />
              </button>
              <select
                value={y}
                onChange={(e) => pick(k, Number(e.target.value))}
                aria-label={word + ' map date'}
              >
                {stops.map((t) => (
                  <option key={t} value={t}>
                    {say(t)}
                  </option>
                ))}
              </select>
              <button
                className="square"
                disabled={i === stops.length - 1}
                onClick={() => pick(k, stops[i + 1])}
                aria-label={word + ' map: next date'}
              >
                <Icon name="right" />
              </button>
            </div>
            <a href={s.url}>{s.source}</a>
          </div>
        )
      })}
      <button
        className="solid changes"
        aria-expanded={listing}
        onClick={() => list(!listing)}
      >
        {listing ? 'Close list' : 'What changed'}
      </button>
      {listing && (
        <section className="plate differ" aria-label="What changed">
          <button
            className="square"
            onClick={() => list(false)}
            aria-label="Close list"
          >
            <Icon name="close" />
          </button>
          <p>
            {sa.source === sb.source
              ? 'A name on only one side can be a new state, a lost one, or the same one renamed.'
              : `These maps come from different surveys, ${sa.source} and ${sb.source}. A missing name may only mean that one of them does not cover it.`}{' '}
            Both leave gaps.
          </p>
          {differ ? (
            <div>
              {differ.map((l, i) => (
                <div key={i}>
                  <h2>Only in {say(i ? b : a)}</h2>
                  <ul>
                    {l.slice(0, 60).map((p) => (
                      <li key={p.gwcode}>
                        <button onClick={() => show(p)}>
                          {label(p, i ? b : a)}
                        </button>
                      </li>
                    ))}
                    {!l.length && <li>No names</li>}
                    {l.length > 60 && <li>and {l.length - 60} smaller ones</li>}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p>Loading names</p>
          )}
        </section>
      )}
      <p className="hidden" role="status">
        {loading
          ? 'Loading maps'
          : `Showing ${say(a)} on the left and ${say(b)} on the right`}
      </p>
      {failed !== undefined && (
        <div className="alert plate" role="alert">
          One of the maps did not load.
          <button
            className="text"
            onClick={() =>
              void face(a, b).then((ok) => ok && divide(cut.current))
            }
          >
            Try again
          </button>
        </div>
      )}
    </div>
  )
}
