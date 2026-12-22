import { useEffect, useState } from 'react'
export type Shapes = Record<
  string,
  { w: number; h: number; km: number; dates: Record<string, [string, number]> }
>
let wait: Promise<Shapes> | undefined, data: Shapes | undefined
export const loadShapes = () =>
  (wait ??= fetch('/library/shapes.json')
    .then((r) => {
      if (!r.ok) throw Error()
      return r.json()
    })
    .then((v) => (data = v))
    .catch((e) => {
      wait = undefined
      throw e
    }))
// Outlines are decoration with a text label beside them, so failure is quiet.
export function useShapes() {
  const [value, set] = useState(data)
  useEffect(() => {
    let on = true
    loadShapes()
      .then((v) => on && set(v))
      .catch(() => {})
    return () => {
      on = false
    }
  }, [])
  return value
}
