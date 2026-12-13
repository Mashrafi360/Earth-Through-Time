import { years } from './data/political.ts'
export const MODERN = 10001
import packs from './library/maps.json' with { type: 'json' }
export const clio = packs
  .filter((p) => p.source === 'clio')
  .map((p) => Number(p.id.slice(5)))
// Settlement evidence can coexist with an independently dated political survey.
export const settlementYears = [
  -500, 1, 100, 500, 900, 1000, 1200, 1250, 1350, 1400, 1450, 1500, 1550, 1650,
  1700, 1800,
]
export const regional = [1816, 1835, 1850, 1863, 1875, 1885]
export const ancient = [-60, 117, 200]
export const timeline = [...ancient, ...clio, ...regional, ...years].sort(
  (a, b) => a - b,
)
export const today = new Date().getUTCFullYear()
export const format = (n: number) => Math.abs(n) + (n < 0 ? ' BCE' : ' CE')
export const ordinal = (year: number) => (year > 0 ? year - 1 : year)
export function parseYear(text: string) {
  const match = /^\s*(\d{1,5})\s*(BCE|CE)?\s*$/i.exec(text)
  if (!match) return
  const year = Number(match[1]) * (match[2]?.toUpperCase() === 'BCE' ? -1 : 1)
  if (year && year >= -10000 && year <= today) return year
}
export function resolve(year: number) {
  if (
    year === MODERN ||
    clio.includes(year) ||
    ancient.includes(year) ||
    regional.includes(year)
  )
    return year
  if (year < years[0] || year > years.at(-1)!) return
  return years.reduce((a, b) =>
    Math.abs(year - b) < Math.abs(year - a) ? b : a,
  )
}
