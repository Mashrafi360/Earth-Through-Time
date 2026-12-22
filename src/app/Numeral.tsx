import { MODERN } from '../dates'
import { digits, era } from '../time/words'
import { useDirector } from './director'

// The year behind the planet, in the letters of its age.
export function Numeral({ year, faint }: { year: number; faint?: boolean }) {
  const text = digits(year),
    { close, flat } = useDirector()
  return (
    <p
      className={
        'numeral' +
        (year === MODERN ? ' word' : '') +
        (flat || close ? ' away' : '') +
        (faint ? ' faint' : '')
      }
      aria-hidden="true"
      key={year}
    >
      {[...text].map((c, i) => (
        <span
          className="digit"
          key={i}
          style={{ '--i': i } as React.CSSProperties}
        >
          {c}
        </span>
      ))}
      <small>{era(year)}</small>
    </p>
  )
}
