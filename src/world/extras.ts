import type { Cities } from '../library/records'
import { MODERN } from '../dates'
import type { Pin } from '../planet/overlay'
import keys from '../layers/keys.json'
export type Extra =
  'cities' | 'markets' | 'roman' | 'railroads' | 'roads' | 'ports' | 'plants'
type Feature = {
  id: string
  title: string
  p: [number, number]
  line?: [number, number][]
  year?: number
  detail?: string
  url?: string
}
export const extras: {
  id: Extra
  name: string
  text: string
  when: (y: number) => boolean
}[] = [
  {
    id: 'cities',
    name: 'Cities on record',
    text: 'Only places with evidence for this date',
    when: (y) => y !== MODERN,
  },
  {
    id: 'markets',
    name: 'Trading places',
    text: 'A few examples, not the whole network',
    when: (y) => [1000, 1200, 1500].includes(y),
  },
  {
    id: 'roman',
    name: 'Roman roads and aqueducts',
    text: 'Approximate courses, period overview',
    when: (y) => y >= -60 && y <= 300,
  },
  {
    id: 'railroads',
    name: 'Railways today',
    text: 'Generalised lines, Natural Earth',
    when: (y) => y === MODERN,
  },
  {
    id: 'roads',
    name: 'Major roads today',
    text: 'Generalised lines, Natural Earth',
    when: (y) => y === MODERN,
  },
  {
    id: 'ports',
    name: 'Ports today',
    text: 'Locations from Natural Earth',
    when: (y) => y === MODERN,
  },
  {
    id: 'plants',
    name: 'Power plants',
    text: 'A sample of locations with measured output',
    when: (y) => y === MODERN,
  },
]
const cache = new Map<string, Promise<Feature[]>>()
function pack(id: keyof typeof keys.packs) {
  let job = cache.get(id)
  if (!job) {
    job = fetch('/layers/' + keys.packs[id].file).then(async (r) => {
      if (!r.ok || !r.body) throw Error()
      return new Response(
        r.body.pipeThrough(new DecompressionStream('gzip')),
      ).json()
    })
    job.catch(() => cache.delete(id))
    cache.set(id, job)
  }
  return job
}
// Trading places on record for a date, with what is known about each.
export async function trading(year: number) {
  return (await pack('markets')).filter((f) => f.year === year)
}
// Layers that do not load are named, and never hold back the ones that do.
export async function collect(on: Set<Extra>, year: number, cities?: Cities) {
  const pins: Pin[] = [],
    lines: { points: [number, number][] }[] = [],
    missing: string[] = []
  for (const x of extras) {
    if (!on.has(x.id) || !x.when(year)) continue
    if (x.id === 'cities') {
      for (const [id, rows] of Object.entries(cities ?? {})) {
        const c = rows.find((r) => r.year === year)
        if (c)
          pins.push({
            id: 'city/' + id,
            at: c.point,
            label: c.name,
            kind: c.capital ? 'capital' : 'city',
          })
      }
      continue
    }
    let rows: Feature[]
    try {
      rows =
        x.id === 'roman'
          ? [
              ...(await pack('ancientRoads' as never)),
              ...(await pack('waterways' as never)),
            ]
          : x.id === 'markets'
            ? await trading(year)
            : await pack(x.id as never)
    } catch {
      missing.push(x.name)
      continue
    }
    for (const f of rows)
      // A place can be both a city on record and a trading place.
      if (pins.some((p) => p.label === f.title)) continue
      else if (f.line) lines.push({ points: f.line })
      else
        pins.push({
          id: x.id + '/' + f.id,
          at: f.p,
          label: f.title,
          kind: 'city',
        })
  }
  return { pins, lines, missing }
}
