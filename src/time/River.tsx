import { useMemo, useRef, useState, type PointerEvent } from 'react'
import { profiles } from '../library/records'
import { MODERN } from '../dates'
import { stops } from '../app/route'
import { ages, until } from './ages'
import { pack, place, range, yearAt } from './scale'
import { say, survey } from './words'

const lives = pack(
  profiles.map((p) => ({
    id: p.id,
    name: p.name,
    from: p.start.year,
    to: p.end?.year ?? 2026,
  })),
)
const marks = [-3000, -2000, -1000, 1, 500, 1000, 1500, 1800, 1900, 2000]
const main = [-3000, 1, 1000, 1500, 1900]
// Five thousand years on one line. Threads are the lifespans of the atlas's
// civilizations. The band below carries the pigment of each age.
export function River({
  year,
  own,
  go,
}: {
  year: number
  own?: string
  go: (y: number, x?: number) => void
}) {
  const bed = useRef<HTMLDivElement>(null),
    [over, setOver] = useState<number>()
  const top = 24,
    band = 24,
    lanes = lives.lanes
  const threads = useMemo(
    () =>
      lives.placed.map((p) => ({
        ...p,
        a: place(p.from) * 100,
        b: place(p.to) * 100,
        y: (p.lane + 0.5) / lanes,
      })),
    [lanes],
  )
  const snap = (x: number) => {
    const y = yearAt(x)
    // Compare on the drawn scale, so the nearest mark always wins.
    return stops.reduce((a, b) =>
      Math.abs(place(b) - place(y)) < Math.abs(place(a) - place(y)) ? b : a,
    )
  }
  const read = (e: PointerEvent) => {
    const r = bed.current!.getBoundingClientRect()
    return snap((e.clientX - r.left) / r.width)
  }
  const now = year === MODERN ? 2026 : year,
    i = stops.indexOf(year)
  return (
    <div
      ref={bed}
      className="bed"
      role="slider"
      tabIndex={0}
      aria-label="Year"
      aria-valuemin={0}
      aria-valuemax={stops.length - 1}
      aria-valuenow={i}
      aria-valuetext={say(year) + ', ' + survey(year).source}
      onKeyDown={(e) => {
        const to: Record<string, number> = {
          ArrowRight: i + 1,
          ArrowUp: i + 1,
          ArrowLeft: i - 1,
          ArrowDown: i - 1,
          PageUp: i + 5,
          PageDown: i - 5,
          Home: 0,
          End: stops.length - 1,
        }
        if (!(e.key in to)) return
        e.preventDefault()
        go(stops[Math.min(stops.length - 1, Math.max(0, to[e.key]))])
      }}
      onPointerDown={(e) => {
        if (e.button) return
        e.currentTarget.setPointerCapture(e.pointerId)
        go(read(e), e.clientX)
      }}
      onPointerMove={(e) => {
        const y = read(e)
        setOver(e.pointerType === 'touch' ? undefined : y)
        if (e.currentTarget.hasPointerCapture(e.pointerId) && y !== year)
          go(y, e.clientX)
      }}
      onPointerLeave={() => setOver(undefined)}
    >
      <svg aria-hidden="true">
        <svg
          x="0"
          y={top}
          width="100%"
          height={`calc(100% - ${top + band + 14}px)`}
          style={{ overflow: 'visible' }}
        >
          {threads.map((t) => (
            <line
              key={t.id}
              className={
                'life' +
                (t.from <= now && t.to >= now ? ' now' : '') +
                (t.id === own ? ' own' : '')
              }
              x1={t.a + '%'}
              x2={t.b + '%'}
              y1={t.y * 100 + '%'}
              y2={t.y * 100 + '%'}
            />
          ))}
        </svg>
        <svg
          x="0"
          y="100%"
          width="100%"
          height="1"
          style={{ overflow: 'visible' }}
        >
          {ages.map((a) => {
            const from = Math.max(range[0], a.from),
              x = place(from),
              to = place(until(a) ?? range[1])
            return (
              <rect
                key={a.id}
                x={x * 100 + '%'}
                width={(to - x) * 100 + '%'}
                y={-band - 8}
                height="8"
                fill={a.id === 'terracotta' ? a.ground : a.sea}
              />
            )
          })}
          {stops.map((s) => (
            <rect
              key={s}
              className="tick"
              x={place(s) * 100 + '%'}
              y={-band - 13}
              width="1.5"
              height="4"
            />
          ))}
        </svg>
        {over !== undefined && over !== year && (
          <line
            className="hand"
            x1={place(over) * 100 + '%'}
            x2={place(over) * 100 + '%'}
            y1={top}
            y2="100%"
            style={{ opacity: 0.5, transform: 'translateY(-24px)' }}
          />
        )}
        <line
          className="hand"
          x1={place(year) * 100 + '%'}
          x2={place(year) * 100 + '%'}
          y1={top - 2}
          y2="100%"
          style={{ transform: 'translateY(-20px)' }}
        />
      </svg>
      <span
        className="flag"
        style={{
          left: `clamp(32px, ${place(over ?? year) * 100}%, calc(100% - 32px))`,
        }}
        aria-hidden="true"
      >
        {say(over ?? year)}
      </span>
      {marks.map((m) => (
        <span
          key={m}
          className={'scale' + (main.includes(m) ? ' main' : '')}
          style={{ left: place(m) * 100 + '%' }}
          aria-hidden="true"
        >
          {m < 0 ? -m + ' BCE' : m}
        </span>
      ))}
    </div>
  )
}
