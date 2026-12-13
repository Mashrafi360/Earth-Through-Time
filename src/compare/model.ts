import { MODERN, format, today } from '../dates.ts'
import { clamp, wrap, type Camera } from '../camera.ts'
export type Options = Record<string, string>
export type Change = (updates: Options, replace?: boolean) => void
export const href = (tab: string, o: Options = {}) =>
  '#/compare?' + new URLSearchParams({ ...o, tab })
export const label = (y: number) => (y === MODERN ? 'Modern' : format(y))
export function yearOf(raw: string, fallback: number) {
  const n = Number(raw)
  return Number.isInteger(n) &&
    n !== 0 &&
    (n === MODERN || (n >= -10000 && n <= today))
    ? n
    : fallback
}
export function camera(raw: string): Camera {
  const a = raw?.split(',').map(Number)
  return a?.length === 3 && a.every(Number.isFinite)
    ? { lon: wrap(a[0]), lat: clamp(a[1], -90, 90), zoom: clamp(a[2], 1, 6) }
    : { lon: 21, lat: 44, zoom: 5 }
}
export const encode = (c: Camera) =>
  [c.lon, c.lat, c.zoom].map((n) => +n.toFixed(4)).join(',')
export function difference(a?: number, b?: number) {
  if (
    a === undefined ||
    b === undefined ||
    !Number.isFinite(a) ||
    !Number.isFinite(b)
  )
    return
  return {
    delta: b - a,
    percent: a > 0 && b >= 0 ? ((b - a) / a) * 100 : undefined,
  }
}
export const stories = [
  [
    'maps',
    'Europe after the First World War',
    '1914 → 1925',
    'Borders and labels change between two January snapshots. Look around Vienna and the Adriatic.',
    { x: '1914', y: '1925' },
  ],
  [
    'photos',
    'A city crosses the river',
    'Shanghai · 1984 → 2019',
    'Trace the spread of built-up land east of the Huangpu.',
    { pair: 'shanghai' },
  ],
  [
    'places',
    'One city, many names',
    'Byzantium → Istanbul',
    'Look for the shifts in capital status across separate records.',
    { place: 'istanbul' },
  ],
  [
    'stats',
    'Getting connected',
    'India · 2000 → 2019',
    'Compare the share of people using the internet.',
    { m: 'IT.NET.USER.ZS', a: 'IND', b: 'IND', x: '2000', y: '2019' },
  ],
  [
    'societies',
    'Two medieval powers',
    'Mali and the Khmer Empire',
    'Explore how trade, water and political power shaped two societies.',
    { a: 'mali', b: 'khmer' },
  ],
  [
    'empires',
    'An empire transformed',
    'Ottoman Empire',
    'Follow the late mapped years and the political transformation that followed.',
    { a: 'ottoman' },
  ],
  [
    'photos',
    'A vanishing shoreline',
    'Central Asia · 2000 → 2018',
    'Find the eastern basin of the Aral Sea.',
    { pair: 'aral-sea' },
  ],
  [
    'maps',
    'Growing populations',
    'South Asia · 1960 → 2019',
    'Compare reported national totals on modern reference areas.',
    { x: '1960', y: '2019', layer: 'SP.POP.TOTL', c: '80,22,4' },
  ],
  [
    'societies',
    'Rivers and settlement',
    'Egypt and the Classic Maya',
    'Explore two ancient societies through their material culture.',
    { a: 'egypt', b: 'maya' },
  ],
  [
    'stats',
    'The urban share',
    'Ghana and Mexico · 2019',
    'National definitions of urban areas differ. Inspect each trend before comparing.',
    { a: 'GHA', b: 'MEX', m: 'SP.URB.TOTL.IN.ZS', x: '2019', y: '2019' },
  ],
] as [string, string, string, string, Options][]
