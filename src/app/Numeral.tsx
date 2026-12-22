import { useLayoutEffect, useRef } from 'react'
import { MODERN } from '../dates'
import { digits, era } from '../time/words'
import { still, useDirector } from './director'
import { useSize } from './size'

// The year in the letters of its age. In the opening it rises behind the Earth.
// On the map it stands small in the corner, so nothing covers the globe.
export function Numeral({
  year,
  faint,
  world,
}: {
  year: number
  faint?: boolean
  world?: boolean
}) {
  const text = digits(year),
    { close, flat, opening } = useDirector(),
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
        (world ? (dawn ? ' dawn' : ' corner') : '') +
        (close || (flat && !world) ? ' away' : '') +
        (faint ? ' faint' : '')
      }
      style={{ '--long': text.length } as React.CSSProperties}
      aria-hidden="true"
    >
      <span key={year}>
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
    </p>
  )
}
