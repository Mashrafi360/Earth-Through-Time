import { useEffect, useEffectEvent, useState } from 'react'
const pending = new Map<string, Promise<unknown>>()
// Coalesce simultaneous consumers. Cache retention belongs to the existing pack readers.
export function shared<T>(key: string, read: () => Promise<T>) {
  if (!pending.has(key))
    pending.set(
      key,
      read().finally(() => pending.delete(key)),
    )
  return pending.get(key) as Promise<T>
}
export function usePack<T>(key: string, read: () => Promise<T>) {
  const [attempt, retry] = useState(0)
  const [last, set] = useState<{ key: string; data?: T }>()
  const fetchPack = useEffectEvent(() => shared(key, read))
  useEffect(() => {
    if (!key) return
    let active = true
    fetchPack().then(
      (data) => {
        if (active) set({ key, data })
      },
      () => {
        if (active) set({ key })
      },
    )
    return () => {
      active = false
    }
  }, [key, attempt])
  return {
    data: last?.key === key ? last.data : undefined,
    error: key && last?.key === key && !last.data,
    retry: () => {
      set(undefined)
      retry(attempt + 1)
    },
  }
}
