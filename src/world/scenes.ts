import data from './finds.json'
import { find, type Find } from './things'

// One famous object for each of the seven ages, then seven others. The list is
// written in research/finds.txt and checked by scripts/finds.mjs.
export type Scene = Omit<Find, 'lon' | 'lat'> & {
  year: number
  place: string
  // Where it was made or found.
  lon: number
  lat: number
  // Which half of the page it stands on.
  side: number
  flies: boolean
}
export const scenes: Scene[] = (
  data.opening as [number, string, string, number, number, number, number][]
).map(([year, id, place, lon, lat, side, air]) => ({
  ...find(id),
  year,
  place,
  lon,
  lat,
  side,
  flies: !!air,
}))
export const large = (id: string) => '/finds/large/' + id + '.webp'
