import { useEffect } from 'react'
import { note, useRoute } from '../app/route'
import { Crumb } from '../app/Crumb'
import Alive from './Alive'
import { City } from './City'
import { Dates } from './Dates'
import { Hub } from './Hub'
import { Lives } from './Lives'
import { Pictures } from './Pictures'
import Scale from './Scale'
import './compare.css'

// Older links to statistics and empires lead to where those now live, and links
// that carry choices without naming a tool were made for the two maps.
function moved(q: URLSearchParams) {
  const tab = q.get('tab')
  if (tab === 'stats') {
    const m = q.get('m') || 'SP.POP.TOTL',
      a = q.get('a') || 'IND'
    return `#/numbers/${m}/${a}/${q.get('y') || ''}${q.get('b') ? '?with=' + q.get('b') : ''}`
  }
  if (tab === 'empires') return '#/profile/' + (q.get('a') || 'ottoman')
  if (!tab && q.size)
    return '#/compare?' + new URLSearchParams([...q, ['tab', 'maps']])
}
const tools: Record<string, () => React.ReactNode> = {
  maps: Dates,
  photos: Pictures,
  societies: Lives,
  places: City,
}
export default function Compare() {
  const { query } = useRoute(),
    to = moved(query),
    tab = query.get('tab') ?? '',
    Tool = Object.hasOwn(tools, tab) ? tools[tab] : undefined
  useEffect(() => {
    if (to) note(to)
  }, [to])
  if (to) return null
  if (tab === 'alive') return <Alive />
  if (tab === 'scale') return <Scale />
  if (!Tool) return <Hub />
  return (
    <main id="main" tabIndex={-1} className={'compare on-' + tab}>
      <div className="modes">
        {tab === 'places' ? (
          <Crumb to="Civilizations" href="#/people" />
        ) : (
          <Crumb to="Compare" />
        )}
      </div>
      <Tool />
    </main>
  )
}
