import { useMemo, type ReactNode } from 'react'
import { useCover, wear } from '../app/director'
import { Foot } from '../app/Foot'
import { note, useRoute } from '../app/route'
import { useSizes, type Size } from '../library/useSizes'
import { Lightbox, useWork } from '../gallery/Lightbox'
import { Wall } from '../gallery/Wall'
import {
  entity,
  inline,
  profiles,
  span,
  type Profile,
  type Summary,
} from '../library/records'
import { useRecord } from '../library/useRecord'
import { MODERN } from '../dates'
import { notes } from '../studies/notes'
import { rgb } from '../planet/color'
import { ageOf } from '../time/ages'
import { place } from '../time/scale'
import { during, say } from '../time/words'
import { pictures, useWorks } from '../world/art'
import '../gallery/gallery.css'

const regions = [...new Set(profiles.map((p) => p.region))].sort()
const close = (p: Summary) => p.end?.year ?? 2026
// The colours of the age in which most of its life fell.
const heart = (p: Summary) =>
  Math.round((p.start.year + Math.min(2024, close(p))) / 2)
const light = (hex: string) =>
  rgb(hex).reduce((sum, v, i) => sum + v * [0.3, 0.59, 0.11][i], 0)
// The bar of a life stands on the ground of the first one. Its own ink shows
// there, or its own ground if both are dark or both are light.
const bar = (p: Summary, on: Summary) => {
  const { ink, ground } = ageOf(heart(p)),
    under = light(ageOf(heart(on)).ground),
    [own, other] = [ink, ground].map((c) => Math.abs(light(c) - under))
  return own > 0.4 || own > other ? ink : ground
}
const km = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumSignificantDigits: 2,
})
function relation(a: Summary, b: Summary) {
  const shared =
      Math.min(close(a), close(b)) - Math.max(a.start.year, b.start.year),
    about = [a.start, b.start, a.end, b.end].some(
      (d) => d && d.precision !== 'year',
    )
      ? 'About '
      : ''
  // Loose dates give a loose answer.
  const years = Math.abs(shared),
    n = (
      about && years > 20 ? Math.round(years / 10) * 10 : years
    ).toLocaleString('en')
  return shared > 0
    ? `${about}${n} years in common`
    : shared === 0
      ? 'One ended as the other began'
      : `${about}${n} years apart`
}
function Half({
  p,
  other,
  side,
  size,
  scale,
  sizing,
}: {
  p: Summary
  other: Summary
  side: 'a' | 'b'
  size?: Size
  scale: number
  // What to say while the outlines are on their way, or if they never come.
  sizing?: ReactNode
}) {
  const { value: r, failed, retry } = useRecord<Profile>(p.id),
    { works, failed: noArt, retry: moreArt } = useWorks(),
    art = useMemo(() => pictures(works, p.id).slice(0, 5), [works, p.id]),
    { open, show, close: closeWork } = useWork(),
    q = notes.find((n) => n.entity === p.id)
  return (
    <section className="half" style={wear(heart(p))} aria-label={p.name}>
      <label className="choose">
        <span className="hidden">
          {side === 'a' ? 'First society' : 'Second society'}
        </span>
        <select
          value={p.id}
          onChange={(e) => {
            const id = e.target.value,
              [x, y] =
                side === 'a'
                  ? [id, other.id === id ? p.id : other.id]
                  : [other.id === id ? p.id : other.id, id]
            note(`#/compare?tab=societies&a=${x}&b=${y}`)
          }}
        >
          {regions.map((g) => (
            <optgroup key={g} label={g}>
              {profiles
                .filter((o) => o.region === g)
                .map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      <h2
        style={
          {
            '--n': Math.max(...p.name.split(/[ -]/).map((w) => w.length)),
          } as React.CSSProperties
        }
      >
        {p.name}
      </h2>
      <p className="kind">
        {p.type}, {p.region}, {span(p)}
      </p>
      <div className="extent">
        {size ? (
          <>
            <svg
              viewBox={`0 0 ${size[2]} ${size[3]}`}
              style={{
                width: (size[2] / scale) * 100 + '%',
                aspectRatio: `${size[2]} / ${size[3]}`,
              }}
              aria-hidden="true"
            >
              <path d={size[5]} fillRule="evenodd" />
            </svg>
            <p>
              {km.format(size[4])} km² {during(size[1] || MODERN)}, its largest
              mapped extent
            </p>
          </>
        ) : (
          (sizing ?? (
            <p>
              The map sources used here have no extent for {inline(p.name)}.
            </p>
          ))
        )}
      </div>
      <div className="lede">
        {r ? (
          <p>{r.overview}</p>
        ) : failed ? (
          <p role="alert">
            This record did not load.{' '}
            <button className="text" onClick={retry}>
              Try again
            </button>
          </p>
        ) : (
          <p>Loading</p>
        )}
      </div>
      {(
        [
          ['Rule', r?.government],
          ['Centres', r?.places],
          ['Reach', r?.extent],
          ['Beginnings', r?.origins],
          ['What came after', r?.legacy],
        ] as const
      ).map(([k, v]) => (
        <div className="fact" key={k}>
          <h3>{k}</h3>
          <p>{v}</p>
        </div>
      ))}
      <div className="fact">
        <h3>{q?.q}</h3>
        {q && (
          <p>
            {q.text} <a href={q.ref}>Source</a>
          </p>
        )}
      </div>
      <div className="fact">
        <h3>What survives</h3>
        {art.length ? (
          <Wall works={art} open={show} height={150} />
        ) : noArt ? (
          <p role="alert">
            The pictures did not load.{' '}
            <button className="text" onClick={moreArt}>
              Try again
            </button>
          </p>
        ) : (
          <p>{works ? 'No pictures in this atlas yet.' : 'Loading'}</p>
        )}
      </div>
      <a className="solid" href={'#/profile/' + p.id}>
        Read the whole story
      </a>
      {/* Each side shows its own pictures. */}
      {open && art.some((w) => w.id === open) && (
        <Lightbox list={art} id={open} show={show} close={closeWork} />
      )}
    </section>
  )
}
export function Lives() {
  const { query } = useRoute(),
    a = entity(query.get('a') ?? '') ?? entity('mali')!,
    want = entity(query.get('b') ?? '') ?? entity('khmer')!,
    b = want === a ? entity(a.id === 'khmer' ? 'mali' : 'khmer')! : want,
    { rows: sizes, failed, retry } = useSizes(),
    sizing = failed ? (
      <p role="alert">
        The outlines did not load.{' '}
        <button className="text" onClick={retry}>
          Try again
        </button>
      </p>
    ) : sizes ? undefined : (
      <p>Loading</p>
    ),
    [A, B] = [a, b].map((p) => sizes?.find((s) => s[0] === p.id)),
    // One scale for both outlines, so the wider or taller one fits its half.
    scale = Math.max(
      ...[A, B].map((s) => (s ? Math.max(s[2], s[3] * 1.35) : 1)),
    )
  useCover(`${a.name} and ${b.name}`, heart(a))
  return (
    <>
      <section className="spans" aria-label="When they lived">
        <h1>{relation(a, b)}</h1>
        <ul>
          {[a, b].map((p) => {
            const l = place(p.start.year),
              r = place(close(p))
            return (
              <li key={p.id}>
                <span
                  style={{
                    background: bar(p, a),
                    left: l * 100 + '%',
                    width: Math.max(0.4, (r - l) * 100) + '%',
                  }}
                />
                <b
                  style={
                    r - l > 0.3
                      ? { left: l * 100 + '%', color: 'var(--ground)' }
                      : l > 1 - r // The name goes where there is more room.
                        ? { right: (1 - l) * 100 + '%' }
                        : { left: r * 100 + '%' }
                  }
                >
                  {p.name}
                </b>
              </li>
            )
          })}
        </ul>
        <p className="years" aria-hidden="true">
          {[-3000, -1000, 1, 1000, 1500, 1800, 2000].map((y) => (
            <span key={y} style={{ left: place(y) * 100 + '%' }}>
              {say(y)}
            </span>
          ))}
        </p>
      </section>
      <div className="lives">
        <Half p={a} other={b} side="a" size={A} scale={scale} sizing={sizing} />
        <Half p={b} other={a} side="b" size={B} scale={scale} sizing={sizing} />
      </div>
      <Foot />
    </>
  )
}
