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
// How far the tape has slid at a date, and the date for so much of a slide. It
// says the same as the transform of .tape in world.css.
function slide(tape: HTMLElement) {
  const css = getComputedStyle(tape),
    pitch = tape.offsetWidth / stops.length,
    reach = Number(css.getPropertyValue('--reach')),
    side = parseFloat(css.getPropertyValue('--half')),
    near = (n: number) => Math.max(0, 1 - n / reach) ** 2,
    far = (at: number) =>
      at * pitch + (near(at) - near(stops.length - 1 - at)) * side
  return {
    far,
    at(px: number) {
      let a = 0,
        b = stops.length - 1
      for (let i = 0; i < 24; i++) {
        const m = (a + b) / 2
        if (far(m) < px) a = m
        else b = m
      }
      return (a + b) / 2
    },
  }
}
// Seven ages in a row. The one in view opens up, so each of its dates has room,
// and the others fold away until someone goes there. A phone has no room for
// that. There the dates are a long tape. The first one stands at the start of the
// screen, the last one at its end, and in between the mark is in the middle. The
// names of the ages are a row of their own below it.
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
    // Where the tape is while a finger pulls it, counted in dates, and how far
    // it has been pulled past an end.
    [pulled, pull] = useState<{ at: number; slack: number }>(),
    tape = useRef<HTMLSpanElement>(null),
    names = useRef<HTMLDivElement>(null),
    grip = useRef<{
      x: number
      tape: ReturnType<typeof slide>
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
  // A row fades where more of it waits.
  const fade = () => {
    const row = names.current!,
      set = (side: string, end: boolean) =>
        row.style.setProperty('--fade-' + side, end ? '#000' : '')
    set('left', row.scrollLeft < 8)
    set('right', row.scrollLeft > row.scrollWidth - row.clientWidth - 8)
  }
  // The name of the age stands below the mark.
  const centre = (behavior: ScrollBehavior) => {
      const row = names.current!,
        name = row.children[periods.indexOf(now)] as HTMLElement
      row.scrollTo({
        left: name.offsetLeft - (row.clientWidth - name.offsetWidth) / 2,
        behavior,
      })
      fade()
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
              tape: slide(tape.current!),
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
            const to = g.tape.far(g.from) - far,
              at = g.tape.at(to),
              t = Math.max(4, e.timeStamp - g.last)
            g.speed = g.speed * 0.5 + ((at - g.at) / t) * 0.5
            g.at = at
            g.last = e.timeStamp
            // Past either end it follows with a third of the way.
            pull({ at, slack: (g.tape.far(at) - to) / 3 })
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
            style={
              {
                '--at': pulled?.at ?? i,
                '--of': stops.length,
                '--slack': (pulled?.slack ?? 0) + 'px',
              } as CSSProperties
            }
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
      <div className="eras" ref={names} onScroll={fade}>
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
