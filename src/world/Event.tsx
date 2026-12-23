import { useEffect, useRef } from 'react'
import { Icon } from '../app/Icon'
import { MODERN } from '../dates'
import { mark, useSeen } from '../app/opened'
import { Step } from '../app/Step'
import { entity, span } from '../library/records'
import {
  brief,
  link,
  moment,
  moments,
  onMap,
  useWords,
  when,
  type Moment,
  type Tour,
} from '../time/moments'
import { periodOf, periods } from '../time/periods'
import { say, survey } from '../time/words'
import { useWorks } from './art'
import { Art, Panel } from './Plate'
import { Seen } from '../app/Seen'

// An encyclopedia page goes by its title, any other source by its address.
const name = (u: string) => {
  const { hostname, pathname } = new URL(u)
  return hostname.endsWith('wikipedia.org')
    ? decodeURIComponent(pathname.split('/').at(-1)!).replaceAll('_', ' ') +
        ' (Wikipedia)'
    : hostname.replace(/^(www|en)\./, '')
}
// One turning point: what happened, why it matters and where to go next.
export function Event({
  m,
  tour,
  year,
  close,
  step,
}: {
  m: Moment
  tour?: Tour
  year: number
  close: () => void
  step: (m: Moment) => void
}) {
  useEffect(() => mark(`event/${m.id}`), [m])
  const { words, failed, retry } = useWords(),
    { works, failed: noArt } = useWorks(),
    art = m.art ? works?.find((w) => w.id === m.art) : undefined,
    wait = !!m.art && !works && !noArt,
    list = tour ? tour.ids.map((id) => moment(id)!) : moments,
    i = list.indexOf(m),
    text = words?.[m.id],
    people = m.of.map((id) => entity(id)!).filter(Boolean)
  return (
    <Panel title={m.title} close={close} turn={m.id}>
      <Art w={art} wait={wait} />
      {(art || wait) && (
        <p className="shown">
          {art ? (
            <>
              <a href={'#/pictures?work=' + art.id}>{art.title}</a>, {art.date}
            </>
          ) : (
            'Loading the picture'
          )}
        </p>
      )}
      <div className="body event">
        {tour && (
          <p className="tour">
            <b>{tour.title}</b> Stop {i + 1} of {list.length}
            <span
              className="walked"
              style={{ width: ((i + 1) / list.length) * 100 + '%' }}
            />
          </p>
        )}
        <p className="display happened">{when(m)}</p>
        <h2>{m.title}</h2>
        <p className="fact">
          {m.place}
          {m.year !== year && (
            <span className="on-map">
              Map of {year === MODERN ? 'today' : say(year)}
            </span>
          )}
        </p>
        {text ? (
          <>
            <p>{text.what}</p>
            <h3>Why it matters</h3>
            <p>{text.why}</p>
          </>
        ) : failed ? (
          <p role="alert">
            The text did not load.{' '}
            <button className="text" onClick={retry}>
              Try again
            </button>
          </p>
        ) : (
          <p className="fact">Loading the story…</p>
        )}
        {/* The rest waits for the text, which would push it down. */}
        {(text || failed) && people.length > 0 && (
          <>
            <h3>Read more</h3>
            <ul className="list">
              {people.map((p) => (
                <li key={p.id}>
                  <a href={'#/profile/' + p.id}>
                    {p.name}
                    <small>{span(p)}</small>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
        {(text || failed) && (
          <p className="credit">
            {text && (
              <>
                Sources:{' '}
                {text.refs.map((u, n) => (
                  <span key={u}>
                    {n > 0 && ', '}
                    <a href={u}>{name(u)}</a>
                  </span>
                ))}
                .{' '}
              </>
            )}
            The map shows {say(year)}, {survey(year).source}.
            {/* Gregory's calendar began on 15 October 1582. */}
            {m.day?.[1] && m.year < 1582
              ? ' The day follows the Julian calendar, which was in use then.'
              : ''}
            {art && (
              <>
                {' '}
                Picture: {art.creator}. {art.provider}, {art.license}.
              </>
            )}
          </p>
        )}
      </div>
      <nav className="turns" aria-label={tour?.title ?? 'Turning points'}>
        <Step
          way="left"
          label="Previous event"
          end={!i}
          go={() => step(list[i - 1])}
        />
        {list[i + 1] ? (
          <button className="solid" onClick={() => step(list[i + 1])}>
            <span>
              Next<small>{list[i + 1].title}</small>
            </span>
            <Icon name="right" />
          </button>
        ) : (
          <a className="solid" href={tour ? '#/tours' : '#/explore'}>
            {tour ? 'Choose another tour' : 'Find more to explore'}
            <Icon name="right" />
          </a>
        )}
      </nav>
    </Panel>
  )
}
// Every turning point in order, open at the date on the map.
export function Chronicle({
  year,
  close,
}: {
  year: number
  close: () => void
}) {
  const seen = useSeen(),
    now = useRef<HTMLLIElement>(null),
    first = onMap(year)[0] ?? moments.findLast((m) => m.year <= year)
  useEffect(() => {
    now.current?.scrollIntoView({ block: 'center' })
  }, [])
  return (
    <Panel title="All events" close={close}>
      <div className="body">
        <h2>All events</h2>
        <p>
          {moments.length} turning points that changed how people live, think or
          rule. Choose one to see it on the map.
        </p>
        {periods.map((p) => (
          <section key={p.id}>
            <h3>
              <a href={'#/time/' + p.id}>{p.name}</a>
            </h3>
            <ul className="list dated">
              {moments
                .filter((m) => periodOf(m.year) === p)
                .map((m) => (
                  <li key={m.id} ref={m === first ? now : undefined}>
                    <a href={link(m)}>
                      <small>{brief(m)}</small>
                      {m.title}
                      {seen.has(`event/${m.id}`) && <Seen />}
                    </a>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </Panel>
  )
}
