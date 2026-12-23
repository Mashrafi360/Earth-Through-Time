import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  clear,
  frame,
  go,
  label,
  overlay,
  planet,
  pose,
  useDirector,
} from '../app/director'
import { Foot } from '../app/Foot'
import { Outline } from '../app/Outline'
import { useShapes } from '../app/shapes'
import { Lost } from '../app/Lost'
import { at, useRoute } from '../app/route'
import { mark } from '../app/opened'
import { low, useSize } from '../app/size'
import { settle } from '../world/seat'
import {
  entity,
  profiles,
  span,
  type Profile,
  type Summary,
} from '../library/records'
import { useRecord } from '../library/useRecord'
import { MODERN } from '../dates'
import type { View } from '../planet/camera'
import { Crumb } from '../app/Crumb'
import { journeys } from '../discover/routes'
import stopsData from '../discover/stops.json'
import notes from '../studies/notes.json'
import people from '../studies/people.json'
import { brief, link, moments } from '../time/moments'
import { digits, era, say, survey } from '../time/words'
import { all } from '../world/annals'
import { pictures, useWorks } from '../world/art'
import { Outlines } from '../world/Plate'
import { nearest, stacked } from '../app/director'
import { Wall } from '../gallery/Wall'
import { Lightbox, useWork } from '../gallery/Lightbox'
import '../gallery/gallery.css'
import sites from './sites.json'
import './story.css'

type Step = {
  key: string
  year?: number
  about?: boolean
  title: string
  text: string
  map: number
  extra?: ReactNode
}
const site = (id: string) =>
  (
    sites as unknown as Record<
      string,
      { name: string; at: [number, number]; source: string }
    >
  )[id]
const real = (y: number) => (y === MODERN || y === 0 ? 2022 : y)
// The mapped date closest to a moment in the story.
function chart(p: Summary, year: number) {
  if (!p.maps.length) return nearest(year)
  const y = p.maps.reduce((a, b) =>
    Math.abs(real(b[0]) - year) < Math.abs(real(a[0]) - year) ? b : a,
  )[0]
  return y || MODERN
}
const codeAt = (p: Summary, y: number) =>
  p.maps.find(([a]) => (a || MODERN) === y)?.[1]

// The title keeps to the space beside the planet, so its size depends on the
// longest word and on how many lines the name will take.
const widest = (name: string) =>
  Math.max(...name.split(/[ -]/).map((w) => w.length))
function lines(name: string) {
  let count = 1,
    used = 0
  for (const w of name.split(/[ -]/)) {
    if (used && used + 1 + w.length > widest(name)) {
      count++
      used = 0
    }
    used += w.length + (used ? 1 : 0)
  }
  return count
}

