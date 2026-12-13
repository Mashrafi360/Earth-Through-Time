import { useEffect, useState } from 'react'
import { parseYear, timeline, settlementYears } from './dates'
import { search, type Place } from './places'
import { PlaceList } from './Index'
import type { Navigate } from './Timeline'

// Keep input updates local so typing doesn't redraw the atlas and timeline.
export default function Lookup({
  modal,
  requested,
  date,
  go,
  select,
  visit,
  open,
}: {
  modal: 'directory' | 'search'
  requested?: number
  date: number
  go: Navigate
  select: (p: Place) => void
  visit: (id: string, n: number) => void
  open: (id: string) => void
}) {
  // Keep the field available for native dialog focus even on a slow connection.
  const [catalogue, setCatalogue] = useState<typeof import('./Catalogue')>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true
    import('./Catalogue').then(
      (module) => {
        if (active) setCatalogue(module)
      },
      () => {
        if (active) setFailed(true)
      },
    )
    return () => {
      active = false
    }
  }, [])
  const [query, setQuery] = useState('')
  const results = modal === 'search' ? search(query) : []
  return (
    <>
      <input
        aria-label="Search places, political units or years"
        placeholder="Place, historical unit or year"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return
          if (results.length && modal !== 'directory') {
            select(results[0])
            return
          }
          const n = parseYear(query),
            hit = modal === 'search' && catalogue?.preferredHistory(query)
          if (n && (timeline.includes(n) || settlementYears.includes(n))) go(n)
          else if (hit) go(hit.years[0], hit.code)
          else
            e.currentTarget
              .closest('dialog')
              ?.querySelector<HTMLElement>('.result, .indexedHit')
              ?.click()
        }}
      />
      {modal === 'search' && <PlaceList items={results} select={select} />}
      {catalogue ? (
        <catalogue.Catalogue
          modal={modal}
          requested={requested}
          date={date}
          go={go}
          visit={visit}
          open={open}
          query={query}
          hasPlaces={!!results.length}
        />
      ) : (
        <p role="status">
          {failed
            ? 'Historical index unavailable. Reload the page to retry.'
            : 'Loading historical index…'}
        </p>
      )}
    </>
  )
}
