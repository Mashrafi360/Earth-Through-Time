import { wear } from '../app/director'
import { profiles, type Summary } from '../library/records'
import { moments } from '../time/moments'
import { periodOf, type Period } from '../time/periods'

export const now = new Date().getFullYear()
export const endOf = (p: Summary) => p.end?.year ?? now
// Each period wears the colours of its own time, on covers and on its page.
export const paint = (p: Period) =>
  wear(Math.min(2000, Math.max(p.from, p.to - 60)))
export const eventsOf = (p: Period) =>
  moments.filter((m) => periodOf(m.year) === p)
export const peopleOf = (p: Period) =>
  profiles
    .filter((o) => o.start.year <= p.to && endOf(o) >= p.from)
    .sort((a, b) => a.name.localeCompare(b.name))
