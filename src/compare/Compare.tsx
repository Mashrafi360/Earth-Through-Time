import { useEffect } from 'react'
import { useRoute } from '../app/route'
import { useSize } from '../app/size'
import { City } from './City'
import { Dates } from './Dates'
import { Lives } from './Lives'
import { Pictures } from './Pictures'
import './compare.css'

const tabs = [
  ['maps', 'Two dates'],
  ['photos', 'Then and now'],
  ['societies', 'Two societies'],
  ['places', 'One city'],
]
// Older links to statistics and empires lead to where those now live.
function moved(q: URLSearchParams) {
  if (q.get('tab') === 'stats') {
    const m = q.get('m') || 'SP.POP.TOTL',
      a = q.get('a') || 'IND'
    return `#/study/${m}/${a}/${q.get('y') || ''}${q.get('b') ? '?with=' + q.get('b') : ''}`
  }
  if (q.get('tab') === 'empires')
    return '#/profile/' + (q.get('a') || 'ottoman')
}
export default function Compare() {
  // The strip of tabs is put right again when the window changes.
  useSize()
  const { query } = useRoute(),
    to = moved(query),
    tab = tabs.some(([k]) => k === query.get('tab'))
      ? query.get('tab')!
      : 'maps'
  useEffect(() => {
    if (to) location.replace(to)
  }, [to])
  if (to) return null
  return (
    <main id="main" tabIndex={-1} className={'compare on-' + tab}>
      <nav className="modes" aria-label="Ways to compare">
        {tabs.map(([k, t]) => (
          <a
            key={k}
            ref={(el) => {
              // On phones the strip scrolls, so keep the open one in sight.
              if (el && k === tab)
                el.parentElement!.scrollLeft =
                  el.offsetLeft - (innerWidth - el.offsetWidth) / 2
            }}
            href={'#/compare?tab=' + k}
            aria-current={k === tab ? 'page' : undefined}
          >
            {t}
          </a>
        ))}
      </nav>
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
