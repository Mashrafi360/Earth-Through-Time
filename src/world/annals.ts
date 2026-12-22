import events from '../studies/events.json'
import headlines from '../time/headlines.json'
import { entity } from '../library/records'
import { MODERN } from '../dates'
import { stops } from '../app/route'
export type Moment = {
  id: string
  title: string
  year: number
  about: boolean
  entity: string
  people: string
}
export const all: Moment[] = events
  .map((e) => ({
    id: e.id,
    title: headlines[e.id as keyof typeof headlines] ?? e.title,
    year: e.year,
    about: e.precision !== 'year',
    entity: e.views[0].entity,
    people: e.views
      .map((v) => entity(v.entity)?.name)
      .filter(Boolean)
      .join(' and '),
  }))
  .sort((a, b) => a.year - b.year)
// Events closer to this survey than to the ones on either side.
export function around(year: number, limit = 3) {
  const y = year === MODERN ? 2022 : year,
    i = stops.indexOf(year),
    before = stops[i - 1] ?? y - 600,
    after = stops[i + 1] === MODERN ? 2026 : (stops[i + 1] ?? 2026)
  const near = all
    .filter(
      (e) =>
        e.year >= y - Math.max(12, (y - before) * 0.6) &&
        e.year <= y + Math.max(12, (after - y) * 0.6),
    )
    .sort((a, b) => Math.abs(a.year - y) - Math.abs(b.year - y))
  // One event for each society, so a single region cannot fill the list.
  const seen = new Set<string>()
  return near
    .filter((e) => !seen.has(e.entity) && seen.add(e.entity))
    .slice(0, limit)
    .sort((a, b) => a.year - b.year)
}
