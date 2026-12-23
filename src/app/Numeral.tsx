import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MODERN } from '../dates'
import { clamp, mix } from '../planet/camera'
import { digits, era, say } from '../time/words'
import { still, useDirector } from './director'
import { useSize } from './size'

// How long the years between two events take to go by, in milliseconds.
const PASS = 1300
// The years run by on the way from one event to the next.
function usePassing(year: number, on: boolean) {
  const [shown, show] = useState(year),
    from = useRef(year),
    runs = on && !still.matches
  if (!runs && shown !== year) show(year)
  useEffect(() => {
    from.current = shown
  }, [shown])
  useEffect(() => {
    const a = from.current
    if (!runs || a === year) return
    // From today there is no counting back.
    if (a === MODERN) return show(year)
    const start = performance.now()
    let id = requestAnimationFrame(function step(now) {
      const t = clamp((now - start) / PASS, 0, 1)
      // There was no year 0.
      show(Math.round(mix(a, year, 1 - (1 - t) ** 3)) || 1)
      if (t < 1) id = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(id)
  }, [year, runs])
  return runs ? shown : year
}

// The year in the letters of its age. In the opening it rises behind the Earth.
// On the map it stands small in the corner, so nothing covers the globe. While an
// event is told it is the year of that event, and the date of the map stands
// under it.
export function Numeral({
  year: wanted,
  map = wanted,
  faint,
  world,
}: {
  year: number
  map?: number
  faint?: boolean
  world?: boolean
}) {
  const { close, flat, opening, told } = useDirector(),
    telling = !!world && told !== undefined,
    year = usePassing(wanted, telling),
    text = digits(year),
    size = useSize(),
    dawn = world && opening,
    el = useRef<HTMLParagraphElement>(null),
    was = useRef<{ dawn?: boolean; box: DOMRect }>(undefined)
  // It travels between the two places instead of jumping.
  useLayoutEffect(() => {
    const e = el.current!,
      box = e.getBoundingClientRect(),
      from = was.current
    was.current = { dawn, box }
    if (!from || from.dawn === dawn || !box.height || still.matches) return
    e.animate(
      [
        {
          transform: `translate(${from.box.x - box.x}px, ${from.box.y - box.y}px) scale(${from.box.height / box.height})`,
        },
        { transform: 'none' },
      ],
      { duration: 1100, easing: 'cubic-bezier(0.2, 0.75, 0.2, 1)' },
    )
  }, [dawn, year, size])
  return (
    <p
      ref={el}
      className={
        'numeral' +
        (year === MODERN ? ' word' : '') +
        (telling ? ' told' : '') +
        (world ? (dawn ? ' dawn' : ' corner') : '') +
        (close || (flat && !world) ? ' away' : '') +
        (faint ? ' faint' : '')
      }
      style={{ '--long': text.length } as React.CSSProperties}
      aria-hidden="true"
    >
      <span key={telling ? 'told' : year}>
        {[...text].map((c, i) => (
          <span
            className="digit"
            key={i}
            style={{ '--i': i } as React.CSSProperties}
          >
            {c}
          </span>
        ))}
        <small
          className="digit"
          style={{ '--i': text.length } as React.CSSProperties}
        >
          {world && year >= 1000 ? '' : era(year)}
        </small>
      </span>
      {telling && wanted !== map && (
        <span className="survey">
          Map of {map === MODERN ? 'today' : say(map)}
        </span>
      )}
    </p>
  )
}
