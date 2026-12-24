import { MODERN, clio } from '../dates'
export const era = (y: number) => (y === MODERN ? '' : y < 0 ? 'BCE' : 'CE')
export const digits = (y: number) =>
  y === MODERN ? 'Today' : String(Math.abs(y))
export const say = (y: number) =>
  y === MODERN ? 'Today' : digits(y) + '\u00a0' + era(y)
// The same inside a sentence: “the map of today”, and “in 1650 CE” or “today”.
export const amid = (y: number) => (y === MODERN ? 'today' : say(y))
export const during = (y: number) => (y === MODERN ? 'today' : 'in ' + say(y))
// What each survey is, in one plain line.
export function survey(y: number) {
  if (y === MODERN)
    return {
      source: 'Natural Earth 5.1.1',
      note: 'Present-day map units, 2022 release.',
      url: 'https://www.naturalearthdata.com/',
    }
  if (clio.includes(y))
    return {
      source: 'Cliopatria',
      note: 'Estimated extents of selected polities. Bare ground means this source maps nothing there. It does not mean the land was empty.',
      url: 'https://github.com/Seshat-Global-History-Databank/cliopatria',
    }
  return {
    source: 'CShapes 2.0',
    note: 'Borders on 1 January. Hatched areas are dependencies, painted in the colour of their ruler. Coverage is partial.',
    url: 'https://icr.ethz.ch/data/cshapes/',
  }
}
