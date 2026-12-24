import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { still } from '../app/director'
import { stops } from '../app/route'
import { useResize } from '../app/size'
import { periodOf, periods, type Period } from './periods'
import { say } from './words'

const ages = periods.map((p) => ({
  p,
  years: stops.filter((y) => periodOf(y) === p),
}))
const inside = (i: number) => Math.min(stops.length - 1, Math.max(0, i))
// Seven ages in a row. The one in view opens up, so each of its dates has room,
// and the others fold away until someone goes there. A phone has no room for
// that. There the dates are a long tape that slides past a mark in the middle,
// and the names of the ages are a row of their own below it.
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
    // Where the tape is while a finger pulls it, counted in dates.
    [pulled, pull] = useState<number>(),
    tape = useRef<HTMLSpanElement>(null),
    names = useRef<HTMLDivElement>(null),
    grip = useRef<{
      x: number
      from: number
      at: number
      moved: boolean
      speed: number
      last: number
    }>(undefined),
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
  // The name of the age stands below the mark.
  const centre = (behavior: ScrollBehavior) => {
      const row = names.current!,
        name = row.children[periods.indexOf(now)] as HTMLElement
      row.scrollTo({
        left: name.offsetLeft - (row.clientWidth - name.offsetWidth) / 2,
        behavior,
      })
    },
    settled = useRef(false)
  useEffect(() => {
    centre(settled.current && !still.matches ? 'smooth' : 'instant')
    settled.current = true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now])
  useResize(() => centre('instant'))
  return (
    <div
      className={
        'flow' +
        (held ? ' held' : '') +
        (i ? '' : ' first') +
        (i < stops.length - 1 ? '' : ' last')
      }
    >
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
          if (getComputedStyle(tape.current!).display !== 'contents') {
            grip.current = {
              x: e.clientX,
              from: i,
              at: i,
              moved: false,
              speed: 0,
              last: e.timeStamp,
            }
            return
          }
          hold(now)
          const y = read(e)
          if (y !== year) go(y, e.clientX)
        }}
        onPointerMove={(e) => {
          const g = grip.current
          if (g) {
            const far = e.clientX - g.x
            if (!g.moved && Math.abs(far) < 6) return
            g.moved = true
            const wide = tape.current!.offsetWidth / stops.length,
              to = g.from - far / wide,
              // Past either end it follows with a third of the way.
              at = inside(to) + (to - inside(to)) / 3,
              t = Math.max(4, e.timeStamp - g.last)
            g.speed = g.speed * 0.5 + ((at - g.at) / t) * 0.5
            g.at = at
            g.last = e.timeStamp
            pull(at)
            const y = stops[inside(Math.round(at))]
            if (y !== year) go(y, innerWidth / 2)
            return
          }
          const y = read(e)
          setOver(e.pointerType === 'touch' ? undefined : y)
          if (e.currentTarget.hasPointerCapture(e.pointerId) && y !== year)
            go(y, e.clientX)
        }}
        onPointerUp={(e) => {
          const g = grip.current
          if (!g) return
          // A tap goes to the date below it. A flick carries on for a while.
          const thrown = e.timeStamp - g.last < 80 ? g.speed * 260 : 0,
            y = g.moved ? stops[inside(Math.round(g.at + thrown))] : read(e)
          if (y !== year) go(y, innerWidth / 2)
        }}
        onLostPointerCapture={() => {
          grip.current = undefined
          pull(undefined)
          hold(undefined)
        }}
        onPointerLeave={() => setOver(undefined)}
      >
        <span className="reel">
          <span
            ref={tape}
            className={'tape' + (pulled === undefined ? '' : ' pulled')}
            style={{ '--at': pulled ?? i } as CSSProperties}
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
                    <b>{say(y)}</b>
                  </span>
                ))}
              </span>
            ))}
          </span>
        </span>
      </div>
      <div className="eras" ref={names}>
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
