import { useEffect, useMemo, useRef, useState } from 'react'
import {
  clear,
  go,
  mapOf,
  overlay,
  pose,
  still,
  useDirector,
  veil,
  wear,
} from '../app/director'
import { Foot } from '../app/Foot'
import { Icon } from '../app/Icon'
import { note, useRoute, visit } from '../app/route'
import { useSize } from '../app/size'
import {
  draw,
  get,
  journeys,
  stops as allStops,
  stories,
  type Stop,
} from '../discover/routes'
import { Lightbox } from '../gallery/Lightbox'
import { entity } from '../library/records'
import { say, survey } from '../time/words'
import type { Work } from '../visual/catalog'
import { src, srcset, useWorks } from '../world/art'
import '../gallery/gallery.css'
import { dated } from './dated'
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
export const surprise = () => {
  const s = draw(allStops, seen)
  if (s) visit('#/discover?item=' + s.id)
}

function Strip({ list, works }: { list: Stop[]; works: Works }) {
  return (
    <span className="strip" aria-hidden="true">
      {list.map((s) => {
        const w = works.get(s.art),
          v = w?.variants.at(-1)
        return (
          <span
            key={s.id}
            style={{ '--r': v ? v.w / v.h : 1.3 } as React.CSSProperties}
          >
            {w && (
              <img
                src={src(w, 360)}
                srcSet={srcset(w)}
                sizes="(max-width: 960px) 50vw, 24vw"
                alt=""
                loading="lazy"
                decoding="async"
              />
            )}
          </span>
        )
      })}
    </span>
  )
}

