import type { Status } from '../data/history.ts'

export const entityTypes = [
  'Modern country',
  'Historical country',
  'Empire',
  'Kingdom',
  'Sultanate',
  'Republic',
  'Historical state',
  'City-state',
  'Civilization',
  'Archaeological culture',
  'Colony',
  'Protectorate',
  'Historical region',
  'Modern city',
  'Historical city',
  'Historical capital',
] as const
export type EntityType = (typeof entityTypes)[number]
export type DateMark = {
  year: number
  precision: 'year' | 'approximate' | 'uncertain'
}
export type NamedPeriod = {
  name: string
  start?: DateMark
  end?: DateMark
  refs: string[]
  note?: string
  language?: string
  usage?: 'native' | 'historical' | 'editorial' | 'disputed' | 'source'
}
export type GeographicLink = {
  provider: string
  key: string
  date: number | string
}
export type EntityIdentity = {
  id: string
  name: string
  type: EntityType
  start?: DateMark
  end?: DateMark
  aliases?: string[]
  names?: NamedPeriod[]
  periods?: NamedPeriod[]
  governments?: NamedPeriod[]
  geography?: GeographicLink[]
  coverage?: Partial<
    Record<
      | 'identity'
      | 'boundaries'
      | 'events'
      | 'government'
      | 'media'
      | 'relationships'
      | 'profile',
      Status
    >
  >
  uncertainty?: string
  reviewed?: string
}
export function validYear(mark: DateMark) {
  return (
    Number.isInteger(mark?.year) &&
    mark.year !== 0 &&
    ['approximate', 'uncertain', 'year'].includes(mark.precision)
  )
}
export function compatiblePeriod(
  from: number,
  to: number,
  record: NamedPeriod,
) {
  if (
    (record.start && !validYear(record.start)) ||
    (record.end && !validYear(record.end))
  )
    return false
  const lo = record.start?.year ?? from,
    hi = record.end?.year ?? to
  return lo >= from && hi <= to && lo <= hi
}
export function labelAt(
  identity: EntityIdentity,
  y: number,
  language?: string,
) {
  const names = identity.names?.filter(
    (n) =>
      n.usage !== 'source' &&
      n.usage !== 'disputed' &&
      (!n.start || n.start.year <= y) &&
      (!n.end || y <= n.end.year),
  )
  return (
    names?.find((n) => n.language === language)?.name ??
    names?.find((n) => !n.language)?.name ??
    identity.name
  )
}
