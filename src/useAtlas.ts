import { useState, useEffect } from 'react'
import { entry, validate, type Snapshot } from './data/political'
import { nameOf } from './data/names'
import { resolve } from './dates'
import { extra, adapt } from './library/extra'
const cache = new Map<number, Snapshot>()
export async function loadMap(year: number, signal: AbortSignal) {
  if (cache.has(year)) return cache.get(year)!
  const additional = extra(year),
    item = additional ?? entry(year)
  // Only the additional editions need the editorial key table. Share its
  // module with search and fetch it in parallel with the requested map.
  const [response, units] = await Promise.all([
    fetch((additional ? '/maps/' : '/history/') + item.file, { signal }),
    additional ? import('./library/units.json') : undefined,
  ])
  if (!response.ok || !response.body) throw Error('Snapshot unavailable')
  const bytes = await response.arrayBuffer()
  if (crypto.subtle) {
    const digest = Array.from(
      new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
      (b) => b.toString(16).padStart(2, '0'),
    ).join('')
    if (digest !== item.hash) throw Error('Snapshot mismatch')
  }
  const data = new Response(
    new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),
  )
  const raw = await data.json()
  const pack = units ? adapt(raw, year, units.default) : validate(raw, year)
  if (!signal.aborted) {
    cache.set(year, pack)
    if (cache.size > 3) cache.delete(cache.keys().next().value!)
  }
  return pack
}
export function useAtlas(thematic = false) {
  const [requested, request] = useState<number>()
  const [retry, setRetry] = useState(0)
  const [failed, fail] = useState<number>()
  const [loaded, setLoaded] = useState<Snapshot>()
  const [code, setCode] = useState<number>()
  const [notice, setNotice] = useState('')
  const year = thematic ? undefined : requested && resolve(requested)
  const snapshot =
    year && loaded?.id === (extra(year)?.id ?? 'gw-' + year)
      ? loaded
      : undefined
  const territory = snapshot?.rows.find((r) => r.gwcode === code)
  const error = !!year && year === failed
  const loading = !!year && !snapshot && !error
  useEffect(() => {
    if (!year) return
    const controller = new AbortController()
    Promise.resolve(cache.get(year) ?? loadMap(year, controller.signal))
      .then((s) => {
        if (!controller.signal.aborted) setLoaded(s)
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(year)
      })
    return () => controller.abort()
  }, [year, retry])
  function go(n?: number, id?: number) {
    if (territory && id === undefined && requested !== n)
      setNotice(
        nameOf(territory, year!) + ' selection cleared for the new date.',
      )
    else setNotice('')
    request(n)
    setCode(id)
    fail(undefined)
    if (error) setRetry((i) => i + 1)
  }
  return {
    year,
    requested,
    snapshot,
    territory,
    code,
    go,
    error,
    loading,
    notice,
    clear: () => setNotice(''),
  }
}
export type AtlasState = ReturnType<typeof useAtlas>