function Index({ works }: { works: Works }) {
  const { ready } = useDirector(),
    [active, activate] = useState(0),
    page = useRef<HTMLDivElement>(null),
    list = journeys[active]
  useEffect(() => {
    document.title = 'Stories · Earth Through Time'
    clear()
    const read = () => {
      frame = 0
      let n = 0
      page.current?.querySelectorAll('[data-trip]').forEach((e, i) => {
        if (e.getBoundingClientRect().top < innerHeight * 0.52) n = i
      })
      activate(n)
      // The pairs below fill the page, so the planet steps aside.
      const pairs = page.current?.querySelector('.pairs')
      veil(
        innerWidth <= 960 ||
          (pairs && pairs.getBoundingClientRect().top < innerHeight * 0.75)
          ? 1
          : 0,
      )
    }
    let frame = 0
    const scroll = () => {
      frame ||= requestAnimationFrame(read)
    }
    read()
    addEventListener('scroll', scroll, { passive: true })
    addEventListener('resize', scroll)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', scroll)
      removeEventListener('resize', scroll)
      clear()
    }
  }, [])
  useEffect(() => {
    if (!ready) return
    const all = stopsOf(list),
      placed = all.filter(spotOf),
      first = placed[0] ?? all[0],
      [lon, lat] = lookAt(first)
    void go(mapOf(first.year))
    void pose(
      { lon, lat, zoom: 1, tilt: 0, flat: 0, x: 0.255, y: 0.02, fit: 0.98 },
      1500,
    )
    overlay?.set({
      names: false,
      pins: placed.map((s) => ({
        id: s.id,
        at: spotOf(s)!,
        label: s.title,
        kind: 'stop',
      })),
      chain: placed.map((s) => spotOf(s)!),
    })
    return trace(0, placed.length - 1, 1900)
  }, [list, ready])
  return (
    <main id="main" tabIndex={-1} className="trips" ref={page}>
      <header>
        <h1>Stories</h1>
        <p>
          {journeys.length} journeys through {allStops.length} places, objects
          and photographs.
        </p>
        <button className="solid" onClick={surprise}>
          Take me somewhere
        </button>
      </header>
      <ol className="paths">
        {journeys.map((j, i) => (
          <li key={j.id} data-trip className={i === active ? 'now' : ''}>
            <a href={'#/discover?path=' + j.id}>
              <h2>{j.title}</h2>
              <p>{j.description}</p>
              <Strip list={stopsOf(j)} works={works} />
            </a>
          </li>
        ))}
      </ol>
      <section className="pairs plate">
        <h2>Two things, side by side</h2>
        <ul>
          {stories.map((j) => (
            <li key={j.id}>
              <a href={'#/discover?path=' + j.id}>
                <Strip list={stopsOf(j)} works={works} />
                <h3>{j.title}</h3>
                <p>{j.description}</p>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <Foot />
    </main>
  )
}
// Draw the reading line up to a stop. Returns a way to cancel it.
function trace(from: number, to: number, time: number) {
  if (still.matches) {
    overlay?.set({ chainTo: to })
    return
  }
  let frame = 0
  const start = performance.now(),
    step = (now: number) => {
      const t = Math.min(1, (now - start) / time),
        e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
      overlay?.set({ chainTo: from + (to - from) * e })
      if (t < 1) frame = requestAnimationFrame(step)
    }
  overlay?.set({ chainTo: from })
  frame = requestAnimationFrame(step)
  return () => cancelAnimationFrame(frame)
}
function Year({ s }: { s: Stop }) {
  const d = dated(s.date, s.year)
  return (
    <p
      className="display year"
      key={s.id}
      style={{ '--len': Math.max(5, d.main.length) } as React.CSSProperties}
    >
      {d.pre && <small>{d.pre}</small>} {d.main}{' '}
      {d.post && <small>{d.post}</small>}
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
  open,
}: {
  s: Stop
  works: Works
  open: (id: string) => void
}) {
  const w = works.get(s.art)
  if (!w) return <div className="frame" />
  const v = w.variants.at(-1)!
  return (
    <figure className="frame">
      <button onClick={() => open(w.id)} aria-label={'Enlarge ' + w.title}>
        <img
          key={w.id}
          src={src(w)}
          srcSet={srcset(w)}
          sizes="(max-width: 960px) 100vw, 56vw"
          width={v.w}
          height={v.h}
          alt={w.alt}
        />
      </button>
      <figcaption>
        {w.creator || w.provider}, <a href={w.terms}>{w.license}</a>
      </figcaption>
    </figure>
  )
}

function Reader({
  path,
  list,
  at,
  works,
}: {
  path?: Path
  list: Stop[]
  at: number
  works: Works
}) {
  const { ready, year, geometry } = useDirector(),
    size = useSize(),
    s = list[at],
    [open, setOpen] = useState<string>(),
    title = useRef<HTMLHeadingElement>(null),
    last = useRef(at),
    placed = useMemo(() => list.filter(spotOf), [list]),
    here = spotOf(s),
    next = path && journeys[(journeys.indexOf(path) + 1) % journeys.length]
  const step = (n: number) => {
    const to = list[at + n]
    if (to && path) note(`#/discover?path=${path.id}&item=${to.id}`)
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
    if (!ready) return
    const [lon, lat] = lookAt(s),
      slim = innerWidth <= 960,
      least = Math.min(innerWidth, innerHeight),
      radius = slim
        ? Math.min(innerWidth * 0.42, innerHeight * 0.17)
        : Math.min(innerWidth * 0.165, innerHeight * 0.265)
    void go(
      mapOf(s.year),
      slim ? undefined : { x: innerWidth * 0.8, y: innerHeight * 0.34 },
    )
    void pose(
      {
        lon,
        lat,
        zoom: 1,
        tilt: 0,
        flat: 0,
        x: slim ? 0 : 0.29,
        y: slim ? -0.225 : -0.135,
        fit: radius / (0.41 * least),
      },
      1600,
    )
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
  }, [s, at, ready, placed, list, here, size])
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
      <Picture s={s} works={works} open={setOpen} />
      <article>
        <Words s={s} works={works} />
        <p className="fine map">
          {year === mapOf(s.year) &&
            geometry?.year === year &&
            `The globe shows ${say(year)}, ${survey(year).source}. `}
          {!here && 'This stop has no single place on it. '}
          {placed.length > 1 &&
            'The line follows the reading order. It is not a route.'}
        </p>
      </article>
      <nav className="track" aria-label={path?.title ?? 'Stops'}>
        {path ? (
          <>
            <a href="#/discover" className="up">
              {path.title}
            </a>
            <ol>
              {list.map((p, i) => (
                <li key={p.id}>
                  <button
                    aria-current={i === at ? 'step' : undefined}
                    onClick={() => step(i - at)}
                  >
                    <i
                      style={{ background: wear(p.year)['--ground' as never] }}
                    />
                    {p.title}
                  </button>
                </li>
              ))}
            </ol>
            <span className="moves">
              <button
                className="square"
                onClick={() => step(-1)}
                disabled={!at}
                aria-label="Previous stop"
              >
                <Icon name="left" />
              </button>
              {list[at + 1] ? (
                <button className="solid" onClick={() => step(1)}>
                  Next stop
                  <Icon name="right" />
                </button>
              ) : (
                <a className="solid" href={'#/discover?path=' + next!.id}>
                  {next!.title}
                  <Icon name="right" />
                </a>
              )}
            </span>
          </>
        ) : (
          <>
            <a href="#/discover" className="up">
              All stories
            </a>
            <span className="moves">
              <button className="solid" onClick={surprise}>
                Take me somewhere else
              </button>
            </span>
          </>
        )}
      </nav>
      {open && (
        <Lightbox
          list={list.map((p) => works.get(p.art)!).filter(Boolean)}
          id={open}
          show={setOpen}
          close={() => setOpen(undefined)}
        />
      )}
    </main>
  )
}
// Two works on two grounds. Each half is painted in its own age.
function Pair({ path, works }: { path: Path; works: Works }) {
  const list = stopsOf(path),
    [open, setOpen] = useState<string>(),
    after = stories[(stories.indexOf(path) + 1) % stories.length]
  useEffect(() => {
    document.title = path.title + ' · Earth Through Time'
    clear()
    veil(1)
    void go(mapOf(list[0].year))
    return () => veil(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path])
  return (
    <main id="main" tabIndex={-1} className="pair">
      <header>
        <h1>{path.title}</h1>
        <div>
          <p>{path.description}</p>
          <p className="fine">{path.relation}</p>
        </div>
      </header>
      <div className="halves" key={path.id}>
        {list.map((s) => (
          <section key={s.id} style={wear(s.year)}>
            <Picture s={s} works={works} open={setOpen} />
            <div>
              <Year s={s} />
              <h2>{s.title}</h2>
              <Words s={s} works={works} />
            </div>
          </section>
        ))}
      </div>
      <nav className="track" aria-label="Pairs">
        <a href="#/discover" className="up">
          All stories
        </a>
        <span className="moves">
          <a className="solid" href={'#/discover?path=' + after.id}>
            {after.title}
            <Icon name="right" />
          </a>
        </span>
      </nav>
      {open && (
        <Lightbox
          list={list.map((p) => works.get(p.art)!).filter(Boolean)}
          id={open}
          show={setOpen}
          close={() => setOpen(undefined)}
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
    pair = stories.find((j) => j.id === query.get('path')),
    item = get(query.get('item') ?? ''),
    list = useMemo(
      () => (path ? stopsOf(path) : item ? [item] : []),
      [path, item],
    )
  return (
    <>
      {pair ? (
        <Pair key={pair.id} path={pair} works={map} />
      ) : list.length ? (
        <Reader
          key={path?.id ?? 'one'}
          path={path}
          list={list}
          at={path ? Math.max(0, list.indexOf(item!)) : 0}
          works={map}
        />
      ) : (
        <Index works={map} />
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
