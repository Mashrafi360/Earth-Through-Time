import events from '../studies/events.json'
import headlines from '../time/headlines.json'
import { entity } from '../library/records'
import { MODERN, alone } from '../dates'
import { stops } from '../app/route'
import { link, moments, onMap, when } from '../time/moments'
export type Note = {
  id: string
  title: string
  year: number
  about: boolean
  // The societies it belongs to, the first one keeps it.
  of: string[]
  people: string
}
// Events told on the pages of single societies.
export const all: Note[] = events
  .map((e) => ({
    id: e.id,
    title: headlines[e.id as keyof typeof headlines] ?? e.title,
    year: e.year,
    about: e.precision !== 'year',
    of: e.views.map((v) => v.entity),
    people: e.views
      .map((v) => entity(v.entity)?.name)
      .filter(Boolean)
      .join(' and '),
  }))
  .sort((a, b) => a.year - b.year)
export type News = {
  title: string
  when: string
  // Where it happened, or whose event it is.
  detail: string
  href: string
}
// What stands beside the map of this date: its most important turning point,
// or else the society event closest to this survey.
export function headline(year: number): News | undefined {
  const here = onMap(year),
    m = here.find((m) => m.lead) ?? here[0]
  if (m)
    return { title: m.title, when: alone(when(m)), detail: m.place, href: link(m) }
  const y = year === MODERN ? 2022 : year,
    i = stops.indexOf(year),
    before = stops[i - 1] ?? y - 600,
    after = stops[i + 1] === MODERN ? 2026 : (stops[i + 1] ?? 2026),
    [e] = all
      .filter(
        (e) =>
          e.year >= y - Math.max(12, (y - before) * 0.6) &&
          e.year <= y + Math.max(12, (after - y) * 0.6) &&
          // Turning points tell their own story, on their own map.
          !moments.some((m) => m.year === e.year && m.of.includes(e.of[0])),
      )
      .sort((a, b) => Math.abs(a.year - y) - Math.abs(b.year - y))
  return (
    e && {
      title: e.title,
      when: alone(when(e)),
      detail: e.people,
      href: '#/profile/' + e.of[0],
    }
  )
}
