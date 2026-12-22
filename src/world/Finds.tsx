import { useEffect, useState, type CSSProperties } from 'react'
import { Icon } from '../app/Icon'
import { stops } from '../app/route'
import { entity, span } from '../library/records'
import { say } from '../time/words'
import { src, srcset, useWorks } from './art'
import data from './finds.json'
import { Fact, Panel } from './Plate'

// The famous and important things people made around each date, cut out of their
// pictures.
// research/finds.txt says which stand where and scripts/finds.mjs checks it.
export type Find = {
  id: string
  name: string
  date: string
  ratio: number
  // The way the globe turns when it opens.
  lon: number
  lat: number
}
const things = data.things as unknown as Record<
    string,
    [string, string, number, number, number, number]
  >,
  dates = data.dates as Record<string, string[]>
export const findsAt = (year: number): Find[] =>
  (dates[year] ?? []).map((id) => {
    const [name, date, w, h, lon, lat] = things[id]
    return { id, name, date, ratio: w / h, lon, lat }
  })
const picture = (id: string) => '/finds/' + id + '.webp'

// Where the globe rests, in pixels, and the room for things on its right.
export type Rest = { x: number; y: number; r: number }
type Spot = { left: number; top: number; width: number; box: number }
const TOP = 78,
  // Two lines of name and one of date, or one and two.
  WORDS = 60
// How near the edge of the globe comes to a stretch beside its middle.
const curve = (r: number, middle: number, a: number, b: number) => {
  const off =
    a < middle && b > middle
      ? 0
      : Math.min(Math.abs(a - middle), Math.abs(b - middle))
  return Math.sqrt(Math.max(0, r ** 2 - off ** 2))
}
// The things follow the edge of the globe: down its right side on a wide window,
// over its top on a tall one. Without room for either they stand in a small row.
function ring({ x, y, r }: Rest, n: number, words: number): Spot[] | undefined {
  const w = innerWidth,
    foot = innerHeight - 172,
    side = Math.min(n, Math.floor((foot - TOP) / 142)),
    tall = (foot - TOP) / side
  if (side > 2 && w - x - r > 218) {
    const box = Math.min(120, tall - WORDS)
    return Array.from({ length: side }, (_, i) => {
      const top = TOP + i * tall
      return {
        left: x + curve(r + 12, y, top, top + tall),
        top,
        width: 134,
        box,
      }
    })
  }
  const from = words + 60,
    over = Math.min(n, Math.floor((w - 24 - from) / 100)),
    wide = Math.min(150, (w - 24 - from) / over),
    room = y - r - TOP - 12
  if (over < 3 || room < 130) return
  const box = Math.min(112, wide - 12, room - WORDS)
  return Array.from({ length: over }, (_, i) => {
    const left = w - 24 - (over - i) * wide,
      edge = y - curve(r + 12, x, left, left + wide)
    return {
      left,
      top: Math.min(edge - box - WORDS, TOP + 24 + i * 18),
      width: wide,
      box,
    }
  })
}
// Things of different shapes look the same size when they cover the same area.
const fit = (ratio: number, box: number) => {
  const h = Math.min(box, (box * 0.84) / Math.sqrt(ratio)),
    w = Math.min(box * 1.08, h * ratio)
  return { width: w, height: w / ratio }
}

