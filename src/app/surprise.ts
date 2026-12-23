import { MODERN } from '../dates'
import { profiles } from '../library/records'
import { link, moment, moments } from '../time/moments'
import { allFinds, thingAt } from '../world/things'
import { at } from './route'
import { opened, type Key } from './opened'

// Every event, object and civilization that can turn up.
const doors: Key[][] = [
  moments.map((m): Key => `event/${m.id}`),
  allFinds.map((id): Key => `thing/${id}`),
  profiles.map((p): Key => `people/${p.id}`),
]
const all = new Set(doors.flat())
export const known = (key: string): key is Key => all.has(key as Key)
export const total = all.size
export const isToday = (day?: number[]) => {
  const now = new Date()
  return day?.[0] === now.getMonth() + 1 && day[1] === now.getDate()
}
const any = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)]
let last: Key | undefined,
  greeted = false
// The address of something this reader has not opened yet, while there is any
// left. If a turning point fell on this day, the first roll of a visit shows it.
export function surprise() {
  const seen = opened(),
    fresh = doors
      .map((l) => l.filter((k) => !seen.has(k) && k !== last))
      .filter((l) => l.length),
    today = greeted ? undefined : moments.find((m) => isToday(m.day))
  greeted = true
  last = today ? `event/${today.id}` : any(any(fresh.length ? fresh : doors))
  return '#/surprise/' + last
}
// Where it stands on the globe. Three peoples are on none of the maps.
export function onGlobe(kind: string, id: string) {
  if (kind === 'event') return link(moment(id)!)
  if (kind === 'thing') return thingAt(id)
  const maps = profiles.find((p) => p.id === id)!.maps
  if (!maps.length) return
  // The map in the middle of its life usually shows it best.
  const [y, code] = maps[Math.floor(maps.length / 2)]
  return at(y || MODERN, code)
}
