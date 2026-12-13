import groups from './groups.json'
import {
  metrics,
  load,
  geo,
  subject,
  type Metric,
  type Row,
} from '../studies/model'
import { loadMap } from '../useAtlas'
import { MODERN } from '../dates'
import type { Snapshot } from '../data/political'
import keys from './keys.json'
export const dates = keys.events
const { packs } = keys
const custom: Record<string, string> = {
  ancientRoads: 'Roman roads · period overview',
  waterways: 'Roman aqueducts · period overview',
  density: 'Population density · modern areas',
  markets: 'Historic trading centres',
  ports: 'Port locations',
  roads: 'Major roads',
  railroads: 'Major railways',
  plants: 'Electricity generated · plant locations',
  events: 'Historical events',
}
export const titles: Record<string, string> = {
  ...Object.fromEntries(metrics.map((m) => [m.id, m.name])),
  ...custom,
}
const family = (id: string) => groups[id as keyof typeof groups]
export function options(id: string) {
  const group = family(id)
  const keys = Object.keys(titles)
  // Cities also links to the two population series on urbanization.
  if (group === 5) return ['SP.URB.GROW', 'SP.URB.TOTL', 'SP.URB.TOTL.IN.ZS']
  return keys.filter((k) => family(k) === group)
}
export const palette = ['#fff2c1', '#e6b557', '#99b98a', '#34958a', '#153f54']
export type Feature = {
  id: string
  title: string
  detail: string
  p: [number, number]
  line?: number[][]
  year?: number
  value?: number
  credit?: string
  entity?: string
  url?: string
}
export type Layer = {
  features: Feature[]
  year?: number
  caption: string
  source: string
  credit: string
  unit: string
  note: string
  metric?: Metric
  rows?: Record<string, Row>
  snapshot?: Snapshot
  cuts?: number[]
}
const cache = new Map<string, unknown>()
async function file<T>(id: keyof typeof packs, signal: AbortSignal) {
  if (cache.has(id)) return cache.get(id) as T
  const info = packs[id],
    r = await fetch('/layers/' + info.file, { signal })
  if (!r.ok || !r.body) throw Error()
  const bytes = await r.arrayBuffer()
  if (crypto.subtle) {
    const hash = Array.from(
      new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
      (b) => b.toString(16).padStart(2, '0'),
    ).join('')
    if (hash !== info.sha256) throw Error('Layer mismatch')
  }
  const d = await new Response(
    new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),
  ).json()
  if (Object.keys(d).length !== info.count) throw Error()
  if (!signal.aborted) {
    cache.set(id, d)
    if (cache.size > 3) cache.delete(cache.keys().next().value!)
  }
  return d as T
}
export const isArea = (id: string) =>
  id === 'density' || metrics.some((m) => m.id === id)
export function observation(id: string, requested?: number) {
  if (requested && requested !== MODERN) return requested
  return id === 'density'
    ? 2023
    : id === 'plants'
      ? 2019
      : metrics.find((m) => m.id === id)?.end
}
export async function getLayer(
  id: string,
  year: number | undefined,
  signal: AbortSignal,
): Promise<Layer> {
  const original = packs[id as keyof typeof packs]
  if (!isArea(id)) {
    const plant = id === 'plants',
      event = id === 'events'
    const roman = id === 'ancientRoads' || id === 'waterways'
    const eligible =
      id === 'markets'
        ? [1000, 1200, 1500].includes(year ?? 0)
        : roman
          ? year === 117 || year === 200
          : plant
            ? year === 2019
            : event
              ? dates.includes(year ?? 0)
              : !year
    const pack = eligible
      ? await file<Feature[]>(id as keyof typeof packs, signal)
      : []
    const features =
      event || id === 'markets' ? pack.filter((f) => f.year === year) : pack
    return {
      features,
      year,
      unit: plant ? 'GWh' : '',
      caption:
        id === 'markets'
          ? 'Period examples · city anchors'
          : roman
            ? 'Roman period · approximate'
            : plant
              ? 'US reports only'
              : event
                ? 'Approximate city locations'
                : 'Modern reference only',
      note:
        id === 'markets'
          ? 'Modern city points locate historical trade centres. Years are viewing anchors within broader periods. No route paths inferred.'
          : roman
            ? 'Period composite shown at both Roman Empire snapshots. Dates of individual sections are unknown. No claim of simultaneous use. Barrington Atlas · ODbL.'
            : event
              ? 'City anchors on modern relief. Individual events only.'
              : plant
                ? 'This edition contains only US plants reporting positive generation for 2019. Output differs from capacity. Locations are approximate.'
                : 'Generalized cartography. No operating status or historical date is inferred.',
      source: original.source,
      credit: original.edition + ' · ' + original.license,
    }
  }
  const m = metrics.find((x) => x.id === id)
  const density = id === 'density'
  const meta = {
    year,
    unit: m?.unit ?? 'people/km²',
    metric: m,
    source:
      m?.source ?? 'https://ourworldindata.org/grapher/population-density',
    credit: density
      ? 'OWID · HYDE, Gapminder, UN WPP, FAO · 2024 · mixed licenses including CC BY-NC-SA 3.0 IGO'
      : (id === 'MPD.PC'
          ? 'Maddison via OWID'
          : id === 'HIST.POP'
            ? 'HYDE and Gapminder via OWID'
            : id === 'OWID.CO2'
              ? 'Global Carbon Budget via OWID'
              : 'World Bank WDI') +
        ' · ' +
        m?.release +
        ' · CC BY 4.0',
    caption: 'Modern areas · NE 5.1.1',
    note: density
      ? 'Reconstructed national averages in modern geography. No local distribution.'
      : 'Reporting areas may differ from mapped boundaries.',
  }
  if (!year || year < (m?.start ?? -10000) || year > (m?.end ?? 2023))
    return { ...meta, features: [] }
  const d = m ? await load(m, signal) : undefined
  const rows = d?.rows ?? (await file<Record<string, Row>>('density', signal))
  if (signal.aborted) throw Error()
  if (!Object.values(rows).some((r) => r[year] !== undefined))
    return { ...meta, features: [] }
  const snapshot = await loadMap(MODERN, signal)
  const features = snapshot.rows.map((r) => {
    const code = r.external!.key
    const raw = geo[code]?.[1] !== 'Aggregate' ? rows[code]?.[year] : undefined
    const profile = subject(code)
    return {
      id: code,
      title: r.country_name,
      p: r.center,
      value: raw === undefined ? undefined : +raw,
      detail: r.b_def
        ? 'Modern reference unit'
        : 'Flagged boundary · claims differ',
      entity: profile && profile.start.year <= year ? profile.id : undefined,
    }
  })
  return {
    ...meta,
    rows,
    snapshot,
    features,
    cuts: keys.cuts[id as keyof typeof keys.cuts],
    note: d ? d.definition + ' ' + meta.note : meta.note,
    credit: meta.credit + (d ? ' · ' + d.provider : ''),
  }
}
