import { useEffect, useMemo, useRef, useState } from 'react'
import {
  clear,
  go,
  mapOf,
  overlay,
  pose,
  seat,
  stacked,
  still,
  suit,
  useDirector,
  veil,
  wear,
} from '../app/director'
import { Foot } from '../app/Foot'
import { Icon } from '../app/Icon'
import { note, useRoute, visit } from '../app/route'
import { low, useSize } from '../app/size'
import { Step } from '../app/Step'
import { trace } from '../app/trace'
import {
  draw,
  get,
  journeys,
  stops as allStops,
  type Stop,
} from '../discover/routes'
import { Lightbox, useWork } from '../gallery/Lightbox'
import { entity } from '../library/records'
import type { View } from '../planet/camera'
import { moment, tours } from '../time/moments'
import { say, survey } from '../time/words'
import type { Work } from '../visual/catalog'
import { src, srcset, useWorks } from '../world/art'
import { bar, settle } from '../world/seat'
import '../gallery/gallery.css'
import { dated } from './dated'
import { Crumb } from '../app/Crumb'
import { PictureCover, TourCover, start } from '../explore/Covers'
import '../explore/explore.css'
import './journeys.css'

type Path = (typeof journeys)[number]
type Works = Map<string, Work>
// Where to look when a stop has no single place. This turns the globe only.
const sides: Record<string, [number, number]> = {
  Africa: [18, 6],
  Europe: [12, 48],
  'West Asia': [42, 34],
  'Middle East': [46, 31],
  'Central Asia': [64, 40],
  'North Asia': [100, 60],
  'South Asia': [80, 23],
  'Southeast Asia': [108, 4],
  'East Asia': [118, 35],
  'North America': [-98, 40],
  'South America': [-64, -14],
  Oceania: [160, -20],
}
const spotOf = (s: Stop) =>
  s.point.length ? (s.point as [number, number]) : undefined
const lookAt = (s: Stop) => spotOf(s) ?? sides[s.region] ?? [20, 20]
const stopsOf = (p: Path) => p.ids.map((id) => get(id)!).filter(Boolean)
const seen = new Set<string>()
const another = () => {
  const s = draw(allStops, seen)
  if (s) visit('#/tours?item=' + s.id)
}

function Index({ works }: { works?: Work[] }) {
  const { ready } = useDirector(),
    size = useSize(),
    // Without room beside the globe the page lies over it and needs no map.
    over = stacked(),
    [first, ...rest] = tours
  useEffect(() => {
    document.title = 'Tours · Earth Through Time'
    clear()
    return clear
  }, [])
  useEffect(() => {
    veil(over ? 1 : 0)
    if (over) suit(1500)
    else void go(1500)
  }, [over])
  useEffect(() => {
    if (!ready || over) return
    const places = first.ids.map((id) => moment(id)!)
    void pose(
      settle({
        lon: 38,
        lat: 24,
        zoom: 1,
        tilt: 0,
        flat: 0,
        x: 0.25,
        y: 0.05,
        fit: 1,
      }),
      1500,
    )
    overlay?.set({
      names: false,
      pins: places.map((m) => ({
        id: m.id,
        at: m.at,
        // Names need room beside the words.
        label: innerHeight > 560 ? m.title : undefined,
        kind: 'event',
      })),
    })
  }, [ready, over, first, size])
  return (
    <main id="main" tabIndex={-1} className="trips">
      <header>
        <Crumb to="Explore" />
        <h1>Tours</h1>
        <p>
          Sit back and follow one idea through history. The globe turns to each
          stop and the year changes with it.
        </p>
        <a className="solid" href={start(first)}>
          Start with the big picture
          <Icon name="right" />
        </a>
        <p className="fine">{first.text}</p>
      </header>
      <section className="shelf plate">
        <h2>On the globe</h2>
        <ul className="covers">
          {rest.map((t) => (
            <TourCover key={t.id} t={t} />
          ))}
        </ul>
        <h2>In pictures</h2>
        <ul className="covers">
          {journeys.map((j) => (
            <PictureCover key={j.id} j={j} works={works} />
          ))}
        </ul>
      </section>
      <Foot />
    </main>
  )
}
function Year({ s }: { s: Stop }) {
  const { pre, main, post } = dated(s.date, s.year)
  return (
    <p
      className="display year"
      key={s.id}
      style={
        {
          '--n': main.length,
          '--len': Math.max(5, main.length),
          // Letters beside the date, with their spaces.
          '--side': (pre ? pre.length + 1 : 0) + (post ? post.length + 1 : 0),
        } as React.CSSProperties
      }
    >
      {pre && <small>{pre} </small>}
      {main}
      {post && <small> {post}</small>}
    </p>
  )
}
function Words({ s, works }: { s: Stop; works: Works }) {
  const w = works.get(s.art)?.entity,
    p = w && entity(w)
  return (
    <>
      <p className="where">
        {s.location}, {s.date}
      </p>
      <p>{s.text}</p>
      <p className="fine">
        {s.scale && s.scale + '. '}
        <a href={s.ref}>Source</a>
        {s.relatedSource && (
          <>
            , <a href={s.relatedSource}>further reading</a>
          </>
        )}
        {s.pair && (
          <>
            ,{' '}
            <a href={'#/compare?tab=photos&pair=' + s.pair}>
              see it then and now
            </a>
          </>
        )}
        {p && (
          <>
            , <a href={'#/profile/' + p.id}>{p.name}</a>
          </>
        )}
      </p>
    </>
  )
}

