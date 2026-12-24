import unitsIndex from './units.json' with { type: 'json' }
import groups from '../data/catalog.json' with { type: 'json' }
import { profiles, cities, mapped, type Summary } from './records.ts'
import { MODERN, format } from '../dates.ts'
import { norm } from './norm.ts'
import { span } from './records.ts'
export type Item = {
  name: string
  detail: string
  region: string
  type: string
  era: string
  target?: [number, number]
  profile?: Summary
  city?: [string, number]
  tokens: string
}
// The first and the last map that shows a city.
function onMaps(dates: number[]) {
  const from = Math.min(...dates),
    to = Math.max(...dates),
    end = to === MODERN ? 'today' : format(to)
  return from === to
    ? to === MODERN
      ? 'on today’s map'
      : 'on the map of ' + end
    : `on maps from ${format(from)} to ${end}`
}
function makeIndex() {
  const items: Item[] = [
    ...profiles.map((p) => ({
      name: p.name,
      detail: span(p),
      region: p.region,
      type: p.type,
      era: p.era,
      profile: p,
      tokens: p.aliases.join(' '),
    })),
    ...cities.map(([id, name, dates, cap]) => ({
      name,
      detail: onMaps(dates.map((y) => y || MODERN)),
      type: cap ? 'Capital' : 'Settlement',
      region: '',
      era:
        dates.includes(0) || dates[0] > 1918
          ? 'Modern'
          : dates[0] < 500
            ? 'Ancient'
            : dates[0] < 1500
              ? 'Medieval'
              : 'Industrial',
      city: [id, dates.at(-1)!] as [string, number],
      tokens: id,
    })),
    ...unitsIndex.map(([key, code, name, type, region, alt], i) => {
      const y = key === 'modern' ? MODERN : Number(key.slice(5))
      return {
        name,
        detail:
          y === MODERN
            ? 'Modern · NE 5.1.1'
            : format(y) + ' · Cliopatria estimate',
        region,
        type,
        era:
          y === MODERN
            ? 'Modern'
            : y < 500
              ? 'Ancient'
              : y < 1500
                ? 'Medieval'
                : y < 1800
                  ? 'Early modern'
                  : 'Industrial',
        target: [y, 20000 + i] as [number, number],
        profile: mapped(y, 20000 + i),
        tokens: code + ' ' + alt,
      }
    }),
  ]
  // Normalize the searchable keys once and keep one record per result.
  for (const item of items)
    // Codes and ids carry catalogue numbers, which nobody searches for.
    item.tokens = norm(
      [item.name, item.tokens.replace(/\d+/g, ' '), item.type].join(' '),
    )
  return items
}
let index: Item[] | undefined
export const searchIndex = () => (index ??= makeIndex())
const recent = new Map<string, Item[]>()
export function libraryMatches(query: string) {
  const terms = norm(query.trim()).trim().split(/\s+/)
  const key = terms.join(' ')
  if (!key) return []
  const hit = recent.get(key)
  if (hit) return hit
  const matches = searchIndex().filter((x) =>
    terms.every((t) => (' ' + x.tokens).includes(' ' + t)),
  )
  if (recent.size >= 24) recent.delete(recent.keys().next().value!)
  recent.set(key, matches)
  return matches
}
function makeHistory(): Item[] {
  return groups.map((g) => ({
    name: g.name,
    detail: g.years.join(' · '),
    region: '',
    era: g.years[0] < 1919 ? 'Industrial' : 'Modern',
    type: g.status,
    target: [g.years[0], g.code],
    profile: mapped(g.years[0], g.code),
    tokens: '',
  }))
}
let directory: ReturnType<typeof directoryData> | undefined
function directoryData() {
  const items = searchIndex()
  const historical = makeHistory()
  return {
    historical,
    options: {
      era: ['Ancient', 'Medieval', 'Early modern', 'Industrial', 'Modern'],
      region: [...new Set(items.map((x) => x.region).filter(Boolean))].sort(),
      type: [...new Set([...items, ...historical].map((x) => x.type))].sort(),
      availability: ['With profile', 'Map only', 'Profile only', 'On map'],
    },
  }
}
export const directoryIndex = () => (directory ??= directoryData())
