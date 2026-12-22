import { useRef, useState, type CSSProperties } from 'react'
import { stops } from '../app/route'
import { periodOf, periods, type Period } from './periods'
import { say } from './words'

const ages = periods.map((p) => ({
  p,
  years: stops.filter((y) => periodOf(y) === p),
}))
// Seven ages in a row. The one in view opens up, so each of its dates has room,
// and the others fold away until someone goes there.
export function River({
  year,
  go,
}: {
  year: number
  go: (y: number, x?: number) => void
}) {
  const bed = useRef<HTMLDivElement>(null),
    [over, setOver] = useState<number>(),
    // The row holds still under a moving finger and opens the new age after it.
    [held, hold] = useState<Period>(),
    i = stops.indexOf(year),
    now = periodOf(year),
    wide = held ?? now
  const read = (e: { clientX: number }) => {
    let best = 0,
      near = Infinity
    bed.current!.querySelectorAll('.stop').forEach((c, n) => {
      const r = c.getBoundingClientRect(),
        d = Math.abs(r.left + r.width / 2 - e.clientX)
      if (d < near) {
        near = d
        best = n
      }
    })
    return stops[best]
  }
  return (
    <div className={'flow' + (held ? ' held' : '')}>
      <div
        ref={bed}
        className="bed"
        role="slider"
        tabIndex={0}
        aria-label="Year"
        aria-valuemin={0}
        aria-valuemax={stops.length - 1}
        aria-valuenow={i}
        aria-valuetext={say(year)}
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
          hold(now)
          const y = read(e)
          if (y !== year) go(y, e.clientX)
        }}
        onPointerMove={(e) => {
          const y = read(e)
          setOver(e.pointerType === 'touch' ? undefined : y)
          if (e.currentTarget.hasPointerCapture(e.pointerId) && y !== year)
            go(y, e.clientX)
        }}
        onLostPointerCapture={() => hold(undefined)}
        onPointerLeave={() => setOver(undefined)}
      >
        {ages.map(({ p, years }) => (
          <span
            key={p.id}
            className={'age' + (p === wide ? ' lit' : '')}
            style={{ '--n': years.length } as CSSProperties}
            aria-hidden="true"
          >
            {years.map((y) => (
              <span
                key={y}
                className={
                  'stop' +
                  (y === year ? ' now' : '') +
                  (y === over ? ' near' : '')
                }
              >
                <b>{say(y).replace(' CE', '')}</b>
              </span>
            ))}
          </span>
        ))}
      </div>
      <div className="eras">
        {ages.map(({ p, years }) => (
          <button
            key={p.id}
            className={p === wide ? 'lit' : ''}
            aria-label={p.name}
            aria-current={p === now || undefined}
            onClick={() => p !== now && go(years[0])}
          >
            <span>{p.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
