import { useMemo, lazy, Suspense } from 'react'
import { Collection } from './visual'
import { Images, ChartNoAxesCombined } from 'lucide-react'
import { mapped } from './library/records'
import { Columns2, Sparkles } from 'lucide-react'
const Discover = lazy(() => import('./discover/Discover'))
const loadCompare = () => import('./compare/Compare')
const Compare = lazy(loadCompare)
const Study = lazy(() => import('./studies/Study'))
import Lookup from './Lookup'
import { useRecord } from './library/useRecord'
import { Reader } from './library/Library'
import { CityPanel, ExtraSources } from './library/Panels'
import { type Cities } from './library/records'
import { MODERN, timeline, settlementYears } from './dates'
import { extra, caption } from './library/extra'
import { LibraryBig } from 'lucide-react'
import { useAtlas, loadMap } from './useAtlas'
import { shared } from './compare/load'
import { resolve } from './dates'
import { HistoryPanel, Attribution } from './HistoryPanel'
import { YearJump } from './Timeline'
import stops from './layers/stops.json'
const citySteps = [
  ...new Set([
    ...settlementYears,
    1000,
    1500,
    ...years,
    ...stops['SP.URB.GROW'],
  ]),
].sort((a, b) => a - b)
import { years } from './data/political'
import { format } from './dates'
import {
  useState,
  useEffectEvent,
  useRef,
  useLayoutEffect,
  Component,
  type ReactNode,
} from 'react'
import { Bookmark, BookOpen, Compass, Search, X, Info } from 'lucide-react'
import MapView from './Map'
import Index, { PlaceList } from './Index'
import Timeline from './Timeline'
import { places, type Place } from './places'
const titles = {
  directory: 'Directory',
  guide: 'Atlas guide',
  saved: 'Saved places',
  source: 'Map source & legend',
  timeline: 'Timeline',
  search: 'Search places',
}
type Dialog = keyof typeof titles
class Boundary extends Component<{ children: ReactNode }> {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  render() {
    return this.state.error ? (
      <div role="alert">
        The atlas could not load.{' '}
        <button className="primary" onClick={() => location.reload()}>
          Reload
        </button>
      </div>
    ) : (
      this.props.children
    )
  }
}
export default function App() {
  return (
    <Boundary>
      <Atlas />
    </Boundary>
  )
}
function Atlas() {
  const [running, play] = useState(false)
  const [modal, showDialog] = useState<Dialog>()
  const [theme, setTheme] = useState('')
  const atlas = useAtlas(!!theme)
  const [showCities, layer] = useState(false)
  const [cityId, choose] = useState<string>()
  const cities = useRecord<Cities>(showCities ? 'cities' : undefined)
  const date =
    atlas.requested === MODERN || atlas.year === MODERN
      ? 0
      : (atlas.year ?? atlas.requested ?? 0)
  const observations = useMemo(
    () =>
      Object.entries(cities.value ?? {}).flatMap(([id, obs]) =>
        obs.filter((c) => c.year === date).map((c) => ({ id, ...c })),
      ),
    [cities.value, date],
  )
  const city = observations.find((c) => c.id === cityId)
  const [route, routeTo] = useState(location.hash)
  const destination = route.split('?')[0]
  const discover = destination === '#/discover'
  const compare = destination === '#/compare'
  const archive = destination === '#/archive'
  const study = route.startsWith('#/study/') ? route.slice(8) : undefined
  const requested = atlas.requested === MODERN ? undefined : atlas.requested
  const profile = route.startsWith('#/profile/')
    ? route.slice(10).split('/')[0]
    : undefined
  const topic = Number(route.split('/')[3])
  const prior = useRef<HTMLElement | null>(null)
  function back() {
    location.hash = ''
    requestAnimationFrame(() => prior.current?.focus({ preventScroll: true }))
  }
  useLayoutEffect(() => {
    const change = () => {
      if (location.hash) {
        prior.current =
          document.querySelector<HTMLElement>('.atlas :focus') ?? prior.current
        play(false)
        showDialog(undefined)
      } else
        requestAnimationFrame(() =>
          prior.current?.focus({ preventScroll: true }),
        )
      routeTo(location.hash)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  function visit(id: string, n: number) {
    setTheme('')
    go(n || (atlas.year === MODERN ? MODERN : undefined))
    layer(true)
    choose(id)
    setOpen(true)
    setFocus(false)
  }
  function toggleCities() {
    layer(!showCities)
    choose(undefined)
  }

  const [speed, changeSpeed] = useState(1)
  const steps = theme
    ? theme === 'SP.URB.GROW' && showCities
      ? citySteps
      : stops[theme as keyof typeof stops]
    : timeline
  const last = steps.at(-1)
  const playing =
    running && !atlas.error && (theme ? atlas.requested : atlas.year) !== last
  const advance = useEffectEvent((n?: number) => navigate(n))
  function start() {
    if (playing) {
      play(false)
      return
    }
    if (
      theme
        ? !atlas.requested || atlas.requested >= last!
        : !atlas.year || atlas.year === last || atlas.year === MODERN
    )
      navigate(theme ? steps[0] : years[0])
    play(true)
  }
  useLayoutEffect(() => {
    if (!playing) return

    if (!theme && (atlas.loading || !atlas.snapshot)) return
    const next = steps.find((n) => n > (theme ? atlas.requested! : atlas.year!))
    const timer = setTimeout(() => advance(next), 3200 / speed)
    return () => clearTimeout(timer)
  }, [
    playing,
    speed,
    atlas.year,
    atlas.error,
    atlas.loading,
    atlas.snapshot,
    theme,
    atlas.requested,
    steps,
  ])
  const [place, setPlace] = useState<Place>()
  const [revision, setRevision] = useState(0)
  const [open, setOpen] = useState(!matchMedia('(max-width: 760px)').matches)
  const [ocean, setOcean] = useState(false)
  const [focus, setFocus] = useState(false)
  function setModal(value?: Dialog) {
    if (value === 'search' || value === 'directory') {
      void import('./Catalogue').catch(() => undefined)
      if (value === 'search')
        void import('./studies/Topics').catch(() => undefined)
    }
    if (value) play(false)
    showDialog(value)
  }
  const dialog = useRef<HTMLDialogElement>(null)
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const data = JSON.parse(localStorage.getItem('places') ?? '[]')
      return Array.isArray(data) ? data : []
    } catch {
      return []
    }
  })
  const [temporary, setTemporary] = useState(false)
  function save() {
    if (!place) return
    const updated = saved.includes(place.name)
      ? saved.filter((n) => n !== place.name)
      : [...saved, place.name]
    setSaved(updated)
    try {
      localStorage.setItem('places', JSON.stringify(updated))
    } catch {
      setTemporary(true)
    }
  }
  useLayoutEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (/^#\/(profile|study|archive|compare|discover)\b/.test(location.hash))
        return
      if (!e.ctrlKey && !e.metaKey && e.key === '/' && !dialog.current?.open) {
        e.preventDefault()
        setModal('search')
      }
      if (e.key === 'Escape' && !dialog.current?.open) setFocus(false)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  useLayoutEffect(() => {
    if (modal) {
      dialog.current?.showModal()
      dialog.current?.querySelector('input')?.focus()
    } else dialog.current?.close()
  }, [modal])
  function go(n?: number, id?: number) {
    play(false)
    if (n && settlementYears.includes(n) && !theme) layer(true)
    navigate(n, id)
  }
  function navigate(n?: number, id?: number) {
    choose(undefined)
    if (id !== undefined) setTheme('')
    atlas.go(n, id)
    if (!n) setOpen(!matchMedia('(max-width:760px)').matches)
    else if (!id && matchMedia('(max-width:760px)').matches) setOpen(false)
    setModal(undefined)
    setPlace(undefined)
    setRevision((r) => r + 1)
    if (id) {
      setOpen(true)
      setFocus(false)
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLElement>('aside .back')
          ?.focus({ preventScroll: true }),
      )
    }
  }
  function select(p?: Place) {
    setTheme('')
    play(false)
    choose(undefined)
    atlas.go()
    setPlace(p)
    setRevision((r) => r + 1)
    setModal(undefined)
    setOpen(!matchMedia('(max-width: 760px)').matches)
    setFocus(false)
    if (p) setOcean(!!p.ocean)
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>('.viewport')
        ?.focus({ preventScroll: true }),
    )
  }
  function toggle() {
    setOpen(!open || focus)
    setFocus(false)
  }
  return (
    <>
      {discover && (
        <Suspense
          fallback={
            <div className="reader" role="status">
              Opening Discover…
            </div>
          }
        >
          <Discover
            infrastructure={(key) => {
              setTheme(key)
              back()
              go(key === 'markets' ? 1500 : key === 'plants' ? 2019 : MODERN)
            }}
            route={route}
            close={back}
            context={
              city?.entity ||
              (atlas.year && atlas.code
                ? mapped(atlas.year, atlas.code)?.id
                : undefined)
            }
            year={requested}
            theme={theme}
          />
        </Suspense>
      )}
      {compare && (
        <Suspense
          fallback={
            <div className="reader" role="status">
              Opening comparison…
            </div>
          }
        >
          <Compare route={route} close={back} />
        </Suspense>
      )}
      {archive && <Collection key={route} mode="archive" close={back} />}
      {study !== undefined && (
        <Suspense fallback={<p role="status">Opening studies…</p>}>
          <Study
            key={study}
            route={study}
            close={back}
            go={(year, metric) => {
              if (metric) setTheme(metric)
              back()
              go(year)
            }}
          />
        </Suspense>
      )}
      {profile !== undefined && (
        <Reader
          year={requested}
          key={route}
          topic={
            topic >= 1 && topic <= 15 && Number.isInteger(topic)
              ? topic
              : undefined
          }
          id={profile}
          close={back}
          go={(n, id) => {
            back()
            go(n, id)
          }}
          city={(id, y) => {
            back()
            visit(id, y)
          }}
        />
      )}
      <div
        inert={
          discover ||
          compare ||
          archive ||
          profile !== undefined ||
          study !== undefined
        }
        className={'atlas ' + (focus ? 'focus' : '')}
      >
        <header>
          <button
            className="brand"
            onClick={() => {
              setOcean(false)
              select()
            }}
          >
            <img alt="" src="/favicon.svg" />
            Earth Through Time
          </button>
          <nav>
            <button
              className="active"
              aria-current="page"
              onClick={() => select()}
            >
              <Compass />
              Explore
            </button>
            <button
              title="Historical directory"
              onClick={() => {
                setModal('directory')
              }}
            >
              <LibraryBig />
              <span>Directory</span>
            </button>
            <button
              title="Visual archive"
              onClick={() => (location.hash = '/archive')}
            >
              <Images />
              <span>Archive</span>
            </button>
            <button
              title="Compare"
              onClick={() => {
                // Begin only the requested political pair alongside the code.
                // Pane uses the same pending promises and handles failure/retry.
                void loadCompare().catch(() => undefined)
                const left = atlas.requested ?? 1914
                for (const y of new Set([resolve(left), 1925])) {
                  if (y)
                    void shared('map' + y, () =>
                      loadMap(y, new AbortController().signal),
                    ).catch(() => undefined)
                }
                location.hash = '/compare?tab=maps&x=' + left
              }}
            >
              <Columns2 />
              <span>Compare</span>
            </button>
            <button
              title="Discover"
              onClick={() => (location.hash = '/discover')}
            >
              <Sparkles />
              <span>Discover</span>
            </button>
            <button title="Saved places" onClick={() => setModal('saved')}>
              <Bookmark />
              <span>Saved</span>
            </button>
            <button title="Atlas guide" onClick={() => setModal('guide')}>
              <BookOpen />
              <span>Atlas guide</span>
            </button>
            <button
              title="World overview and indicators"
              onClick={() => {
                location.hash = '/study/world/WLD/' + (requested ?? '')
              }}
            >
              <ChartNoAxesCombined />
              <span>World</span>
            </button>
          </nav>
          <button
            className="search"
            title="Search places"
            onClick={() => setModal('search')}
          >
            <Search />
            <span>Search places or years…</span>
            <kbd>/</kbd>
          </button>
        </header>
        <main>
          <MapView
            theme={theme}
            pause={() => play(false)}
            switchTheme={(v) => {
              play(false)
              setTheme(v)
              choose(undefined)
              if (!v && !atlas.requested) atlas.go(MODERN)
            }}
            atlas={atlas}
            observations={observations}
            city={city}
            visit={visit}
            showCities={showCities}
            toggleCities={toggleCities}
            go={go}
            onFailure={() => play(false)}
            revision={revision}
            selected={place}
            onSelect={select}
            open={open && !focus && !theme}
            toggle={toggle}
            source={() => setModal('source')}
            focus={focus}
            onFocus={() => setFocus(!focus)}
          />
          {showCities && (!observations.length || (cityId && !city)) && (
            <div className="cityNotice" role="status">
              {cities.failed ? (
                <button onClick={cities.retry}>
                  City data unavailable · Retry
                </button>
              ) : !cities.value ? (
                'Loading cities…'
              ) : (
                'No city observations for this date'
              )}
            </div>
          )}
          {!theme && atlas.requested && (
            <div className="notice" aria-live="polite">
              {atlas.code && atlas.snapshot && !atlas.territory ? (
                'Territory missing from this map.'
              ) : atlas.error ? (
                <button onClick={() => go(atlas.requested)}>
                  Map for{' '}
                  {atlas.year === MODERN
                    ? 'modern reference'
                    : atlas.year && format(atlas.year)}{' '}
                  failed · Retry
                </button>
              ) : atlas.loading ? (
                'Loading ' + caption(atlas.year!) + '…'
              ) : !atlas.year ? (
                format(atlas.requested) + ' · No political map for this date'
              ) : atlas.requested !== atlas.year ? (
                'No exact map for ' +
                format(atlas.requested) +
                ' · Showing 1 Jan ' +
                atlas.year
              ) : null}
              {atlas.notice && (
                <button onClick={atlas.clear}>{atlas.notice} ×</button>
              )}
            </div>
          )}
          {!theme && !focus && city && (
            <CityPanel
              visit={visit}
              c={city}
              open={open}
              toggle={toggle}
              clear={() => choose(undefined)}
            />
          )}
          {!theme && !focus && !city && atlas.requested && (
            <HistoryPanel
              atlas={atlas}
              go={go}
              open={open}
              toggle={toggle}
              info={() => setModal('source')}
            />
          )}
          {!theme && !focus && !city && !atlas.requested && (
            <Index
              place={place}
              select={(p) => {
                select(p)
                if (!p) setOpen(true)
              }}
              ocean={ocean}
              switchTo={setOcean}
              open={open}
              toggle={toggle}
              saved={!!place && saved.includes(place.name)}
              save={save}
            />
          )}
        </main>
        <Timeline
          steps={steps}
          playing={playing}
          start={start}
          speed={speed}
          changeSpeed={changeSpeed}
          atlas={atlas}
          go={go}
          explain={() => setModal('timeline')}
        />
        <dialog
          className={modal === 'directory' ? 'directory' : ''}
          ref={dialog}
          aria-labelledby="title"
          onCancel={() => setModal(undefined)}
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal(undefined)
            // Native hash links can be followed by Back before hashchange runs.
            const hit = (e.target as Element).closest<HTMLAnchorElement>(
              'a.indexedHit',
            )
            if (hit && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault()
              setModal(undefined)
              location.hash = hit.hash
            }
          }}
        >
          <article>
            <button
              className="close"
              title="Close dialog"
              onClick={() => setModal(undefined)}
            >
              <X />
            </button>
            <h2 id="title">{modal && titles[modal]}</h2>
            {(modal === 'search' || modal === 'directory') && (
              <Lookup
                modal={modal}
                requested={requested}
                date={date}
                go={go}
                select={select}
                visit={visit}
                open={(id) => {
                  setModal(undefined)
                  location.hash = '/profile/' + id
                }}
              />
            )}
            {modal === 'saved' && (
              <>
                {temporary && (
                  <p>Storage unavailable. Saves last until reload.</p>
                )}
                {saved.length ? (
                  <PlaceList
                    items={places.filter((p) => saved.includes(p.name))}
                    select={select}
                  />
                ) : (
                  <p>
                    Select a continent or ocean and choose “Save place” in its
                    overview. Saved places stay in this browser.
                  </p>
                )}
              </>
            )}
            {modal === 'guide' && (
              <>
                <em>One Planet. Thousands of Years. Endless Stories.</em>
                <p>
                  Select a year or play the timeline to explore political maps
                  on modern relief. The ruler spaces snapshots equally,
                  regardless of elapsed years. Choose a playback speed or pause
                  at any time. Jump to year opens the full range. Use Directory
                  for profiles and Map layers for dated city markers and modern
                  borders. Earlier maps show selected reconstructions from
                  Cliopatria and AWMC. The six maps from 1816 to 1885 show
                  selected European units. Present restores physical geography.
                  Choose a name on the map or in the index to visit a region.
                </p>
                <p>
                  Drag to pan. Pinch or scroll to zoom. On a keyboard, focus the
                  map and use the arrow keys, + and −. Home resets the view.
                  Press / to search and Escape to exit focus mode.
                </p>
                <p>
                  On small screens, tap the index below the map to read about it
                  or save it.
                </p>
                <button className="link" onClick={() => setModal('source')}>
                  <Info size={16} />
                  Map source & legend
                </button>
                <p className="credit">
                  The valley illustration is AI-generated decorative artwork.
                </p>
              </>
            )}
            {modal === 'source' && (
              <>
                <p>
                  Earliest map · 3000 BCE, selected regional estimates. Latest
                  historical map · 2019. Present offers the 2022 edition of
                  Natural Earth and modern relief.
                </p>
                <p>
                  ★ Capital observation · ● Other settlement. Only selected
                  dates and locations are researched. Choose a marker for
                  attribution.
                </p>
                {atlas.year && extra(atlas.year) ? (
                  <ExtraSources
                    roman={extra(atlas.year)?.source === 'awmc'}
                    clio={extra(atlas.year)?.source === 'clio'}
                    modern={atlas.year === MODERN}
                  />
                ) : (
                  atlas.requested && (
                    <>
                      <p>
                        {atlas.snapshot
                          ? '1 January ' +
                            atlas.year +
                            ' CE · Partial global coverage'
                          : 'No political map displayed'}
                      </p>
                      <Attribution />
                    </>
                  )
                )}
                <p>
                  The modern physical background is independent of historical
                  boundaries. Its colors suggest elevation and climate. Green
                  often marks wetter lowlands, ochre drier terrain and pale
                  tones high ground or ice. Shading shows relief. Grid lines are
                  30° apart.
                </p>
                <p>
                  North is up. The cylindrical projection stretches polar
                  regions. Labels mark reading positions, not exact centers or
                  territorial claims.
                </p>
                <p>
                  Adapted from{' '}
                  <a href="https://www.naturalearthdata.com/downloads/10m-raster-data/10m-cross-blend-hypso/">
                    Natural Earth shaded relief
                  </a>{' '}
                  (1:10m, v2.0.0) and{' '}
                  <a href="https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/">
                    land outlines
                  </a>{' '}
                  (1:50m, v4.1.0). Public domain. Generalized geography from
                  multiple dates, with custom colors and texture.
                </p>
              </>
            )}
            {modal === 'timeline' && <YearJump atlas={atlas} go={go} />}
          </article>
        </dialog>
      </div>
    </>
  )
}
