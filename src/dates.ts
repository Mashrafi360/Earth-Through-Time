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
export const timeline = [...clio, ...years].sort((a, b) => a - b)
export const today = new Date().getUTCFullYear()
export const format = (n: number) =>
  Math.abs(n) + (n < 0 ? '\u00a0BCE' : '\u00a0CE')
// Every year after 1 BCE carries CE, and a range carries it once, at its end.
// Dates from museums and archives are stored as printed and gain only the era
// here: “c. 1570–75” reads “c. 1570–75 CE”. A hard space keeps the two together.
export const inEra = (text: string) =>
  text
    .split('; ')
    .map((part) => {
      const words = part
          .replace(/^(\d{4}(?:–\d{2,4})?) model$/, 'Model of $1')
          .replace(/^(\d{4}(?:–\d{2,4})?) type$/, 'Type of $1')
          .replace(/^(\d+th century) design$/, 'Design of the $1')
          .replace(/– (?=\d)/g, '–')
          .replace(/ {2,}/g, ' '),
        last = [
          ...words.matchAll(
            /\d{1,2}(?:st|nd|rd|th)[- ]centur(?:y|ies)|\b\d{3,4}s?(?:–\d{1,4}s?)?(?!\d)/g,
          ),
        ].at(-1)
      if (!last) return words
      const end = last.index + last[0].length
      return /^\sB?CE\b/.test(words.slice(end))
        ? words
        : words.slice(0, end) + '\u00a0CE' + words.slice(end)
    })
    .join('; ')
// The same for sentences, where every year from 1000 on is found by its four
// digits: “between 1810 and 1825” becomes “between 1810 and 1825 CE”. Earlier
// years carry their era in the text itself.
export const told = (text: string) =>
  text
    .replace(
      /(^|[^\w,.–\-/])((?:1\d{3}|20[0-2]\d)s?(?:[–-]\d{2,4}s?)?)\b(?![,.]?\d|[–-]|\sB?CE\b| (?:to|and|or) (?:the |c\. |about )?\d{3,4}s?\b| (?:years|people|km|m)\b)/g,
      '$1$2\u00a0CE',
    )
    .replace(/(\((?:c\. )?\d{3}[–-]\d{3,4}s?)\)/g, '$1\u00a0CE)')
export const ordinal = (year: number) => (year > 0 ? year - 1 : year)
export function parseYear(text: string) {
  const match = /^\s*(\d{1,5})\s*(BCE|CE)?\s*$/i.exec(text)
  if (!match) return
  const year = Number(match[1]) * (match[2]?.toUpperCase() === 'BCE' ? -1 : 1)
  if (year && year >= -10000 && year <= today) return year
}
export function resolve(year: number) {
  if (year === MODERN || clio.includes(year)) return year
  if (year < years[0] || year > years.at(-1)!) return
  return years.reduce((a, b) =>
    Math.abs(year - b) < Math.abs(year - a) ? b : a,
  )
}
// A date that stands alone begins with a capital, “About 1648 CE”. Inside a
// sentence it does not. The short “c.” stays small in both.
export const alone = (date: string) =>
  date.replace(/^[a-z](?!\.)/, (c) => c.toUpperCase())
export const within = (date: string) =>
  date.replace(
    /^(?:About|After|Around|Before|Between|Early|Late|Mid|Possibly|Probably|Shortly|Surviving|Undated)\b/,
    (w) => w.toLowerCase(),
  )
