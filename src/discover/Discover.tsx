import { Excerpt } from '../Excerpt'
import { useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Shuffle,
  Route,
  Landmark,
  Network,
  Compass,
} from 'lucide-react'
import { load, type Work } from '../visual/catalog'
import { Image } from '../visual/Room'
import pairs from '../../research/pairs.json'
import { usePack } from '../compare/load'
import { Pane } from '../compare/Maps'
import { href } from '../compare/model'
import { entity } from '../library/records'
import { country, geo, metrics, load as series, path } from '../studies/model'
import { stops, era, draw, get, journeys, stories, type Stop } from './routes'
import '../compare/compare.css'
import './discover.css'

const url = (args: Record<string, string> = {}) =>
  '#/discover?' + new URLSearchParams(Object.entries(args).filter(([, v]) => v))
const pairOf = (s: Stop) => pairs.find((p) => p.id === s.pair)
const picture = (s: Stop) => pairOf(s)?.images.find((i) => i.id === s.art)
const tabs = ['Highlights', 'Journeys', 'Connections', 'Megaprojects']
const icons = [Compass, Route, Network, Landmark]
const filters = ['Region', 'Era', 'Subject']
const field = (s: Stop, i: number) => [s.region, era(s), s.subject][i]
let historySet = new Set<string>()
try {
  historySet = new Set(
    JSON.parse(sessionStorage.getItem('discover-seen') || '[]'),
  )
} catch {
  /* session memory only */
}
function Photo({ s, a, big = false }: { s: Stop; a?: Work; big?: boolean }) {
  const [broken, error] = useState(false)
  const photo = picture(s)
  return a ? (
    <Image key={a.id} item={a} large={big} />
  ) : photo && !broken ? (
    <img
      loading={big ? 'eager' : 'lazy'}
      alt={photo.description}
      src={'/pairs/' + photo.id + '.webp'}
      onError={() => error(true)}
    />
  ) : (
    <span>Image unavailable · {s.location}</span>
  )
}
function Geography({ s }: { s: Stop }) {
  const [cam, set] = useState({ lon: s.point[0], lat: s.point[1], zoom: 5 })
  return (
    <div className="tripMap">
      <Pane layer="relief" year={s.year} pin={s.point} cam={cam} update={set} />
      <small>Approximate reference point · modern terrain</small>
    </div>
  )
}
const metric = metrics.find((m) => m.id === 'SP.URB.TOTL.IN.ZS')!
function Context({ code, y }: { code: string; y: number }) {
  const { data } = usePack('series' + metric.id, () =>
    series(metric, new AbortController().signal),
  )
  const n = data?.rows[code]?.[y]
  return n ? (
    <p className="dsNumber">
      <strong>{(+n).toFixed(1)}%</strong> urban population · {geo[code][0]}, {y}{' '}
      · national estimate{' '}
      <a href={path(metric.id, code, y)}>World Bank series →</a>
    </p>
  ) : null
}
type Props = {
  route: string
  close: () => void
  infrastructure: (key: string) => void
  context?: string
  year?: number
  theme: string
}
export default function Discover({
  route,
  close,
  infrastructure,
  context,
  year,
  theme,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    ref.current?.focus()
    ref.current?.scrollTo(0, 0)
  }, [route])
  const { data, error, retry } = usePack('archive', load)
  const o = Object.fromEntries(new URLSearchParams(route.split('?')[1]))
  const group = [...journeys, ...stories].find((j) => j.id === o.path)
  const s = get(o.item || group?.ids[0] || '')
  const invalid = !!(
    (o.path && !group) ||
    (o.item && !s) ||
    (group && s && !group.ids.includes(s.id))
  )
  const index = group && s ? group.ids.indexOf(s.id) : 0
  const tab = group
    ? group.relation
      ? 2
      : 1
    : tabs.indexOf(o.tab) > 0
      ? tabs.indexOf(o.tab)
      : 0
  const item = (id: string) => url({ item: id })
  const go = (i: number) => url({ path: group!.id, item: group!.ids[i] })
  const byArt = new Map(data?.map((a) => [a.id, a]))
  const art = (v: Stop) => byArt.get(v.art)
  const profile = (v: Stop) => art(v)?.entity || pairOf(v)?.entity
  const a = s && art(s),
    photo = s && picture(s),
    p = s && entity(profile(s)),
    code = p && country[p.id]
  const base = Object.fromEntries(filters.map((k) => [k, o[k] || '']))
  const pool = stops.filter((v) =>
    filters.every((k, i) => !o[k] || o[k] === field(v, i)),
  )
  function surprise() {
    if (s && pool.includes(s)) {
      historySet.delete(s.id)
      historySet.add(s.id)
    }
    const result = draw(pool, historySet)
    try {
      sessionStorage.setItem('discover-seen', JSON.stringify([...historySet]))
    } catch {
      /* in-memory fallback */
    }
    if (result) location.hash = url({ ...base, item: result.id, random: 'yes' })
  }
  const target = o.entity || context
  const yearContext = year && year !== 10001 ? year : 0
  const rank = (v: Stop) =>
    (target && profile(v) === target ? 20 : 0) +
    (s && v.subject === s.subject ? 6 : 0) +
    (s && s.region === v.region ? 4 : 0) +
    (s && profile(s) && profile(s) === profile(v) ? 8 : 0) +
    (yearContext ? Math.max(0, 3 - Math.abs(yearContext - v.year) / 70) : 0) +
    (theme &&
    (/road|rail|port|plant/.test(theme)
      ? v.scale
      : /^AG\./.test(theme)
        ? v.subject === 'Food & farming'
        : /density|^SP\./.test(theme)
          ? v.subject === 'Cities'
          : /events/.test(theme)
            ? v.subject === 'Power'
            : /^IT\./.test(theme)
              ? v.subject === 'Inventions'
              : /^EG\./.test(theme)
                ? ['tarbela', 'gorges'].includes(v.id)
                : /CO2/.test(theme)
                  ? v.subject === 'Landscapes'
                  : false)
      ? 3
      : 0)
  const sort = (list: Stop[]) => list.slice().sort((a, b) => rank(b) - rank(a))
  const matches = sort(stops.filter((v) => rank(v) > 0))
  const shelf = (
    v: Stop,
    to = item(v.id),
    title = v.title,
    tag = v.location + ' · ' + v.date,
  ) => (
    <a className="dsPlate" href={to} key={to}>
      <div>
        <Photo s={v} a={art(v)} />
      </div>
      <small>{tag}</small>
      <strong>{title} →</strong>
    </a>
  )
  const big = tab === 3 ? get('padma')! : get('ridge')!
  const routes = tab === 1 ? journeys : stories
  const links = journeys
    .concat(stories)
    .filter((t) => s && t.ids.includes(s.id) && t !== group)
  const choices = (
    <div className="dsFilters">
      {filters.map((key, i) => (
        <select
          key={key}
          aria-label={key}
          value={o[key] || ''}
          onChange={(e) =>
            (location.hash = url({ ...base, [key]: e.target.value }))
          }
        >
          <option value="">Any {key.toLowerCase()}</option>
          {[...new Set(stops.map((v) => field(v, i)))].sort().map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      ))}
      <button className="dsAction" disabled={!pool.length} onClick={surprise}>
        <Shuffle size={18} />
        Surprise me
      </button>
    </div>
  )
  return (
    <div
      className="reader ds"
      role="main"
      ref={ref}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close()
      }}
    >
      <div className="folio">
        <button onClick={close}>
          <ArrowLeft size={16} /> Return to map
        </button>
        <span>Earth Through Time</span>
        <a href="#/archive">Visual archive →</a>
      </div>
      <div className="dsPage">
        <div className="dsTop">
          <a href="#/discover">Discover</a>
          <div>
            {tabs.map((t, i) => {
              const Icon = icons[i]
              return (
                <a
                  href={url({ tab: t })}
                  key={t}
                  aria-current={tab === i ? 'page' : undefined}
                >
                  <Icon size={17} />
                  {t}
                </a>
              )
            })}
          </div>
        </div>
        {error ? (
          <button onClick={retry}>Collection unavailable · Retry</button>
        ) : !data ? (
          <p role="status">Opening the collection…</p>
        ) : invalid ? (
          <h1>
            This stop is unavailable.{' '}
            <a href="#/discover">Browse discoveries</a>
          </h1>
        ) : s ? (
          <>
            {group && (
              <>
                <small>
                  {group.relation || 'Journey'} · {index + 1} of{' '}
                  {group.ids.length}
                </small>
                <h1>{group.title}</h1>
                <p className="dsLead">{group.description}</p>
                <div
                  className={'dsRail ' + (group.relation ? 'dsRelation' : '')}
                >
                  {group.ids.map((id, i) => {
                    const v = get(id)!
                    return (
                      <a
                        key={id}
                        href={go(i)}
                        aria-current={s === v ? 'step' : undefined}
                      >
                        <Photo s={v} a={art(v)} />
                        <span>
                          {i + 1} · {v.title}
                        </span>
                      </a>
                    )
                  })}
                </div>
              </>
            )}
            <div className="dsSpread" key={s.id}>
              <figure>
                <div className="dsFrame">
                  <Photo key={s.id} s={s} a={a} big />
                </div>
                <figcaption>
                  {a?.title || pairOf(s)?.title} ·{' '}
                  {a?.kind ||
                    (pairOf(s)?.aligned ? 'Satellite view' : 'Photograph')}{' '}
                  · {a?.date || photo?.year}
                </figcaption>
                <details>
                  <summary>Image credit & sources</summary>
                  {a && (
                    <>
                      <p>
                        {a.caption} {a.note}
                      </p>
                      <a href={a.source}>
                        {a.creator} · {a.provider}
                      </a>{' '}
                      · <a href={a.terms}>{a.license}</a>
                      <p>{a.credit}</p>
                    </>
                  )}
                  {photo && (
                    <p>
                      <a href={photo.source}>{photo.creator}</a> ·{' '}
                      <a href={photo.terms}>{photo.license}</a> · WebP
                      conversion
                    </p>
                  )}
                  {s.relatedSource && (
                    <p>
                      <a href={s.relatedSource}>
                        Further reading · {new URL(s.relatedSource).hostname} →
                      </a>
                    </p>
                  )}
                  {s.ref && (
                    <a href={s.ref}>
                      Construction history, scale and site reference →
                    </a>
                  )}
                </details>
              </figure>
              <section>
                <small>
                  {o.random === 'yes' && 'Surprise me · '}
                  {s.location} · {s.date}
                </small>
                {group ? <h2>{s.title}</h2> : <h1>{s.title}</h1>}
                {s.scale && <b className="dsScale">{s.scale}</b>}
                <Excerpt key={s.id} text={s.text} label="Read the story" />
                <div className="dsMoves">
                  {group ? (
                    <>
                      {index > 0 && <a href={go(index - 1)}>← Previous</a>}
                      <a
                        className="dsAction"
                        href={
                          index + 1 < group.ids.length
                            ? go(index + 1)
                            : url({ tab: tabs[tab] })
                        }
                      >
                        {index + 1 < group.ids.length ? 'Next stop' : 'Finish'}{' '}
                        <ArrowRight size={17} />
                      </a>
                    </>
                  ) : (
                    <button
                      className="dsAction"
                      onClick={surprise}
                      disabled={
                        !pool.length || (pool.length === 1 && pool[0] === s)
                      }
                    >
                      <Shuffle size={17} />
                      Surprise me
                    </button>
                  )}
                  {!group && <a href={url(base)}>Browse discoveries</a>}
                </div>
                {s.point.length > 0 ? (
                  <Geography key={s.id} s={s} />
                ) : (
                  <small>
                    Location context only · no precise point plotted
                  </small>
                )}
              </section>
            </div>
            {['giza', 'tarbela', 'dish'].includes(s.id) && (
              <details className="dsLengths">
                <summary>Compare dimensions · meters</summary>
                <p>
                  Each line measures one length from zero. The structures use
                  different reference points.
                </p>
                {(
                  [
                    ['giza', 'Pyramid · original height', 146.6],
                    ['tarbela', 'Dam · above riverbed', 143],
                    ['dish', 'Telescope · dish diameter', 50],
                  ] as const
                ).map(([id, label, n]) => (
                  <p key={id}>
                    <a href={get(id)!.ref}>{label}</a> · {n} m
                    <span
                      style={{
                        display: 'block',
                        width: (100 * n) / 146.6 + '%',
                        background: id === s.id ? '#8d4427' : '#486355',
                        height: 9,
                      }}
                    />
                  </p>
                ))}
              </details>
            )}
            {code && s.year >= 1960 && <Context code={code} y={s.year} />}
            <div className="dsLinks">
              {s.point.length > 0 && !s.ref && (
                <a href="https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-populated-places/">
                  Modern city reference · Natural Earth
                </a>
              )}
              {[
                'tarbela',
                'gorges',
                'terminal',
                'padma',
                'sydney',
                'train',
              ].includes(s.id) && (
                <button
                  onClick={() =>
                    infrastructure(
                      ['gorges', 'tarbela'].includes(s.id)
                        ? 'plants'
                        : 'railroads',
                    )
                  }
                >
                  {['gorges', 'tarbela'].includes(s.id)
                    ? '2019 power plant layer'
                    : 'Modern rail layer'}{' '}
                  →
                </button>
              )}
              {p && <a href={'#/profile/' + p.id}>{p.name} →</a>}
              {['earth', 'talang', 'towerzim', 'market', 'bordeaux'].includes(
                s.id,
              ) && (
                <button onClick={() => infrastructure('markets')}>
                  Trading centres →
                </button>
              )}
              {s.pair && (
                <a href={href('photos', { pair: s.pair })}>Then & now →</a>
              )}
              {s.point.length > 0 && (
                <a
                  href={href('maps', {
                    x: String(s.year),
                    y: '10001',
                    c: s.point.join(',') + ',5',
                  })}
                >
                  Compare geography →
                </a>
              )}
              {a && (
                <a href={'#/archive?q=' + encodeURIComponent(a.title)}>
                  In the archive →
                </a>
              )}
              {links.map((l) => (
                <a key={l.id} href={url({ path: l.id })}>
                  {l.title} →
                </a>
              ))}
            </div>
            <h2>Keep exploring</h2>
            <div className="dsGrid">
              {sort(stops.filter((v) => s !== v && rank(v) > 0))
                .slice(0, 4)
                .map((v) => shelf(v))}
            </div>
          </>
        ) : tab === 1 || tab === 2 ? (
          <>
            <h1>{tab === 1 ? 'Choose a journey' : 'Connected history'}</h1>
            <div className="dsGrid dsPaths">
              {routes.map((j) =>
                shelf(
                  get(j.ids[0])!,
                  url({ path: j.id }),
                  j.title,
                  j.relation || j.ids.length + ' stops',
                ),
              )}
            </div>
          </>
        ) : (
          <>
            {tab === 0 && choices}
            {tab === 0 && filters.some((k) => o[k]) ? (
              <>
                <h1>{pool.length} discoveries</h1>
                {!pool.length && (
                  <p>
                    No matching evidence. <a href="#/discover">Clear filters</a>
                  </p>
                )}
                <div className="dsGrid">{pool.map((v) => shelf(v))}</div>
              </>
            ) : (
              <>
                <div className="dsHero">
                  <Photo a={art(big)} s={big} big />
                  <div>
                    <small>
                      {tab
                        ? 'Engineering through time'
                        : 'Featured journey · 4 stops'}
                    </small>
                    <h1>
                      {tab ? 'A bridge across the Padma' : 'Reshaping the land'}
                    </h1>
                    <p>
                      {tab
                        ? 'A road above a railway. Follow two decks across one of Bangladesh’s great rivers.'
                        : journeys[9].description}
                    </p>
                    <a
                      className="dsAction"
                      href={tab ? item(big.id) : url({ path: 'land' })}
                    >
                      {tab ? 'Explore the crossing' : 'Begin journey'}{' '}
                      <ArrowRight size={18} />
                    </a>
                  </div>
                </div>
                {tab === 0 && (
                  <>
                    <h2>
                      {matches.some((v) => profile(v) === target) &&
                      target &&
                      entity(target)
                        ? 'From ' + entity(target)!.name
                        : matches.length
                          ? 'From your atlas'
                          : 'Curiosities from the collection'}
                    </h2>
                    <div className="dsGrid">
                      {(matches.length
                        ? matches
                        : ['garden', 'gold', 'train', 'knots'].map((id) =>
                            get(id)!,
                          )
                      )
                        .slice(0, 4)
                        .map((v) => shelf(v))}
                    </div>
                    <h2>Explore by theme</h2>
                    <div className="dsGrid dsPaths">
                      {[...new Set(stops.map((v) => v.subject))].map((t) =>
                        shelf(
                          stops.find((v) => v.subject === t)!,
                          url({ Subject: t }),
                          t,
                          stops.filter((v) => v.subject === t).length +
                            ' discoveries',
                        ),
                      )}
                    </div>
                  </>
                )}
                {tab === 3 && (
                  <>
                    <h2>Built across centuries</h2>
                    <div className="dsGrid">
                      {stops
                        .filter((v) => v.scale && v !== big)
                        .map((v) => shelf(v))}
                    </div>
                  </>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
