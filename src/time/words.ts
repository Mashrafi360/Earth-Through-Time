import { MODERN, ancient, clio, regional } from '../dates'
export const era = (y: number) => (y === MODERN ? '' : y < 0 ? 'BCE' : 'CE')
export const digits = (y: number) =>
  y === MODERN ? 'Today' : String(Math.abs(y))
export const say = (y: number) =>
  y === MODERN ? 'Today' : digits(y) + ' ' + era(y)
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
  if (ancient.includes(y))
    return {
      source: 'Ancient World Mapping Center',
      note: 'This survey maps the Roman Empire only. Every other society of the time is missing here.',
      url: 'https://awmc.unc.edu/',
    }
  if (regional.includes(y))
    return {
      source: 'CShapes Europe',
      note: 'This survey covers selected states in Europe only.',
      url: 'https://icr.ethz.ch/data/cshapes/',
    }
  return {
    source: 'CShapes 2.0',
    note: 'Borders on 1 January. Hatched areas are dependencies, painted in the colour of their ruler. Coverage is partial.',
    url: 'https://icr.ethz.ch/data/cshapes/',
  }
}
