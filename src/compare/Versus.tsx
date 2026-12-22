import { useRoute } from '../app/route'
import { mapOf, wear } from '../app/director'
import { digits, era } from '../time/words'
import { MODERN } from '../dates'
import { yearOf } from './model'
// The two dates of the map comparison, read from the address.
export function useDates() {
  const { query } = useRoute(),
    read = (k: string, fallback: number) => {
      const y = yearOf(query.get(k) ?? '', fallback)
      return y === MODERN ? y : mapOf(y)
    }
  return [read('x', 1914), read('y', 1925)]
}
export const mapping = (q: URLSearchParams) =>
  (q.get('tab') ?? 'maps') === 'maps'
// Both numerals stand behind the planet, cut by the same divider.
export function Versus() {
  return (
    <>
      {useDates().map((y, i) => (
        <p
          key={i}
          className={'versus ' + (i ? 'after' : 'before')}
          style={wear(y)}
          aria-hidden="true"
        >
          <span key={y}>
            {digits(y)}
            <small>{era(y)}</small>
          </span>
        </p>
      ))}
    </>
  )
}