export function Finds({
  year,
  rest,
  words,
  open,
  pick,
}: {
  year: number
  // Not given while the map is close, flat or beside a panel.
  rest?: Rest
  // The width of the text on the left.
  words: number
  open?: string
  pick: (id: string) => void
}) {
  const now = findsAt(year),
    spots = rest && ring(rest, now.length, words),
    list = spots ? now.slice(0, spots.length) : now
  // Have the next date ready, so nothing pops in while history plays.
  useEffect(() => {
    const next = stops[stops.indexOf(year) + 1],
      wait = setTimeout(() => {
        for (const f of next === undefined ? [] : findsAt(next))
          new Image().src = picture(f.id)
      }, 600)
    return () => clearTimeout(wait)
  }, [year])
  return (
    <section className={'relics' + (spots ? ' ring' : '')}>
      <h2 className="hidden">Things made around this time</h2>
      <ul>
        {list.map((f, i) => {
          const spot = spots?.[i]
          return (
            <li
              key={f.id}
              style={
                {
                  '--i': i,
                  ...(spot && {
                    left: spot.left,
                    top: spot.top,
                    width: spot.width,
                  }),
                } as CSSProperties
              }
            >
              <button
                // The words are there to read, except in the small row.
                aria-label={spot ? undefined : f.name + ' ' + f.date}
                title={spot ? undefined : f.name + ' ' + f.date}
                aria-pressed={f.id === open}
                onClick={() => pick(f.id)}
              >
                <span className="thing" style={spot && { height: spot.box }}>
                  <img
                    src={picture(f.id)}
                    alt=""
                    draggable={false}
                    style={fit(f.ratio, spot?.box ?? 40)}
                  />
                </span>
                <b>{f.name}</b> <small>{f.date}</small>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// One thing up close: the whole picture, what it is and whose it was.
export function Thing({
  id,
  year,
  close,
  step,
}: {
  id: string
  year: number
  close: () => void
  step: (id: string) => void
}) {
  const list = findsAt(year),
    i = list.findIndex((f) => f.id === id),
    f = list[i],
    { works, failed, retry } = useWorks(),
    w = works?.find((w) => w.id === id),
    p = w && entity(w.entity),
    [broken, setBroken] = useState<string>()
  return (
    <Panel title={f.name} close={close} turn={id}>
      {w && broken !== id && (
        <img
          key={id}
          className="art"
          src={src(w)}
          srcSet={srcset(w)}
          sizes="440px"
          alt={w.alt}
          onError={() => setBroken(id)}
        />
      )}
      <div className="body">
        <p className="display happened">{f.date}</p>
        <h2>{f.name}</h2>
        {w ? (
          <>
            <p className="fact">{w.location}</p>
            {/* Some records give the material here and then the place again. */}
            {w.caption.includes(' · ') ? (
              <dl className="fact">
                <Fact name="Made of">{w.caption.split(' · ')[0]}</Fact>
              </dl>
            ) : (
              <p>{w.caption}</p>
            )}
            <a className="solid" href={'#/archive?work=' + id}>
              See it in the gallery
            </a>
            {p && (
              <>
                <h3>Read more</h3>
                <ul className="list">
                  <li>
                    <a href={'#/profile/' + p.id}>
                      {p.name}
                      <small>{span(p)}</small>
                    </a>
                  </li>
                </ul>
              </>
            )}
            <p className="credit">
              {w.title !== f.name && w.title + '. '}
              {w.creator || 'Maker not recorded'}.{' '}
              <a href={w.source}>{w.provider}</a>,{' '}
              <a href={w.terms}>{w.license}</a>.
              {w.license !== 'CC0' &&
                ' The background was removed for the picture beside the globe.'}
              {w.facts && (
                <>
                  {' '}
                  Facts: <a href={w.facts[1]}>{w.facts[0]}</a>.
                </>
              )}
            </p>
          </>
        ) : failed ? (
          <p role="alert">
            The museum’s notes did not load.{' '}
            <button className="text" onClick={retry}>
              Try again
            </button>
          </p>
        ) : (
          <p className="fact">Loading…</p>
        )}
      </div>
      <nav className="turns" aria-label={'Things made around ' + say(year)}>
        <button
          className="square"
          disabled={!i}
          onClick={() => step(list[i - 1].id)}
          aria-label="Previous object"
        >
          <Icon name="left" />
        </button>
        <button
          className="solid"
          onClick={() => step(list[(i + 1) % list.length].id)}
        >
          <span>
            Next<small>{list[(i + 1) % list.length].name}</small>
          </span>
          <Icon name="right" />
        </button>
      </nav>
    </Panel>
  )
}
