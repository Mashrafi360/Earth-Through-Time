import manifest from './manifest.json' with { type: 'json' }
import {
  categories,
  type Collection,
  type Source,
  type RecordEntry,
} from './history.ts'
export const source: Source = {
  id: 'cshapes-gw',
  version: '2.0',
  license: 'CC BY-NC-SA 4.0',
  url: 'https://icr.ethz.ch/data/cshapes/',
  method:
    'Gleditsch–Ward series including dependencies. The map samples legal boundaries on 1 January. Changes below 10,000 km², temporary occupations and unrecognized secessions may be omitted.',
  limitations:
    'Generalized outlines. Some dates are approximate. Names can be retrospective. Alternative claims and effective control are not comprehensively mapped.',
}
export const years = manifest.map((x) => x.year)
export const statuses = {
  independent: 'Independent state',
  colony: 'Colony',
  protectorate: 'Protectorate',
  occupied: 'Occupied territory',
  mandate: 'Mandate',
}
export type Position = [number, number]
export type Identity = {
  gwcode: number
  fid: number
  country_name: string
  status: keyof typeof statuses | 'external'
}
export type Territory = Identity & {
  external?: {
    key: string
    type: string
    note: string
    authority: string
    wiki?: string
  }
  owner: string
  start: string
  end: string
  b_def: number
  center: Position
  bounds: [number, number, number, number]
  area: number
  polygons: Position[][][]
}
export type Snapshot = {
  id: string
  date: string
  source: string
  version: string
  license: string
  precision: 'day' | 'year' | 'release'
  scope: string
  coverage: 'partial'
  rows: Territory[]
}
export function entry(year: number) {
  const item = manifest.find((m) => m.year === year)
  if (!item) throw Error('Unsupported snapshot')
  return item
}
function check(value: unknown): asserts value {
  if (!value) throw Error('Invalid CShapes record')
}
function dateValid(value: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    new Date(value).toISOString().slice(0, 10) === value
  )
}
function coordinate(p: Position) {
  return (
    p.length === 2 &&
    p.every(Number.isFinite) &&
    Math.abs(p[0]) <= 180 &&
    Math.abs(p[1]) <= 90
  )
}
export function validate(s: Snapshot, year: number) {
  check(
    s.date === year + '-01-01' &&
      s.id === 'gw-' + year &&
      s.precision === 'day' &&
      s.coverage === 'partial' &&
      s.scope?.includes('partial') &&
      s.rows.length === entry(year).count,
  )
  check(
    s.source === source.id &&
      s.license === source.license &&
      s.version === source.version,
  )
  const codes = new Set(s.rows.map((r) => String(r.gwcode)))
  check(
    codes.size === s.rows.length &&
      new Set(s.rows.map((r) => r.fid)).size === s.rows.length,
  )
  for (const r of s.rows) {
    check(
      [r.gwcode, r.fid].every((n) => Number.isSafeInteger(n) && n > 0) &&
        Object.hasOwn(statuses, r.status) &&
        r.country_name.trim() &&
        [0, 1].includes(r.b_def),
    )
    check(
      (r.owner === '0' || codes.has(r.owner)) &&
        dateValid(r.start) &&
        dateValid(r.end) &&
        r.start <= s.date &&
        s.date <= r.end,
    )
    check(
      r.polygons.length &&
        coordinate(r.center) &&
        r.bounds.length === 4 &&
        r.bounds.every(Number.isFinite) &&
        r.area > 0,
    )
    for (const poly of r.polygons) {
      check(poly.length)
      for (const ring of poly) {
        check(
          ring.length >= 4 &&
            ring[0][0] === ring.at(-1)![0] &&
            ring[0][1] === ring.at(-1)![1],
        )
        let area = 0
        for (let i = 0; i < ring.length; i++) {
          const pt = ring[i],
            prev = ring[i ? i - 1 : 0]
          check(coordinate(pt) && Math.abs(pt[0] - prev[0]) <= 180)
          area += prev[0] * pt[1] - prev[1] * pt[0]
        }
        check(Math.abs(area) > 0)
      }
    }
  }
  return s
}
export function collect(s: Snapshot): Collection {
  const year = Number(s.date.slice(0, 4))
  const period = {
    start: year,
    end: year,
    precision: 'exact' as const,
    note: s.date,
  }
  const geometryUri = '/history/' + entry(year).file
  const base: RecordEntry = {
    id: s.id,
    entity: 'GW series',
    category: categories[0],
    scope: s.scope,
    period,
    confidence: 'medium',
    context: source.limitations,
    citations: [{ source: s.source, locator: s.date }],
    related: [],
    content: {
      kind: 'snapshot',
      geometryUri,
      accuracy: 'Generalized',
      claims: [],
    },
  }
  const records = [
    base,
    ...s.rows.map((r): RecordEntry => ({
      ...base,
      id: s.id + '-' + r.fid,
      entity: 'GW ' + r.gwcode,
      scope: r.country_name,
      citations: [{ source: s.source, locator: 'fid ' + r.fid }],
      related: [{ id: s.id, relation: 'part of' }],
      content: {
        kind: 'boundary',
        geometryUri: geometryUri + '#' + r.fid,
        accuracy: r.b_def ? 'Generalized' : 'Partly undefined',
        claims: [],
      },
    })),
  ]
  return {
    sources: [source],
    records,
    coverage: records.map((r) => ({
      entity: r.entity,
      category: r.category,
      period,
      status: 'partial',
      records: [r.id],
      notes: r.context,
    })),
  }
}
