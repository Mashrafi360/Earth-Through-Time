import { useEffect, useState } from 'react'
export type Size = [
  id: string,
  year: number,
  w: number,
  h: number,
  km: number,
  d: string,
]
let cache: Promise<Size[]> | undefined
const load = () =>
  (cache ??= fetch('/library/sizes.json')
    .then((r) => {
      if (!r.ok) throw Error()
      return r.json() as Promise<Size[]>
    })
    .catch((e) => {
      cache = undefined
      throw e
    }))
// Largest mapped outlines, all at one scale of four kilometres to the unit.
export function useSizes() {
  const [rows, set] = useState<Size[]>()
  useEffect(() => {
    let on = true
    load()
      .then((r) => on && set(r))
      .catch(() => on && set([]))
    return () => {
      on = false
    }
  }, [])
  return rows
}
