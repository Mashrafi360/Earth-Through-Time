import { useState } from 'react'
import { findHistory } from './searchHistory'
import { statuses } from './data/political'
import {
  timeline,
  ancient,
  clio,
  format,
  regional,
  parseYear,
  settlementYears,
} from './dates'
import type { Navigate } from './Timeline'
export function HistoricalSearch({
  query,
  go,
  hasPlaces,
}: {
  query: string
  go: Navigate
  hasPlaces: boolean
}) {
  const [limit, more] = useState(15)
  if (!query.trim()) return null
  const y = parseYear(query)
  if (y && timeline.includes(y))
    return (
      <button className="primary" onClick={() => go(y)}>
        Political map ·{' '}
        {clio.includes(y)
          ? 'Cliopatria · ' + format(y)
          : ancient.includes(y)
            ? 'AWMC · ' + format(y)
            : (regional.includes(y) ? 'Europe ' : '1 January ') + y}
      </button>
    )
  if (y && settlementYears.includes(y))
    return (
      <button className="primary" onClick={() => go(y)}>
        Settlements · {y} CE · No political boundaries
      </button>
    )
  const results = findHistory(query)
  if (!results.length)
    return hasPlaces ? null : (
      <p className="placeMiss">
        No matching place or supported snapshot. Try “Ottoman Empire” or “1914”.
      </p>
    )
  return (
    <div className="searchHistory">
      <small>Political atlas · source units</small>
      {results.slice(0, limit).map((g) => (
        <section key={g.code + g.name + g.status}>
          <strong>{g.name}</strong> ·{' '}
          {statuses[g.status as keyof typeof statuses]} · GW {g.code}
          <div className="chips">
            {g.years.map((n) => (
              <button
                key={n}
                aria-label={g.name + ' ' + n}
                onClick={() => go(n, g.code)}
              >
                {n}
              </button>
            ))}
          </div>
        </section>
      ))}
      {results.length > limit && (
        <button className="link" onClick={() => more(limit + 15)}>
          More results
        </button>
      )}
    </div>
  )
}
