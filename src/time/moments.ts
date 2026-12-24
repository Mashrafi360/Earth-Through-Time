import { useEffect, useState } from 'react'
import { mapOf } from '../app/director'
import { at } from '../app/route'
import { format, told, alone } from '../dates'
import index from './moments.json'
import list from './tours.json'

// The turning points that shaped the world. Titles and places load with the
// map. The longer text waits until someone opens one.
export type Moment = {
  id: string
  year: number
  about?: boolean
  // The month and the day, where the sources agree on them.
  day?: number[]
  title: string
  place: string
  at: [number, number]
  of: string[]
  art?: string
  // Left out while history plays, because its map has enough to tell.
  aside?: boolean
  // Stands beside its map in place of the first event there.
  lead?: boolean
}
export type Tour = (typeof list)[number]
type Words = Record<string, { what: string; why: string; refs: string[] }>
export const moments = index as Moment[]
export const tours: Tour[] = list
const byId = new Map(moments.map((m) => [m.id, m]))
export const moment = (id?: string | null) => byId.get(id ?? '')
export const tour = (id?: string | null) => tours.find((t) => t.id === id)
// Every moment belongs to the one survey that lies closest to it.
const bySurvey = new Map<number, Moment[]>()
for (const m of moments) {
  const y = mapOf(m.year)
  bySurvey.set(y, [...(bySurvey.get(y) ?? []), m])
}
export const onMap = (year: number) => bySurvey.get(year) ?? []
const months =
  'January February March April May June July August September October November December'.split(
    ' ',
  )
type Dated = Pick<Moment, 'year' | 'about' | 'day'>
const dated = (m: Dated, short?: boolean) => {
  const [month, day] = m.day ?? [],
    name = month && months[month - 1]
  return (
    (m.about ? 'about ' : '') +
    (day ? day + ' ' : '') +
    (name ? (short && name.length > 4 ? name.slice(0, 3) : name) + ' ' : '') +
    format(m.year)
  )
}
// As exact as the sources allow: 29 May 1453, October 1347, about 1450.
export const when = (m: Dated) => dated(m)
// The same with a short month, for narrow columns.
export const brief = (m: Dated) => alone(dated(m, true))
export const link = (m: Moment, on?: string) =>
  at(mapOf(m.year)) + '?event=' + m.id + (on ? '&tour=' + on : '')
// The page that tells it in full.
export const page = (m: Moment) => '#/event/' + m.id
let job: Promise<Words> | undefined
export function useWords() {
  const [state, set] = useState<{ words?: Words; failed?: boolean }>({}),
    [n, retry] = useState(0)
  useEffect(() => {
    let live = true
    job ??= import('./moment-text.json').then((m) =>
      Object.fromEntries(
        Object.entries(m.default as Words).map(([id, w]) => [
          id,
          { ...w, what: told(w.what), why: told(w.why) },
        ]),
      ),
    )
    job.then(
      (words) => live && set({ words }),
      () => {
        job = undefined
        if (live) set({ failed: true })
      },
    )
    return () => {
      live = false
    }
  }, [n])
  return {
    ...state,
    retry: () => {
      set({})
      retry(n + 1)
    },
  }
}
