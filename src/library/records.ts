import summaries from './profiles.json' with { type: 'json' }
import entries from './cities.json' with { type: 'json' }
import { format, MODERN } from '../dates.ts'

import type { Position } from '../data/political.ts'

import type { EntityIdentity, DateMark, NamedPeriod } from './schema.ts'
export type { EntityType } from './schema.ts'
export type Summary = Required<
  Pick<EntityIdentity, 'id' | 'name' | 'aliases' | 'type' | 'start'>
> & {
  end: DateMark | null
  era: string
  region: string
  maps: [number, number][]
}
export type Profile = Summary & {
  geography: EntityIdentity['geography']
  uncertainty?: string
  names?: NamedPeriod[]
  governments?: NamedPeriod[]
  periods?: NamedPeriod[]
  extent: string
  government: string
  places: string
  overview: string
  origins: string
  development: string
  legacy: string
  reviewed: string
  events: { date: DateMark; title: string; text: string; refs: string[] }[]
  capitals: { year: number; city: string; name: string; source: string }[]
  links: {
    a: string
    b: string
    type: string
    text: string
    start: DateMark
    end: DateMark
    refs: string[]
    uncertainty?: string
  }[]
  refs: string[]
  sources: Record<string, string>
  image?: {
    title: string
    objectDate: string
    medium: string
    artistDisplayName: string
    creditLine: string
    objectURL: string
    file: string
    license: string
    kind: string
  }
}
export type City = {
  name: string
  year: number
  point: Position
  source: string
  country: string
  entity?: string
  capital: boolean
  raw: string
  note: string
  locator?: string
  credit: string
  established?: DateMark
  kind?: string
  significance?: string
}
export type Cities = Record<string, City[]>
export const cities = entries as [string, string, number[], boolean][]
export const profiles = summaries as Summary[]
const byId = new Map(profiles.map((p) => [p.id, p]))
const mappedYear = new Map<number, Map<number, Summary>>()
for (const p of profiles)
  for (const [y, code] of p.maps) {
    const year = y || MODERN
    if (!mappedYear.has(year)) mappedYear.set(year, new Map())
    const index = mappedYear.get(year)!
    if (!index.has(code)) index.set(code, p)
  }
export const entity = (id?: string) => byId.get(id ?? '')
export const mapped = (year: number, code: number) =>
  mappedYear.get(year)?.get(code)
export const when = (d: DateMark) =>
  (d.precision === 'approximate' ? 'c. ' : '') + format(d.year)
export const span = (p: Summary) =>
  when(p.start) + ' – ' + (p.end ? when(p.end) : 'present')
// The same on a small card, where the era stands once if both dates share it.
export const brief = (p: Summary) => {
  const [a, b] = [p.start, p.end],
    era = (y: number) => (y < 0 ? ' BCE' : y < 1000 ? ' CE' : '')
  const say = (d: DateMark, name: string) =>
    (d.precision === 'approximate' ? 'c. ' : '') + Math.abs(d.year) + name
  if (!b) return say(a, era(a.year)) + ' – today'
  return (
    say(a, era(a.year) === era(b.year) ? '' : era(a.year)) +
    ' – ' +
    say(b, era(b.year))
  )
}
export const url = (id: string) => '#/profile/' + id
export const cityDate = (n: number) => (n ? format(n) : 'Modern · v5.1.2')
