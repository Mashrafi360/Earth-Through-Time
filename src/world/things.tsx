import { at, stops } from '../app/route'
import { inEra, told } from '../dates'
import data from './finds.json'

// The famous and important things people made, cut out of their pictures.
// research/finds.txt says which stand at which date and scripts/finds.mjs checks
// it.
export type Find = {
  id: string
  name: string
  date: string
  ratio: number
  // The way the globe turns when it opens.
  lon: number
  lat: number
}
const things = data.things as unknown as Record<
    string,
    [string, string, number, number, number, number]
  >,
  dates = data.dates as Record<string, string[]>
export function find(id: string): Find {
  const [name, date, w, h, lon, lat] = things[id]
  return { id, name: told(name), date: inEra(date), ratio: w / h, lon, lat }
}
export const allFinds = Object.keys(things)
export const findsAt = (year: number) => (dates[year] ?? []).map(find)
export const picture = (id: string) => '/finds/' + id + '.webp'
// The first map a thing stands beside, and the address that opens it there.
export const showing = (id: string) =>
  stops.find((y) => dates[y]?.includes(id))!
export const thingAt = (id: string, year = showing(id)) =>
  at(year) + '?thing=' + id

// Things of different shapes look the same size when they cover the same area.
export const fit = (ratio: number, box: number) => {
  const h = Math.min(box, (box * 0.84) / Math.sqrt(ratio)),
    w = Math.min(box * 1.08, h * ratio)
  return { width: w, height: w / ratio }
}
// One of them on its own, for covers and shelves. The words stand beside it.
export function Cut({ id, eager }: { id: string; eager?: boolean }) {
  const [, , w, h] = things[id],
    { width, height } = fit(w / h, 100)
  return (
    <img
      className="cutout"
      src={picture(id)}
      width={w}
      height={h}
      alt=""
      loading={eager ? undefined : 'lazy'}
      decoding="async"
      draggable={false}
      // In hundredths of the box it stands in, so each keeps its proportions.
      style={{ '--w': width, '--h': height } as React.CSSProperties}
    />
  )
}
