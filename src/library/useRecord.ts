import { useEffect, useState } from 'react'
import { told } from '../dates'
const cache = new Map<string, unknown>()
export function useRecord<T>(id?: string) {
  const [retry, again] = useState(0)
  const [state, set] = useState<{ key: string; value?: T }>()
  const key = id + '-' + retry
  useEffect(() => {
    if (!id) return
    const controller = new AbortController()
    const read = async () => {
      if (cache.has(id)) return cache.get(id) as T
      const res = await fetch('/library/' + id + '.json', {
        signal: controller.signal,
      })
      if (!res.ok) throw Error()
      const value = await res.json()
      if (
        !value ||
        (id === 'cities'
          ? !Object.values(value).every(Array.isArray)
          : value.id !== id || !value.events?.length || !value.sources)
      )
        throw Error()
      for (const k of ['overview', 'origins', 'development', 'legacy'])
        if (value[k]) value[k] = told(value[k])
      if (id !== 'cities')
        for (const e of [...value.events, ...value.links]) e.text = told(e.text)
      cache.set(id, value)
      if (cache.size > 10) cache.delete(cache.keys().next().value!)
      return value as T
    }
    read()
      .then((value) => {
        if (!controller.signal.aborted) set({ key, value })
      })
      .catch(() => {
        if (!controller.signal.aborted) set({ key })
      })
    return () => controller.abort()
  }, [id, key])
  return {
    value: state?.key === key ? state.value : undefined,
    failed: state?.key === key && !state.value,
    retry: () => again((n) => n + 1),
  }
}
