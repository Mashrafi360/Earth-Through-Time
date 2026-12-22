import { profiles } from '../library/records'
import { MODERN } from '../dates'
import { link, moments } from '../time/moments'
import { allFinds, thingAt } from '../world/things'
import { at, visit } from './route'
import { opened, type Key } from './opened'

// Every event, society and object that can open on the globe.
type Door = { key: Key; href: string }
const doors: Door[][] = [
  moments.map((m) => ({ key: `event/${m.id}`, href: link(m) })),
  allFinds.map((id) => ({ key: `thing/${id}`, href: thingAt(id) })),
  profiles
    .filter((p) => p.maps.length)
    .map((p) => {
      // The map in the middle of its life usually shows it best.
      const [y, code] = p.maps[Math.floor(p.maps.length / 2)]
      return { key: `people/${p.id}`, href: at(y || MODERN, code) }
    }),
]
export const total = moments.length + allFinds.length + profiles.length
const any = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)]
let last: Key | undefined
// Something this reader has not opened yet, while there is any left.
export function surprise() {
  const seen = opened(),
    fresh = doors
      .map((l) => l.filter((d) => !seen.has(d.key) && d.key !== last))
      .filter((l) => l.length),
    next = any(any(fresh.length ? fresh : doors))
  last = next.key
  visit(next.href)
}
