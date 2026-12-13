import { lazy, Suspense, useState } from 'react'
import { ChevronRight, BookOpen, Landmark, MapPin } from 'lucide-react'
import {
  directoryIndex,
  libraryMatches,
  searchIndex,
  type Item,
} from './library/search'
import groups from './data/catalog.json'
import { findHistory } from './searchHistory'
import { HistoricalSearch } from './HistoricalSearch'
import { cityDate, cities } from './library/records'
import type { Navigate } from './Timeline'
const Matches = lazy(() =>
  import('./studies/Topics').then((m) => ({ default: m.Matches })),
)

// Build the normalized catalogue only when a visitor opens a lookup.
searchIndex()

export function Catalogue({
  modal,
  requested,
  date,
  go,
  visit,
  open,
  query,
  hasPlaces,
}: {
  modal: 'directory' | 'search'
  requested?: number
  date: number
  go: Navigate
  visit: (id: string, n: number) => void
  open: (id: string) => void
  query: string
  hasPlaces: boolean
}) {
  return (
    <>
      <Library
        year={date}
        query={query}
        directory={modal === 'directory'}
        go={go}
        city={visit}
        open={open}
      />
      {modal === 'search' && (
        <>
          {query.trim().length > 1 && (
            <Suspense fallback={null}>
              <Matches q={query} year={requested} />
            </Suspense>
          )}
          <HistoricalSearch
            query={query}
            go={go}
            hasPlaces={
              hasPlaces || (!!query.trim() && !!libraryMatches(query).length)
            }
          />
        </>
      )}
    </>
  )
}

type LibraryProps = {
  query: string
  directory: boolean
  go: Navigate
  city: (id: string, n: number) => void
  open: (id: string) => void
  year: number
}
function Library({ query, directory, go, city, open, year }: LibraryProps) {
  const [filters, filter] = useState<Record<string, string>>({})
  const [limit, more] = useState(18)
  if (!directory && !query.trim()) return null
  let list: Item[] = libraryMatches(query)
  const catalog = directory ? directoryIndex() : undefined
  if (catalog) {
    const historyHits = new Set(query ? findHistory(query) : groups)
    list = list.concat(
      catalog.historical.filter((_, i) => historyHits.has(groups[i])),
    )
  }
  if (catalog && Object.keys(filters).length)
    list = list.filter((x) =>
      Object.entries(filters).every(([k, v]) => {
        if (!v) return true
        const map = x.target || x.city || x.profile?.maps.length
        if (k === 'availability')
          return v === 'On map'
            ? map
            : v === 'Map only'
              ? !x.profile
              : v === 'With profile'
                ? x.profile
                : !map
        return x[k as 'region' | 'type' | 'era'] === v
      }),
    )
  return (
    <div className="library">
      {directory && !list.length && (
        <p role="status">
          No entries match. Try a broader search or clear a filter.
        </p>
      )}
      {directory && (
        <>
          <div className="filters">
            {Object.entries(catalog!.options).map(([k, opts]) => (
              <select
                key={k}
                aria-label={k}
                onChange={(e) => filter({ ...filters, [k]: e.target.value })}
              >
                <option value="">{k[0].toUpperCase() + k.slice(1)}</option>
                {opts.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ))}
          </div>
          <p className="credit">
            {list.length} entries · Profiles, settlements and individual map
            records. Era uses profile scope or an indexed observation. Region
            filters apply to tagged records.
          </p>
        </>
      )}
      {list.slice(0, limit).map((x, i) => {
        const Icon = x.city ? MapPin : x.target ? Landmark : BookOpen
        const map = x.target || x.city || x.profile?.maps.length
        const y =
          x.city &&
          cities
            .find((c) => c[0] === x.city![0] && c[1] === x.name)?.[2]
            .includes(year)
            ? year
            : x.city?.[1]
        return (
          <button
            className="result"
            key={i}
            onClick={() =>
              x.target
                ? go(...x.target)
                : x.city
                  ? city(x.city[0], y!)
                  : open(x.profile!.id)
            }
          >
            <Icon size={19} />
            <span>
              <strong>{x.name}</strong>
              <span>
                {x.type} · {x.detail}
              </span>
              <span>
                {x.profile
                  ? 'Profile available'
                  : x.city
                    ? 'City record'
                    : 'Basic record'}{' '}
                ·{' '}
                {map
                  ? x.city
                    ? 'Marker ' + cityDate(y!)
                    : 'Mapped'
                  : 'No outline'}
              </span>
            </span>
            <ChevronRight size={16} />
          </button>
        )
      })}
      {list.length > limit && (
        <button className="link" onClick={() => more(limit + 25)}>
          Show more entries
        </button>
      )}
    </div>
  )
}
