import places from './places.json'
import metrics from './metrics.json'
import cross from './crosswalk.json'
import { profiles } from '../library/records'
export { metrics }
export type Metric = (typeof metrics)[number]
export type Row = Record<string, string>
export type Pack = {
  id: string
  definition: string
  provider: string
  rows: Record<string, Row>
}
export const geo: Record<string, string[]> = places
export const country: Record<string, string> = cross
export const subject = (k: string) => profiles.find((p) => country[p.id] === k)
export const reconstructed = (id?: string) =>
  id === 'HIST.POP' || id === 'MPD.PC'
export const valid = (k: string, y: number, id?: string) =>
  reconstructed(id) || y >= (subject(k)?.start.year ?? -10000)
export const path = (m: string, k = 'WLD', year?: number) =>
  '#/numbers/' + m + '/' + k + '/' + (year ?? '')
export const number = (v: string | number) =>
  Number(v).toLocaleString('en-US', { maximumSignificantDigits: 5 })
export function readValue(row: Row, y?: number) {
  const actual = y ?? Number(Object.keys(row).at(-1))
  return row[actual] === undefined
    ? undefined
    : { year: actual, value: row[actual] }
}
const cache = new Map<string, Pack>()
export async function load(m: Metric, signal: AbortSignal) {
  const hit = cache.get(m.file)
  if (hit) return hit
  const res = await fetch('/series/' + m.file, { signal })
  if (!res.ok || !res.body) throw Error()
  const d: Pack = await new Response(
    res.body.pipeThrough(new DecompressionStream('gzip')),
  ).json()
  if (d.id !== m.id || !d.definition || m.scope.some((k) => !d.rows[k]))
    throw Error()
  cache.set(m.file, d)
  if (cache.size > 4) cache.delete(cache.keys().next().value!)
  return d
}
