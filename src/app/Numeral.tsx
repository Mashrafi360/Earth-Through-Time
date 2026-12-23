import { useEffect, useRef, useState } from 'react'
import { MODERN } from '../dates'
import { clamp, mix } from '../planet/camera'
import { digits, era, say } from '../time/words'
import { still, useDirector } from './director'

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

// The year. On the map it stands small in the corner, so nothing covers the globe.
// While an event is told it is the year of that event, and the date of the map
// stands under it.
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
  const { close, flat, told } = useDirector(),
    telling = !!world && told !== undefined,
    year = usePassing(wanted, telling),
    text = digits(year)
  return (
    <p
      className={
        'numeral' +
        (year === MODERN ? ' word' : '') +
        (telling ? ' told' : '') +
        (world ? ' corner' : '') +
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
