import events from '../studies/events.json'
import headlines from '../time/headlines.json'
import { entity } from '../library/records'
import { MODERN } from '../dates'
import { stops } from '../app/route'
import { link, moments, onMap, when } from '../time/moments'
export type Note = {
  id: string
  title: string
  year: number
  about: boolean
  entity: string
  people: string
}
// Events told on the pages of single societies.
export const all: Note[] = events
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
export type News = {
  id: string
  year: number
  title: string
  when: string
  // Where it happened, or whose event it is.
  detail: string
  href: string
}
// What to read about for this date: the turning points on its map first, then
// society events closer to this survey than to the ones on either side.
export function around(year: number, limit = 4): News[] {
  const here = onMap(year),
    news: News[] = here.map((m) => ({
      id: 'm' + m.id,
      year: m.year,
      title: m.title,
      when: when(m),
      detail: m.place,
      href: link(m),
    }))
  if (news.length >= limit) return news.slice(0, limit)
  const y = year === MODERN ? 2022 : year,
    i = stops.indexOf(year),
    before = stops[i - 1] ?? y - 600,
    after = stops[i + 1] === MODERN ? 2026 : (stops[i + 1] ?? 2026),
    // One event for each society, so a single region cannot fill the list.
    seen = new Set(here.flatMap((m) => m.of))
  const near = all
    .filter(
      (e) =>
        e.year >= y - Math.max(12, (y - before) * 0.6) &&
        e.year <= y + Math.max(12, (after - y) * 0.6) &&
        // Turning points tell their own story, on their own map.
        !moments.some((m) => m.year === e.year && m.of.includes(e.entity)),
    )
    .sort((a, b) => Math.abs(a.year - y) - Math.abs(b.year - y))
    .filter((e) => !seen.has(e.entity) && seen.add(e.entity))
    .slice(0, limit - news.length)
  for (const e of near)
    news.push({
      id: e.id,
      year: e.year,
      title: e.title,
      when: when(e),
      detail: e.people,
      href: '#/profile/' + e.entity,
    })
  return news.sort((a, b) => a.year - b.year)
}
