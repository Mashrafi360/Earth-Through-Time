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
  (d.precision === 'approximate' ? 'c.\u00a0' : '') + format(d.year)
// The era stands once if both dates share it.
export const span = (p: Summary) => {
  const from = when(p.start)
  if (!p.end) return from + ' – today'
  const to = when(p.end),
    era = to.slice(to.lastIndexOf('\u00a0'))
  return (from.endsWith(era) ? from.slice(0, -era.length) : from) + ' – ' + to
}
// A name as it stands inside a sentence.
export const inline = (name: string) =>
  /(Empire|dynasty|kingdom|Caliphate|Sultanate|Union|Federation|Alliance|States|civilization|centres|builders|Cholas)$|^(Kingdom|Republic|Commonwealth|People’s Republic) /.test(
    name,
  )
    ? 'the ' + name
    : name
export const url = (id: string) => '#/profile/' + id
export const cityDate = (n: number) => (n ? format(n) : 'Modern · v5.1.2')
