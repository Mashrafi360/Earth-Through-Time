import { useEffect, useState } from 'react'
import { load, type Work } from '../visual/catalog'
export function useWorks() {
  const [state, set] = useState<{ works?: Work[]; failed?: boolean }>({}),
    [n, retry] = useState(0)
  useEffect(() => {
    let on = true
    load()
      .then((works) => on && set({ works }))
      .catch(() => on && set({ failed: true }))
    return () => {
      on = false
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
export const srcset = (w: Work) =>
  w.variants.map((v) => `/visual/${v.file} ${v.w}w`).join(', ')
export const src = (w: Work, want = 900) =>
  '/visual/' + (w.variants.find((v) => v.w >= want) ?? w.variants.at(-1)!).file
// Historical objects first. A modern photograph is useful, but it comes second.
export function pictures(works: Work[] | undefined, id: string) {
  return (works ?? [])
    .filter((w) => w.entity === id)
    .sort(
      (a, b) =>
        Number(/photograph/i.test(a.kind)) -
          Number(/photograph/i.test(b.kind)) ||
        b.variants.at(-1)!.w / b.variants.at(-1)!.h -
          a.variants.at(-1)!.w / a.variants.at(-1)!.h,
    )
}
