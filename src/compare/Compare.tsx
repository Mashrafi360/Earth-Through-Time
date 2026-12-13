import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Undo2,
  Copy,
  Map,
  Landmark,
  Images,
  ChartLine,
  MapPin,
  Crown,
} from 'lucide-react'
import { Maps } from './Maps'
import { Stats } from './Stats'
const Societies = lazy(() =>
  import('./Histories').then((m) => ({ default: m.Societies })),
)
const Places = lazy(() =>
  import('./Histories').then((m) => ({ default: m.Places })),
)
const Empires = lazy(() =>
  import('./Histories').then((m) => ({ default: m.Empires })),
)
const Photos = lazy(() =>
  import('./Photos').then((m) => ({ default: m.Photos })),
)
import { stories, href, yearOf, type Change } from './model'
import './compare.css'
const storyKey = (s?: string) => s || ''
const tabs = ['maps', 'societies', 'stats', 'photos', 'places', 'empires']
const titles = [
  'Maps',
  'Societies',
  'Indicators',
  'Then & now',
  'Places',
  'Empires',
]
const icons = [Map, Landmark, ChartLine, Images, MapPin, Crown]
export default function Compare({
  route,
  close,
}: {
  route: string
  close: () => void
}) {
  const o = Object.fromEntries(new URLSearchParams(route.split('?')[1]))
  const tab = tabs.includes(o.tab) ? o.tab : 'maps',
    stats = tab === 'stats'
  const x = yearOf(o.x, stats ? 2000 : 1914),
    y = yearOf(o.y, stats ? 2019 : 1925)
  const [reset, refresh] = useState(0)
  const [copied, copy] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  const set: Change = (patch, replace) => {
    const hash = href(tab, {
      ...o,
      ...patch,
      story: Object.keys(patch).some((k) =>
        ['x', 'y', 'a', 'b', 'pair', 'place', 'm', 'layer'].includes(k),
      )
        ? ''
        : o.story || '',
    })
    if (replace) {
      history.replaceState(null, '', hash)
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    } else location.hash = hash
  }
  const storyId = storyKey(o.story)
  useLayoutEffect(() => {
    ref.current?.focus()
    ref.current?.scrollTo(0, 0)
  }, [tab, storyId])
  const story = stories.find((s) => s[1] === o.story)
  return (
    <div
      className="reader compare"
      ref={ref}
      tabIndex={-1}
      role="main"
      onKeyDown={(e) => {
        if (e.key === 'Escape') close()
      }}
    >
      <div className="folio">
        <button onClick={close}>
          <ArrowLeft size={17} />
          Return to map
        </button>
        <span>Earth Through Time</span>
        <button
          title="Copy comparison link"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.href)
              copy('Copied')
            } catch {
              copy('Use address bar')
            }
            setTimeout(() => copy(''), 2000)
          }}
        >
          <Copy size={17} />
          {copied || 'Share'}
        </button>
      </div>
      <div className="cpBody">
        <div className="cpTop">
          <h1>Compare</h1>
          <button
            className="cpDiscover"
            onClick={() => {
              const s = ref.current?.querySelector<HTMLElement>('.cpStories')
              s?.focus()
              s?.scrollIntoView()
            }}
          >
            Explore a change ↓
          </button>
          <button
            onClick={() => {
              refresh(reset + 1)
              location.hash = href(tab)
              ref.current?.scrollTo(0, 0)
            }}
          >
            <Undo2 size={16} /> Reset
          </button>
        </div>
        <div className="cpNav">
          {tabs.map((t, i) => {
            const Icon = icons[i]
            return (
              <a
                key={t}
                aria-current={t === tab ? 'page' : undefined}
                href={href(t)}
              >
                <Icon />
                {titles[i]}
              </a>
            )
          })}
        </div>
        {story && (
          <p className="cpLead">
            <b>{story[1]}</b> · {story[3]}
          </p>
        )}
        <div key={reset}>
          <Suspense fallback={<p role="status">Opening comparison…</p>}>
            {tab === 'maps' ? (
              <Maps o={o} set={set} x={x} y={y} />
            ) : tab === 'societies' ? (
              <Societies o={o} set={set} />
            ) : stats ? (
              <Stats o={o} set={set} x={x} y={y} />
            ) : tab === 'photos' ? (
              <Photos key={o.pair} o={o} set={set} />
            ) : tab === 'places' ? (
              <Places o={o} set={set} />
            ) : (
              <Empires o={o} set={set} />
            )}
          </Suspense>
        </div>
        <section tabIndex={-1} className="cpStories">
          <h2>Explore a change</h2>
          <div>
            {stories.map(([t, title, sub, , opts]) => (
              <a key={title} href={href(t, { ...opts, story: title })}>
                {opts.pair && (
                  <img
                    alt=""
                    loading="lazy"
                    src={'/pairs/' + opts.pair + '1.webp'}
                  />
                )}
                <small>{sub}</small>
                {title} →
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
