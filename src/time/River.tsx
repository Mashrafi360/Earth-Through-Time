import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react'
import { stops } from '../app/route'
import { still } from '../app/director'
import { onMap } from './moments'
import { periodOf, periods } from './periods'
import { say, survey } from './words'

const columns = stops.map((year) => ({
  year,
  period: periodOf(year),
  events: onMap(year).length,
}))
const spans = periods.map((p) => {
  const own = columns.filter((c) => c.period === p)
  return { p, first: own[0].year, size: own.length }
})
const firsts = new Set(spans.map((s) => s.first))
// Every map date gets the same room, so each one is easy to hit. The dots count
// the turning points that belong to it.
export function River({
  year,
  go,
}: {
  year: number
  go: (y: number, x?: number) => void
}) {
  const flow = useRef<HTMLDivElement>(null),
    bed = useRef<HTMLDivElement>(null),
    [over, setOver] = useState<number>(),
    i = stops.indexOf(year),
    now = periodOf(year)
  // Narrow screens scroll the dates sideways, so there a drag moves the strip.
  const loose = () => flow.current!.scrollWidth > flow.current!.clientWidth + 2
  const read = (e: { clientX: number }) => {
    const x = e.clientX - bed.current!.getBoundingClientRect().left
    let best = 0,
      near = Infinity
    ;([...bed.current!.children] as HTMLElement[]).forEach((c, n) => {
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - x)
      if (d < near) {
        near = d
        best = n
      }
    })
    return stops[best]
  }
  useEffect(() => {
    const f = flow.current!,
      c = bed.current!.children[i] as HTMLElement
    if (f.scrollWidth > f.clientWidth + 2)
      f.scrollTo({
        left: c.offsetLeft + c.offsetWidth / 2 - f.clientWidth / 2,
        behavior: still.matches ? 'auto' : 'smooth',
      })
  }, [i])
  return (
    <div className="flow" ref={flow}>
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
          if (e.button || loose()) return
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
        onClick={(e: MouseEvent) => loose() && go(read(e), e.clientX)}
      >
        {columns.map((c) => (
          <span
            key={c.year}
            className={
              'stop' +
              (c.year === year ? ' now' : '') +
              (c.year === over ? ' near' : '') +
              (c.period === now ? ' lit' : '') +
              (firsts.has(c.year) ? ' first' : '')
            }
            aria-hidden="true"
          >
            <i style={{ '--n': c.events } as CSSProperties} />
            <b>{say(c.year).replace(' CE', '')}</b>
          </span>
        ))}
      </div>
      <div className="eras">
        {spans.map(({ p, first, size }) => (
          <button
            key={p.id}
            style={{ '--n': size } as CSSProperties}
            aria-current={p === now || undefined}
            onClick={() => p !== now && go(first)}
          >
            {p.name}
          </button>
        ))}
      </div>
    </div>
  )
}
