import { wear } from '../app/director'
import { profiles, type Summary } from '../library/records'
import { moments } from '../time/moments'
import { periodOf, type Period } from '../time/periods'
import { roomOf } from '../time/rooms'

export const now = new Date().getFullYear()
export const endOf = (p: Summary) => p.end?.year ?? now
// Each period wears the colours of its own time, on covers and on its page.
export const mid = (p: Period) => Math.min(2000, Math.max(p.from, p.to - 60))
export const paint = (p: Period) => wear(mid(p))
// The deep colour of a time, so that a shape or a bar shows when it began.
export const jewel = (p: Period) => roomOf(mid(p)).accent
export const dawn = (o: Summary) => jewel(periodOf(o.start.year))
export const eventsOf = (p: Period) =>
  moments.filter((m) => periodOf(m.year) === p)
export const peopleOf = (p: Period) =>
  profiles
    .filter((o) => o.start.year <= p.to && endOf(o) >= p.from)
    .sort((a, b) => a.name.localeCompare(b.name))
