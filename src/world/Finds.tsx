import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Icon } from '../app/Icon'
import { useDirector } from '../app/director'
import { stops } from '../app/route'
import { mark } from '../app/opened'
import { Step } from '../app/Step'
import { entity, inline } from '../library/records'
import { brief, moments, page } from '../time/moments'
import { MODERN } from '../dates'
import { amid } from '../time/words'
import { useWorks } from './art'
import { Art, Fact, Panel } from './Plate'
import { bar, rest, row, sheet, tall } from './seat'
import { findsAt, fit, picture } from './things'

type Spot = {
  left: number
  top: number
  width: number
  // The picture, and all of it with the words. If they need a second line the
  // picture gives way, so nothing reaches down to the globe.
  box: number
  height?: number
}
// Below the picture stand a name, a date and the row of dots.
const WORDS = 92
// One thing at a time. It stands at the middle of the right side, or as far up
// in the corner as the curve of the globe asks for.
function spot(flat: boolean): Spot | undefined {
  const w = innerWidth,
    h = innerHeight,
    gap = Math.min(40, Math.max(16, w * 0.028)),
    head = w < 560 || h < 560 || (w <= 720 && h > 560) ? 60 : 72,
    { x, y, r, aside } = rest()
  if (tall()) {
    const box = w <= 720 ? Math.min(104, Math.max(60, h * 0.115)) : 128,
      width = Math.max(140, box + 24),
      left = w - gap - width,
      top = head + 8,
      // The first dot is the closest to the middle of the globe.
      dot = left + width / 2 - 48,
      edge = flat ? y - r : y - Math.sqrt(Math.max(0, r * r - (dot - x) ** 2))
    return {
      left,
      top,
      width,
      box,
      height: Math.min(box + 100, edge + 4 - top),
    }
  }
  if (flat && row())
    return { left: w - gap - 230, top: head + 6, width: 230, box: 66 }
  if (flat)
    return sheet().aside
      ? { left: w - gap - 132, top: head + 8, width: 132, box: 60, height: 152 }
      : undefined
  if (!aside) return
  const width = 168,
    left = w - gap - width,
    // The button for the map tools stands below it.
    low = h - bar('--river') - 52
  for (let box = Math.min(200, h * 0.26); ; box -= 6) {
    const tallness = box + WORDS,
      near = Math.sqrt(Math.max(0, (r + 14) ** 2 - (left - x) ** 2)),
      top = Math.min(
        y - tallness / 2,
        near ? y - near - tallness : Infinity,
        low - tallness,
      )
    if (top >= head + 8 || box < 72)
      return {
        left,
        top: Math.max(top, head + 8),
        width,
        box,
        height: tallness,
      }
  }
}
export function Finds({
  year,
  flat,
  pick,
}: {
  year: number
  flat: boolean
  pick: (id: string) => void
}) {
  const now = findsAt(year),
    [seen, see] = useState({ year, i: 0 }),
    // Every date starts with its best known thing.
    i = seen.year === year ? seen.i : 0,
    f = now[i],
    where = spot(flat),
    down = useRef<number>(undefined),
    swiped = useRef(false),
    turn = (to: number) => see({ year, i: (to + now.length) % now.length })
  // Have the neighbours ready, so nothing pops in. The planet comes before them.
  const { ready, sheet, broken } = useDirector(),
    shown = ready || sheet || broken
  useEffect(() => {
    if (!shown) return
    const later = stops[stops.indexOf(year) + 1],
      wait = setTimeout(() => {
        for (const f of [
          ...now,
          ...(later === undefined ? [] : findsAt(later).slice(0, 1)),
        ])
          new Image().src = picture(f.id)
      }, 600)
    return () => clearTimeout(wait)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, shown])
  if (!f || !where) return null
  const { left, top, width, height, box } = where,
    // Wide things stay within their column.
    size = fit(f.ratio, box),
    scale = Math.min(1, width / size.width)
  return (
    <section
      className={'relic' + (flat && row() ? ' row' : '')}
      aria-label="Things made around this time"
      style={{ left, top, width, height, '--box': box + 'px' } as CSSProperties}
      onPointerDown={(e) => {
        down.current = e.clientX
        swiped.current = false
      }}
      onPointerMove={(e) => {
        // A swipe may end outside of this box.
        if (!e.buttons) down.current = undefined
        else if (Math.abs(e.clientX - (down.current ?? e.clientX)) >= 30)
          e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerCancel={() => (down.current = undefined)}
      onPointerUp={(e) => {
        const by = e.clientX - (down.current ?? e.clientX)
        down.current = undefined
        if (Math.abs(by) < 30) return
        swiped.current = true
        turn(i + (by < 0 ? 1 : -1))
      }}
    >
      <button
        key={f.id}
        className="one"
        onClick={() => !swiped.current && pick(f.id)}
      >
        <span className="thing">
          <img
            src={picture(f.id)}
            alt=""
            draggable={false}
            style={{ width: size.width * scale, height: size.height * scale }}
          />
        </span>
        <span className="said">
          <b>{f.name}</b> <small>{f.date}</small>
        </span>
      </button>
      <div className="beads">
        {now.map((g, k) => (
          <button
            key={g.id}
            aria-label={'Show ' + g.name}
            aria-pressed={k === i}
            onClick={() => turn(k)}
          />
        ))}
      </div>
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
  useEffect(() => mark(`thing/${id}`), [id])
  const list = findsAt(year),
    i = list.findIndex((f) => f.id === id),
    f = list[i],
    { works, failed, retry } = useWorks(),
    w = works?.find((w) => w.id === id),
    p = w && entity(w.entity),
    // The three turning points closest to the date of this map.
    then = year === MODERN ? 2026 : year,
    near = [...moments]
      .sort((a, b) => Math.abs(a.year - then) - Math.abs(b.year - then))
      .slice(0, 3)
      .sort((a, b) => a.year - b.year)
  return (
    <Panel title={f.name} close={close} turn={id}>
      <Art w={w} wait={!works && !failed} />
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
            {p && (
              <a className="solid" href={'#/profile/' + p.id}>
                Read about {inline(p.name)}
                <Icon name="right" />
              </a>
            )}
            <a className={p ? 'text' : 'solid'} href={'#/pictures?work=' + id}>
              See the full picture
            </a>
            <h3>What was happening then</h3>
            <ul className="list">
              {near.map((m) => (
                <li key={m.id}>
                  <a href={page(m)}>
                    {m.title}
                    <small>{brief(m)}</small>
                  </a>
                </li>
              ))}
            </ul>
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
      <nav className="turns" aria-label={'Things made around ' + amid(year)}>
        <Step
          way="left"
          label="Previous object"
          end={!i}
          go={() => step(list[i - 1].id)}
        />
        <button
          className="leads-on"
          onClick={() => step(list[(i + 1) % list.length].id)}
        >
          <span>
            <small>Next</small> {list[(i + 1) % list.length].name}
          </span>
          <Icon name="right" />
        </button>
      </nav>
    </Panel>
  )
}
