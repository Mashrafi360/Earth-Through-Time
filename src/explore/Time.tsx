import { useEffect, useMemo, useState } from 'react'
import { clear, dress, go, nearest, veil } from '../app/director'
import { Crumb } from '../app/Crumb'
import { Foot } from '../app/Foot'
import { Icon } from '../app/Icon'
import { Lost } from '../app/Lost'
import { useSeen } from '../app/opened'
import { at, useRoute } from '../app/route'
import { Seen } from '../app/Seen'
import { span } from '../library/records'
import crowd from '../play/crowd.json'
import { Dots } from '../time/Dots'
import { link, tours, when, type Moment } from '../time/moments'
import { periods, type Period } from '../time/periods'
import { say } from '../time/words'
import type { Work } from '../visual/catalog'
import { src, srcset, useWorks } from '../world/art'
import { Cut, find, thingAt } from '../world/things'
import { heroes } from './cast'
import { TourCover } from './Covers'
import { Sign } from './Sign'
import { eventsOf, paint, peopleOf } from './spans'
import './explore.css'

function Card({ m, art, seen }: { m: Moment; art?: Work; seen: boolean }) {
  return (
    <li>
      <a href={link(m)}>
        {art ? (
          <img
            src={src(art, 360)}
            srcSet={srcset(art)}
            sizes="(max-width: 560px) 44vw, (max-width: 960px) 30vw, 22vw"
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : (
          <Dots at={[m.at]} near />
        )}
        <span className="happened">
          {when(m)}
          {seen && <Seen />}
        </span>
        <b>{m.title}</b>
        <small>{m.place}</small>
      </a>
    </li>
  )
}
const people = (low: number, high: number) => {
  const f = (n: number) =>
    n >= 1000 ? +(n / 1000).toFixed(1) + ' billion' : n + ' million'
  return low === high
    ? f(low)
    : high < 1000
      ? `${low} to ${high} million`
      : `${f(low)} to ${f(high)}`
}
// The world population at the first and last published dates of a period.
function alive(p: Period) {
  const rows = (crowd as [number, number, number][]).filter(
    ([y]) => y >= p.from && y <= p.to,
  )
  return [rows[0], rows.at(-1)!].filter((r, i, l) => !i || r !== l[0])
}
export default function Time() {
  const { parts } = useRoute(),
    p = periods.find((p) => p.id === parts[0])
  if (!p)
    return (
      <Lost title="No such time">
        <p>This atlas has no page under that name.</p>
        <a className="solid" href="#/explore">
          Pick a time
        </a>
      </Lost>
    )
  return <Told key={p.id} p={p} />
}
function Told({ p }: { p: Period }) {
  const { works } = useWorks(),
    art = useMemo(() => new Map(works?.map((w) => [w.id, w])), [works]),
    seen = useSeen(),
    [all, setAll] = useState(false),
    events = eventsOf(p),
    folk = peopleOf(p),
    // The ones with a mapped outline come first, so the row starts full.
    ordered = [
      ...folk.filter((o) => o.maps.length),
      ...folk.filter((o) => !o.maps.length),
    ],
    walks = tours.filter(
      (t) =>
        t.id !== 'big' &&
        t.ids.filter((id) => events.some((m) => m.id === id)).length > 2,
    ),
    i = periods.indexOf(p),
    map = nearest(Math.min(2019, events[Math.floor(events.length / 2)].year)),
    few = 12
  useEffect(() => {
    document.title = p.name + ' · Earth Through Time'
    clear()
    veil(1)
    void go(map).then((ok) => {
      if (ok) dress(map)
    })
    return () => veil(0)
  }, [p, map])
  return (
    <main id="main" tabIndex={-1} className="period" style={paint(p)}>
      <header className="stand">
        <Crumb to="Explore" />
        <p className="dates">{p.dates}</p>
        <h1>{p.name}</h1>
        <p className="gist">{p.text}</p>
        <a className="solid" href={at(map)}>
          See it on the globe
        </a>
        <ul aria-label="Things made in this time">
          {heroes[p.id].map((id, n) => {
            const f = find(id)
            return (
              <li key={id} style={{ '--i': n } as React.CSSProperties}>
                <a href={thingAt(id)}>
                  <Cut id={id} eager />
                  <span>
                    <b>{f.name}</b>
                    <small>{f.date}</small>
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </header>
      <section className="happenings plate" aria-labelledby="happened">
        <h2 id="happened">What happened</h2>
        <ol className="cards">
          {events.map((m) => (
            <Card
              key={m.id}
              m={m}
              art={art.get(m.art ?? '')}
              seen={seen.has(`event/${m.id}`)}
            />
          ))}
        </ol>
      </section>
      <section className="folk" aria-labelledby="folk">
        <h2 id="folk">Who was there</h2>
        <p className="gist">
          {alive(p)
            .map(([y, a, b]) => `${people(a, b)} people in ${say(y)}`)
            .join(', ')
            .replace(/^./, (c) => c.toUpperCase())}
          , as far as researchers can tell.{' '}
          <a href="#/play/alive">See everyone alive</a>
        </p>
        <ul className="outlined">
          {(all ? ordered : ordered.slice(0, few)).map((o) => (
            <li key={o.id}>
              <a href={'#/profile/' + o.id}>
                <Sign id={o.id} works={works} />
                <b>
                  {o.name}
                  {seen.has(`people/${o.id}`) && <Seen />}
                </b>
                <small>{span(o)}</small>
              </a>
            </li>
          ))}
        </ul>
        {folk.length > few && (
          <button
            className="solid"
            aria-expanded={all}
            onClick={() => setAll(!all)}
          >
            {all ? 'Show fewer' : `Show all ${folk.length}`}
          </button>
        )}
      </section>
      {walks.length > 0 && (
        <section className="shelf plate" aria-labelledby="walks">
          <header>
            <h2 id="walks">Tours through this time</h2>
            <a className="text" href="#/tours">
              All tours
            </a>
          </header>
          <ul className="covers">
            {walks.slice(0, 4).map((t) => (
              <TourCover key={t.id} t={t} />
            ))}
          </ul>
        </section>
      )}
      <nav className="next-times" aria-label="Other times">
        {[periods[i - 1], periods[i + 1]].map((o, n) =>
          o ? (
            <a
              key={o.id}
              href={'#/time/' + o.id}
              style={paint(o)}
              className={n ? 'later' : 'earlier'}
            >
              <small>{n ? 'Next' : 'Before'}</small>
              <span className="display">{o.name}</span>
              <Icon name={n ? 'right' : 'left'} />
              <Cut id={heroes[o.id][0]} />
            </a>
          ) : (
            <a
              key={n}
              href="#/explore"
              className={n ? 'later' : 'earlier'}
              style={paint(p)}
            >
              <small>{n ? 'That was the last one' : 'This is the first'}</small>
              <span className="display">All seven times</span>
              <Icon name={n ? 'right' : 'left'} />
            </a>
          ),
        )}
      </nav>
      <Foot />
    </main>
  )
}