// On phones the planet fills the space the title and the summary leave.
function between(title: HTMLElement): Partial<View> {
  const [name, words] = [...title.children].map((e) =>
      e.getBoundingClientRect(),
    ),
    top = name.bottom + scrollY + 12,
    // Its lower edge goes a little behind the card.
    foot = Math.min(low() - 12, words.top + scrollY + 14),
    r = Math.max(84, Math.min(innerWidth * 0.56, (foot - top) / 2))
  return {
    x: 0,
    y: (top + foot) / 2 / low() - 0.5,
    fit: r / (0.41 * Math.min(innerWidth, low())),
  }
}
export default function Story() {
  const id = useRoute().parts[0],
    p = entity(id ?? '')
  if (!p)
    return (
      <Lost title="No such story">
        <p>This atlas has no page under that name.</p>
        <a className="solid" href="#/people">
          See all civilizations
        </a>
      </Lost>
    )
  return <Told key={p.id} p={p} />
}
function Told({ p }: { p: Summary }) {
  const { value: record, failed, retry } = useRecord<Profile>(p.id),
    { geometry, year, ready, failed: noMap } = useDirector(),
    { works, failed: noArt, retry: moreArt } = useWorks(),
    shapes = useShapes(),
    size = useSize(),
    art = useMemo(() => pictures(works, p.id), [works, p.id]),
    [active, setActive] = useState(0),
    // The next part of the page has covered the map.
    [past, setPast] = useState(false),
    [chosen, choose] = useState<number>(),
    { open, show, close } = useWork(),
    head = useRef<HTMLElement>(null),
    box = useRef<HTMLDivElement>(null)
  const steps = useMemo<Step[]>(() => {
    if (!record) return []
    const last = p.end?.year ?? 2022,
      known = all
        .filter(
          (m) =>
            record.events.some((e) => e.date.year === m.year) &&
            (m.entity === p.id || m.id.startsWith(p.id)),
        )
        .map((m) => ({
          m,
          e: record.events.find((e) => e.date.year === m.year)!,
        })),
      // Shared events are stored once, under the first society involved.
      told = record.events.map((e) => ({
        e,
        title:
          known.find(({ m }) => m.year === e.date.year)?.m.title ?? e.title,
      })),
      mid = Math.round((p.start.year + last) / 2)
    return [
      {
        key: 'origins',
        year: p.start.year,
        about: p.start.precision !== 'year',
        title: 'Beginnings',
        text: record.origins,
        map: chart(p, p.start.year),
      },
      ...told.map(({ e, title }, i) => ({
        key: 'e' + i,
        year: e.date.year,
        about: e.date.precision !== 'year',
        title,
        text: e.text,
        map: chart(p, e.date.year),
      })),
      {
        key: 'development',
        title: 'What changed along the way',
        text: record.development,
        map: chart(p, mid),
      },
      {
        key: 'legacy',
        year: p.end?.year,
        about: p.end?.precision !== 'year',
        title: p.end ? 'What came after' : 'Now',
        text: record.legacy,
        map: chart(p, last),
      },
    ]
  }, [record, p])
  const opening = chart(p, p.start.year),
    wanted = chosen ?? (active ? steps[active - 1]?.map : undefined) ?? opening,
    spot = site(p.id)
  useEffect(() => mark(`people/${p.id}`), [p])
  useEffect(() => {
    document.title = p.name + ' · Earth Through Time'
    clear()
    return clear
  }, [p])
  useEffect(() => {
    void go(wanted)
  }, [wanted])
  // Turn the planet to this society. Zoom in once the reading begins.
  const place =
    geometry?.year === wanted && year === wanted
      ? geometry.places.find((o) => o.gwcode === codeAt(p, wanted))
      : undefined
  useEffect(() => {
    if (!ready || year !== wanted) return
    const slim = stacked(),
      reading = active > 0
    // The card grows when its text comes, and the planet has what it leaves.
    if (slim && !reading && !record && !failed) return
    const least = Math.min(innerWidth, low()),
      seat = settle(
        slim
          ? reading
            ? { x: 0, y: -0.12, fit: 1 }
            : between(head.current!)
          : reading
            ? { x: 0.24, y: 0.02, fit: 1 }
            : // Whole and inside the window. The title is sized to match.
              {
                x: 0.5 - (0.41 * 0.92 * least + 24) / innerWidth,
                y: 0.02,
                fit: 0.92,
              },
      )
    planet?.select(place?.gwcode)
    if (place) {
      const f = frame(place, seat, 5)
      void pose(
        reading ? { ...f, flat: 0 } : { ...f, zoom: 1, tilt: 0, flat: 0 },
        1500,
      )
    } else if (spot)
      void pose(
        {
          lon: spot.at[0],
          lat: spot.at[1],
          zoom: reading ? 3.4 : 1,
          tilt: reading ? 24 : 0,
          flat: 0,
          ...seat,
        },
        1500,
      )
    overlay?.set({
      pins: spot
        ? [{ id: 'site', at: spot.at, label: spot.name, kind: 'capital' }]
        : [],
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place?.gwcode, wanted, year, ready, active > 0, size, !record, !failed])
  useEffect(() => {
    const items = box.current?.querySelectorAll<HTMLElement>('[data-step]')
    if (!items?.length) return
    const read = () => {
      const line = innerHeight * 0.6
      let n = 0
      items.forEach((e, i) => {
        if (e.getBoundingClientRect().top < line) n = i + 1
      })
      setActive((a) => {
        if (a !== n) choose(undefined)
        return n
      })
      setPast(
        box.current!.getBoundingClientRect().bottom <
          (stacked() ? 130 : innerHeight),
      )
    }
    let frame = 0
    const scroll = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0
        read()
      })
    }
    read()
    addEventListener('scroll', scroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', scroll)
    }
  }, [steps, size])
  const questions = notes.filter((n) => n.entity === p.id),
    turning = moments.filter(
      (m) =>
        m.of.includes(p.id) &&
        m.year >= p.start.year &&
        m.year <= (p.end?.year ?? 2026),
    ),
    who = people.filter((o) => o.entity === p.id),
    [a, b] = [p.start.year, p.end?.year ?? 2026],
    // Societies that shared the most years, one for each region.
    peers = profiles
      .filter((o) => o.id !== p.id)
      .map((o) => ({
        o,
        shared: Math.min(b, o.end?.year ?? 2026) - Math.max(a, o.start.year),
      }))
      .filter((o) => o.shared > 0)
      .sort((x, y) => y.shared - x.shared)
      .filter((x, i, l) => l.findIndex((y) => y.o.region === x.o.region) === i)
      .slice(0, 6),
    mine = new Set(works?.filter((w) => w.entity === p.id).map((w) => w.id)),
    trips = journeys.filter((j) =>
      j.ids.some((s) => mine.has(stopsData.find((o) => o.id === s)?.art ?? '')),
    )
  return (
    <main id="main" tabIndex={-1} className="story">
      <Crumb to="Civilizations" href="#/people" />
      <header className="title" ref={head}>
        <h1
          style={
            {
              '--n': widest(p.name),
              '--l': lines(p.name),
            } as React.CSSProperties
          }
        >
          {p.name}
        </h1>
        <div>
          <p className="kind">
            {p.type}, {p.region}, {span(p)}
          </p>
          {record && <p className="overview">{record.overview}</p>}
          {failed && (
            <p className="overview" role="alert">
              This story did not load.{' '}
              <button className="text" onClick={retry}>
                Try again
              </button>
            </p>
          )}
        </div>
      </header>
      {record && (
        <>
          <div className="telling" ref={box}>
            {steps.map((s, i) => (
              <section
                key={s.key}
                data-step
                className={i + 1 === active ? 'now' : ''}
              >
                {s.year !== undefined && (
                  <p className="display year">
                    {s.about && <small>about</small>}
                    {digits(s.year)}
                    <small>{era(s.year)}</small>
                  </p>
                )}
                <h2>{s.title}</h2>
                <p>{s.text}</p>
                {s.key === 'development' && (
                  <dl>
                    <dt>Rule</dt>
                    <dd>{record.government}</dd>
                    <dt>Centres</dt>
                    <dd>{record.places}</dd>
                    <dt>Reach</dt>
                    <dd>{record.extent}</dd>
                  </dl>
                )}
                {s.key === 'legacy' && p.maps.length > 1 && (
                  <>
                    <h3>Its outline over time</h3>
                    <Outlines p={p} year={wanted} pick={choose} />
                  </>
                )}
              </section>
            ))}
          </div>
          <p className={'globe' + (active && !past ? ' on' : '')}>
            {place ? (
              <>
                {label(place, wanted)} in {say(wanted)}, {survey(wanted).source}
                . <a href={at(wanted, place.gwcode)}>Open this map</a>
              </>
            ) : noMap === wanted ? (
              `The map of ${say(wanted)} did not load`
            ) : geometry?.year !== wanted ? (
              'Loading the map of ' + say(wanted)
            ) : (
              spot && (
                <>
                  {spot.name}, <a href={spot.source}>location</a>. World map of{' '}
                  {say(wanted)}, which has no outline for {p.name}.
                </>
              )
            )}
          </p>
          <div className="after plate">
            {turning.length > 0 && (
              <section className="ask">
                <h2>Turning points</h2>
                <ul className="list dated">
                  {turning.map((m) => (
                    <li key={m.id}>
                      <a href={link(m)}>
                        <small>{brief(m)}</small>
                        {m.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {(art.length > 0 || noArt) && (
              <section>
                <h2>What survives</h2>
                {noArt ? (
                  <p>
                    The pictures did not load.{' '}
                    <button className="text" onClick={moreArt}>
                      Try again
                    </button>
                  </p>
                ) : (
                  <Wall works={art} open={show} height={300} />
                )}
              </section>
            )}
            {questions.map((n) => (
              <section className="ask" key={n.id}>
                <h2>{n.q}</h2>
                <div>
                  <p>{n.text}</p>
                  <p className="fine">
                    {n.scope}, <a href={n.ref}>source</a>
                  </p>
                </div>
              </section>
            ))}
            {(who.length > 0 || record.links.length > 0) && (
              <section className="ask">
                <h2>{who.length ? 'Names to know' : 'Tied to'}</h2>
                <ul className="list">
                  {who.map((o) => (
                    <li key={o.id}>
                      <span>
                        <b>{o.name}</b> {o.role}
                        {o.year ? ', ' + say(o.year) : ''}
                      </span>
                    </li>
                  ))}
                  {record.links.map((l) => {
                    const other = entity(l.a === p.id ? l.b : l.a)
                    return (
                      <li key={l.a + l.b + l.start.year}>
                        <span>
                          <b>
                            <a href={'#/profile/' + other?.id}>{other?.name}</a>
                          </b>{' '}
                          {l.text}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}
            {peers.length > 0 && (
              <section>
                <h2>Alive at the same time</h2>
                <ul className="peers">
                  {peers.map(({ o, shared }) => (
                    <li key={o.id}>
                      <a href={'#/profile/' + o.id}>
                        {shapes?.[o.id] ? (
                          <Outline id={o.id} />
                        ) : (
                          <span className="none" />
                        )}
                        <b>{o.name}</b>
                        <small>
                          {o.region}, {shared.toLocaleString('en')} shared years
                        </small>
                      </a>
                    </li>
                  ))}
                </ul>
                <a
                  className="text"
                  href={`#/compare?tab=societies&a=${p.id}&b=${peers[0].o.id}`}
                >
                  Compare {p.name} with {peers[0].o.name}
                </a>
              </section>
            )}
            {trips.length > 0 && (
              <section className="ask">
                <h2>In these tours</h2>
                <ul className="list">
                  {trips.map((j) => (
                    <li key={j.id}>
                      <a href={'#/tours?path=' + j.id}>
                        <span>
                          <b>{j.title}</b>
                          <br />
                          {j.description}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section className="ask sources">
              <h2>Sources</h2>
              <div>
                <p>
                  {record.names?.map((n) => n.name).join(', ')}
                  {p.aliases.length
                    ? ' (also ' + p.aliases.join(', ') + ')'
                    : ''}
                  . Dates and wording were last reviewed on {record.reviewed}.
                </p>
                {record.uncertainty && <p>{record.uncertainty}</p>}
                {record.capitals.length > 0 && (
                  <p>
                    Recorded capitals:{' '}
                    {record.capitals
                      .map((c) => `${c.name}, ${say(c.year)}`)
                      .join('; ')}
                    .
                  </p>
                )}
                <ul>
                  {Object.entries(record.sources).map(([k, u]) => (
                    <li key={k}>
                      <a href={u}>{new URL(u).hostname.replace('www.', '')}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
          <Foot />
        </>
      )}
      {open && works && (
        <Lightbox list={art} id={open} show={show} close={close} />
      )}
    </main>
  )
}
