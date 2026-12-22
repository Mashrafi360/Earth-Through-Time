import { useEffect, useState } from 'react'
import { mapOf } from '../app/director'
import { at } from '../app/route'
import index from './moments.json'
import list from './tours.json'

// The turning points that shaped the world. Titles and places load with the
// map. The longer text waits until someone opens one.
export type Moment = {
  id: string
  year: number
  about?: boolean
  title: string
  place: string
  at: [number, number]
  of: string[]
  art?: string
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
export const when = (m: { year: number; about?: boolean }) =>
  (m.about ? 'about ' : '') +
  (m.year < 0 ? -m.year + ' BCE' : m.year < 1000 ? m.year + ' CE' : m.year)
export const link = (m: Moment, on?: string) =>
  at(mapOf(m.year)) + '?event=' + m.id + (on ? '&tour=' + on : '')
let job: Promise<Words> | undefined
export function useWords() {
  const [state, set] = useState<{ words?: Words; failed?: boolean }>({}),
    [n, retry] = useState(0)
  useEffect(() => {
    let live = true
    job ??= import('./moment-text.json').then((m) => m.default as Words)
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
