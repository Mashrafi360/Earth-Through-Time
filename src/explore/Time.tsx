import { useMemo, useState } from 'react'
import { nearest, useCover } from '../app/director'
import { Crumb } from '../app/Crumb'
import { Foot } from '../app/Foot'
import { Icon } from '../app/Icon'
import { Lost } from '../app/Lost'
import { useSeen } from '../app/opened'
import { at, useRoute } from '../app/route'
import { Seen } from '../app/Seen'
import crowd from '../compare/crowd.json'
import { brief, link, tours, type Moment } from '../time/moments'
import { periods, type Period } from '../time/periods'
import { say } from '../time/words'
import type { Work } from '../visual/catalog'
import { src, useWorks } from '../world/art'
import { Sky } from '../world/Sky'
import { Cut, find, thingAt } from '../world/things'
import { heroes } from './cast'
import { Night, views } from './Night'
import { TourCover } from './Covers'
import { Signs } from './Sign'
import { eventsOf, mid, paint, peopleOf } from './spans'
import './explore.css'

// One line of the story: when, what and where, with a picture if there is one.
function Row({ m, art, seen }: { m: Moment; art?: Work; seen: boolean }) {
  return (
    <li>
      <a href={link(m)}>
        <span className="happened">{brief(m)}</span>
        <span className="did">
          <b>
            {m.title}
            {seen && <Seen />}
          </b>
          <small>{m.place}</small>
        </span>
        {art && (
          <img src={src(art, 360)} alt="" loading="lazy" decoding="async" />
        )}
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
  useCover(p.name, mid(p))
  return (
    <main id="main" tabIndex={-1} className="period" style={paint(p)}>
      <header className="stand">
        <div className="over-all" aria-hidden="true">
          <Sky />
        </div>
        <Crumb to="Times" href="#/explore" />
        <p className="dates">{p.dates}</p>
        <h1>{p.name}</h1>
        <p className="gist">{p.text}</p>
        <a className="solid" href={at(map)}>
          See it on the globe
        </a>
        <figure>
          <Night of={p.id} />
          <figcaption>
            {views[p.id][1].replace(/^./, (c) => c.toUpperCase())}, drawn for
            this atlas
          </figcaption>
        </figure>
      </header>
      <section className="happenings" aria-labelledby="happened">
        <h2 id="happened">What happened</h2>
        <ol className="told-in-order">
          {events.map((m) => (
            <Row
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
          <a href="#/compare?tab=alive">See everyone alive</a>
        </p>
        <Signs of={all ? ordered : ordered.slice(0, few)} works={works} />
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
      <section className="made-then" aria-labelledby="made">
        <h2 id="made">Made in this time</h2>
        <ul>
          {heroes[p.id].map((id) => {
            const f = find(id)
            return (
              <li key={id}>
                <a href={thingAt(id)}>
                  <Cut id={id} />
                  <span>
                    <b>{f.name}</b>
                    <small>{f.date}</small>
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </section>
      {walks.length > 0 && (
        <section className="shelf" aria-labelledby="walks">
          <h2 id="walks">Tours through this time</h2>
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
              <Night of={o.id} />
              <small>{n ? 'Next' : 'Before'}</small>
              <span className="display">{o.name}</span>
              <Icon name={n ? 'right' : 'left'} />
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
