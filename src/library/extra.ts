import maps from './maps.json'
import type unitsData from './units.json'
import type { Snapshot, Territory } from '../data/political'
import { clio, MODERN, regional, ancient, format } from '../dates'
let indexes: Map<string, number> | undefined
export function extra(y: number) {
  return maps.find(
    (m) =>
      m.id ===
      (y === MODERN
        ? 'modern'
        : clio.includes(y)
          ? 'clio-' + y
          : ancient.includes(y)
            ? 'awmc-' + y
            : 'europe-' + y),
  )
}
export function caption(y: number) {
  return y === MODERN
    ? 'Modern · NE 5.1.1'
    : clio.includes(y)
      ? format(y) + ' · Cliopatria estimates'
      : ancient.includes(y)
        ? format(y) + ' · AWMC estimate'
        : regional.includes(y)
          ? y + ' · Europe subset'
          : '1 Jan ' + y + ' · Partial coverage'
}
type Row = Pick<Territory, 'bounds' | 'center' | 'polygons' | 'area'> & {
  key: string
  label: string
  type: string
  note: string
  authority: string
  uncertain: boolean
}
export function adapt(
  pack: { id: string; source: string; rows: Row[] },
  year: number,
  units: typeof unitsData,
): Snapshot {
  const item = extra(year)!
  const modern = year === MODERN
  if (
    pack.id !== item.id ||
    pack.source !== item.source ||
    pack.rows.length !== item.count
  )
    throw Error('Invalid map')
  const indexByKey = (indexes ??= new Map(
    units.map(([map, k], i) => [map + '/' + k, i]),
  ))
  return {
    id: item.id,
    date: modern ? '2022-05-12' : String(year),
    precision: modern ? 'release' : 'year',
    coverage: 'partial',
    scope:
      item.source === 'clio'
        ? 'Selected historical extents'
        : item.source === 'awmc'
          ? 'Roman extent'
          : modern
            ? 'Global reference'
            : 'Selected European territories',
    source: item.source,
    version:
      item.source === 'clio'
        ? '04b4e06'
        : item.source === 'awmc'
          ? 'AWMC'
          : modern
            ? '5.1.1'
            : 'annual',
    license:
      item.source === 'clio'
        ? 'CC BY 4.0'
        : item.source === 'awmc'
          ? 'ODbL 1.0'
          : modern
            ? 'Public domain'
            : 'CC BY-NC-SA 4.0',
    rows: pack.rows.map((r) => {
      const index = indexByKey.get(item.id + '/' + r.key) ?? -1
      if (index < 0 || !r.polygons.length || !r.label)
        throw Error('Invalid territory')
      // These keys only address the Canvas selection within this build.
      return {
        ...r,
        external: r,
        gwcode: 20000 + index,
        fid: index,
        country_name: r.label,
        status: 'external',
        owner: '0',
        b_def: r.uncertain ? 0 : 1,
        start: '',
        end: '',
      }
    }),
  }
}
