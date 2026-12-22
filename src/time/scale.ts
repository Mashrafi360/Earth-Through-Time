import { MODERN } from '../dates.ts'
// Recent centuries hold more surveys and more records, so they get more room.
// The scale is logarithmic in years before 2060 and never reorders dates.
const END = 2060,
  SOFT = 260,
  FIRST = -3150,
  LAST = 2026
const raw = (y: number) => Math.log(1 + (END - y) / SOFT)
const a = raw(FIRST),
  b = raw(LAST)
export const range = [FIRST, LAST]
export const place = (year: number) =>
  (a - raw(Math.max(FIRST, Math.min(LAST, year === MODERN ? LAST : year)))) /
  (a - b)
export const yearAt = (t: number) =>
  END - SOFT * (Math.exp(a - Math.max(0, Math.min(1, t)) * (a - b)) - 1)
export type Lane<T> = T & { lane: number }
// Pack lifespans into as few rows as possible without letting any two touch.
export function pack<T extends { from: number; to: number }>(
  items: T[],
  gap = 0.012,
) {
  const ends: number[] = []
  const placed = items
    .toSorted((x, y) => x.from - y.from || y.to - x.to)
    .map((i) => {
      let lane = ends.findIndex((e) => e + gap < place(i.from))
      if (lane < 0) lane = ends.length
      ends[lane] = place(i.to)
      return { ...i, lane }
    })
  return { placed, lanes: ends.length }
}
