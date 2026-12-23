import { wear } from '../app/director'
import { profiles, type Summary } from '../library/records'
import { moments } from '../time/moments'
import { periodOf, type Period } from '../time/periods'

export const now = new Date().getFullYear()
export const endOf = (p: Summary) => p.end?.year ?? now
// Each period wears the colours of its own time, on covers and on its page.
export const mid = (p: Period) => Math.min(2000, Math.max(p.from, p.to - 60))
export const paint = (p: Period) => wear(mid(p))
// One light paint for each time, so that a shape on the dark sheet shows when
// it began. The names of the times wear the same ones on the chart.
const lights: Record<string, string> = {
  first: '#74b4e8',
  ancient: '#eab54d',
  medieval: '#a9cdb0',
  exploration: '#e8718c',
  revolutions: '#e9945a',
  wars: '#c795dc',
  modern: '#f3efe6',
}
export const light = (p: Period) => lights[p.id]
export const dawn = (o: Summary) => light(periodOf(o.start.year))
export const eventsOf = (p: Period) =>
  moments.filter((m) => periodOf(m.year) === p)
export const peopleOf = (p: Period) =>
  profiles
    .filter((o) => o.start.year <= p.to && endOf(o) >= p.from)
    .sort((a, b) => a.name.localeCompare(b.name))
