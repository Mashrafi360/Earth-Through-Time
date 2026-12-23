import { Icon } from '../app/Icon'
import { wear } from '../app/director'
import { link, moments, when, type Moment } from '../time/moments'

const DAY = 86400000
// The turning point whose day comes next in the calendar, today included. Days
// before October 1582 keep their Julian date, as history books do.
function next(now = new Date()): { m: Moment; days: number } {
  const y = now.getFullYear(),
    today = Date.UTC(y, now.getMonth(), now.getDate())
  return moments
    .filter((m) => m.day?.[1])
    .map((m) => {
      const [month, day] = m.day!,
        at = Date.UTC(y, month - 1, day)
      return {
        m,
        days:
          ((at < today ? Date.UTC(y + 1, month - 1, day) : at) - today) / DAY,
      }
    })
    .reduce((a, b) => (b.days < a.days ? b : a))
}
export function Today() {
  const { m, days } = next()
  return (
    <a className="today" href={link(m)} style={wear(m.year)}>
      <span>
        {days
          ? days === 1
            ? 'Tomorrow in history'
            : `In ${days} days`
          : 'On this day'}
      </span>
      <strong className="display">{when(m)}</strong>
      <b>{m.title}</b>
      <Icon name="right" />
    </a>
  )
}