function Picture({
  s,
  works,
  wait,
  open,
}: {
  s: Stop
  works: Works
  // The list of pictures is still on its way.
  wait: boolean
  open: (id: string) => void
}) {
  const w = works.get(s.art),
    [bad, fail] = useState<string>()
  if (!w)
    return <div className="frame">{wait && <div className="blank" />}</div>
  const v = w.variants.at(-1)!
  return (
    <figure
      className="frame"
      style={{ '--ratio': v.w / v.h } as React.CSSProperties}
    >
      <button onClick={() => open(w.id)} aria-label={'Enlarge ' + w.title}>
        <img
          key={w.id}
          src={src(w)}
          srcSet={srcset(w)}
          sizes="(max-width: 960px) 100vw, 56vw"
          width={v.w}
          height={v.h}
          alt={w.alt}
          onError={() => fail(w.id)}
        />
      </button>
      {bad === w.id && <p role="alert">The picture did not load.</p>}
      <figcaption>
        {w.creator || w.provider}, <a href={w.terms}>{w.license}</a>
      </figcaption>
    </figure>
  )
}

// Where the globe stands, clear of the words.
function above(words: HTMLElement): Partial<View> {
  const w = innerWidth,
    h = low(),
    put = (x: number, y: number, r: number) =>
      settle({ x, y, fit: r / (0.41 * Math.min(w, h)) })
  if (stacked()) return put(0, -0.225, Math.min(w * 0.42, h * 0.17))
  // The words run down beside it. The style sheet has the same line.
  if (h <= 560) return put(0.29, 0, Math.min(w * 0.17, (h - 124) / 2.25))
  // It takes the room above the words, so that a stop fits into the window.
  const { left, right } = words.getBoundingClientRect(),
    rows = [...words.children].map((e) => e.getBoundingClientRect()),
    long = rows.at(-1)!.bottom - rows[0].top,
    top = bar('--top') + 9,
    r = Math.max(
      60,
      Math.min((right - left) / 2, h * 0.265, (h - top - 120 - long) / 2),
    )
  words.style.setProperty('--globe', 2 * r + 'px')
  return put((left + right) / 2 / w - 0.5, (top + r) / h - 0.5, r)
}
function Reader({
  path,
  list,
  at,
  works,
  wait,
}: {
  path?: Path
  list: Stop[]
  at: number
  works: Works
  wait: boolean
}) {
  const { ready, year, geometry, failed } = useDirector(),
    size = useSize(),
    s = list[at],
    { open, show, close } = useWork(),
    title = useRef<HTMLHeadingElement>(null),
    words = useRef<HTMLElement>(null),
    last = useRef(at),
    placed = useMemo(() => list.filter(spotOf), [list]),
    here = spotOf(s),
    next = path && journeys[(journeys.indexOf(path) + 1) % journeys.length]
  const step = (n: number) => {
    const to = list[at + n]
    if (to && path) note(`#/tours?path=${path.id}&item=${to.id}`)
  }
  useEffect(() => {
    clear()
    return clear
  }, [])
  useEffect(() => {
    document.title =
      s.title + (path ? ' · ' + path.title : '') + ' · Earth Through Time'
    if (last.current !== at) {
      // Read out the new stop without moving the page's controls.
      scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' })
      title.current?.focus({ preventScroll: true })
    }
    // The next picture, ahead of time.
    const w = works.get(list[at + 1]?.art)
    if (w) {
      const i = new Image()
      i.sizes = '56vw'
      i.srcset = srcset(w)
    }
  }, [s, at, list, path, works])
  useEffect(() => {
    void go(
      mapOf(s.year),
      stacked() ? undefined : { x: innerWidth * 0.8, y: innerHeight * 0.34 },
    )
  }, [s])
  useEffect(() => {
    if (!ready) return
    const [lon, lat] = lookAt(s)
    void pose(
      { lon, lat, zoom: 1, tilt: 0, flat: 0, ...above(words.current!) },
      1600,
    )
  }, [s, ready])
  // The words can take one more line once the map or the works have come.
  useEffect(() => {
    if (ready) seat(above(words.current!))
  }, [ready, geometry, works, size])
  useEffect(() => {
    if (!ready) return
    const reach = here ? placed.indexOf(s) : -1,
      before = placed.filter((p) => list.indexOf(p) < at).length
    overlay?.set({
      names: false,
      pins: placed.map((p) => ({
        id: p.id,
        at: spotOf(p)!,
        label: p === s ? p.title : undefined,
        kind: p === s ? 'here' : 'stop',
      })),
      chain: placed.map((p) => spotOf(p)!),
    })
    const to = Math.max(0, reach >= 0 ? reach : before - 1),
      from = last.current < at ? Math.max(0, to - (reach >= 0 ? 1 : 0)) : to
    last.current = at
    return trace(from, to, 1500)
  }, [s, at, ready, placed, list, here])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        document.querySelector('dialog[open]') ||
        /^(INPUT|SELECT|TEXTAREA)$/.test((e.target as HTMLElement).tagName)
      )
        return
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })
  return (
    <main id="main" tabIndex={-1} className="trip">
      <header>
        <Year s={s} />
        <h1 ref={title} tabIndex={-1}>
          {s.title}
        </h1>
      </header>
      <Picture s={s} works={works} wait={wait} open={show} />
      <article ref={words}>
        <Words s={s} works={works} />
        <p className="fine map">
          {year !== mapOf(s.year)
            ? ''
            : geometry?.year === year
              ? `The globe shows ${say(year)}, ${survey(year).source}. `
              : failed === year
                ? ''
                : `Loading the map of ${say(year)}. `}
          {!here && 'This stop has no single place on it. '}
          {placed.length > 1 &&
            'The line follows the reading order. It is not a route.'}
        </p>
      </article>
      <nav className="track" aria-label={path?.title ?? 'Stops'}>
        {path ? (
          <>
            <a href="#/tours" className="up">
              {path.title}
            </a>
            <ol>
              {list.map((p, i) => (
                <li key={p.id}>
                  <button
                    aria-current={i === at ? 'step' : undefined}
                    aria-label={p.title}
                    onClick={() => step(i - at)}
                  >
                    <i
                      style={{ background: wear(p.year)['--ground' as never] }}
                    />
                    <span>{p.title}</span>
                  </button>
                </li>
              ))}
            </ol>
            <span className="moves">
              <Step
                way="left"
                label="Previous stop"
                end={!at}
                go={() => step(-1)}
              />
              {list[at + 1] ? (
                <button className="solid" onClick={() => step(1)}>
                  Next stop
                  <Icon name="right" />
                </button>
              ) : (
                <a className="solid" href={'#/tours?path=' + next!.id}>
                  {next!.title}
                  <Icon name="right" />
                </a>
              )}
            </span>
          </>
        ) : (
          <>
            <a href="#/tours" className="up">
              All tours
            </a>
            <span className="moves">
              <button className="solid" onClick={another}>
                Take me somewhere else
              </button>
            </span>
          </>
        )}
      </nav>
      {open && works.size > 0 && (
        <Lightbox
          list={list.map((p) => works.get(p.art)!).filter(Boolean)}
          id={open}
          show={show}
          close={close}
        />
      )}
    </main>
  )
}
export default function Journeys() {
  const { query } = useRoute(),
    { works, failed, retry } = useWorks(),
    map = useMemo(() => new Map(works?.map((w) => [w.id, w])), [works]),
    path = journeys.find((j) => j.id === query.get('path')),
    item = get(query.get('item') ?? ''),
    list = useMemo(
      () => (path ? stopsOf(path) : item ? [item] : []),
      [path, item],
    )
  return (
    <>
      {list.length ? (
        <Reader
          key={path?.id ?? 'one'}
          path={path}
          list={list}
          at={path ? Math.max(0, list.indexOf(item!)) : 0}
          works={map}
          wait={!works && !failed}
        />
      ) : (
        <Index works={works} />
      )}
      {failed && (
        <div className="alert plate" role="alert">
          The pictures did not load.
          <button className="text" onClick={retry}>
            Try again
          </button>
        </div>
      )}
    </>
  )
}
