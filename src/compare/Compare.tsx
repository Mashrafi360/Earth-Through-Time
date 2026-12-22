import { useEffect } from 'react'
import { useRoute } from '../app/route'
import { Crumb } from '../app/Crumb'
import { City } from './City'
import { Dates } from './Dates'
import { Lives } from './Lives'
import { Pictures } from './Pictures'
import './compare.css'

// Four tools that share an address. Each one has its own way back.
const tabs: Record<string, 'Explore' | 'Play'> = {
  maps: 'Play',
  photos: 'Play',
  societies: 'Explore',
  places: 'Explore',
}
// Older links to statistics and empires lead to where those now live.
function moved(q: URLSearchParams) {
  if (q.get('tab') === 'stats') {
    const m = q.get('m') || 'SP.POP.TOTL',
      a = q.get('a') || 'IND'
    return `#/numbers/${m}/${a}/${q.get('y') || ''}${q.get('b') ? '?with=' + q.get('b') : ''}`
  }
  if (q.get('tab') === 'empires')
    return '#/profile/' + (q.get('a') || 'ottoman')
}
export default function Compare() {
  const { query } = useRoute(),
    to = moved(query),
    asked = query.get('tab') ?? '',
    tab = Object.hasOwn(tabs, asked) ? asked : 'maps'
  useEffect(() => {
    if (to) location.replace(to)
  }, [to])
  if (to) return null
  return (
    <main id="main" tabIndex={-1} className={'compare on-' + tab}>
      <div className="modes">
        <Crumb to={tabs[tab]} />
      </div>
      {tab === 'maps' ? (
        <Dates />
      ) : tab === 'photos' ? (
        <Pictures />
      ) : tab === 'societies' ? (
        <Lives />
      ) : (
        <City />
      )}
    </main>
  )
}
