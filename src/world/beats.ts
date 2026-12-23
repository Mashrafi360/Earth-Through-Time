import { stops } from '../app/route'
import { onMap, type Moment } from '../time/moments'

// History as it plays: every map in order, and on each map its biggest events.
// A map without one still gets its turn.
export type Beat = { year: number; m?: Moment }
export const beats: Beat[] = stops.flatMap((year): Beat[] => {
  const told = onMap(year).filter((m) => !m.aside)
  return told.length ? told.map((m) => ({ year, m })) : [{ year }]
})
export const startOf = (year: number) => beats.findIndex((b) => b.year === year)
// How long each one stays once the globe has come to it, in milliseconds. A
// date and a title take about two seconds to read. The rest is for the map.
export const stay = (b: Beat) =>
  b.m ? 3900 : b.year === stops.at(-1) ? 4200 : 2600
