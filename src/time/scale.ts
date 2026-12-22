import { MODERN } from '../dates.ts'
// Recent centuries hold more records, so they get more room.
// The scale is logarithmic in years before 2060 and never reorders dates.
const END = 2060,
  SOFT = 260,
  FIRST = -3150,
  LAST = 2026
const raw = (y: number) => Math.log(1 + (END - y) / SOFT)
const a = raw(FIRST),
  b = raw(LAST)
export const place = (year: number) =>
  (a - raw(Math.max(FIRST, Math.min(LAST, year === MODERN ? LAST : year)))) /
  (a - b)
