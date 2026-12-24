import { useEffect } from 'react'
import { useCover } from '../app/director'
import { Crumb } from '../app/Crumb'
import { Foot } from '../app/Foot'
import { Icon } from '../app/Icon'
import { Lost } from '../app/Lost'
import { mark } from '../app/opened'
import { useRoute } from '../app/route'
import { alone } from '../dates'
import { cite } from '../library/cite'
import { entity, span } from '../library/records'
import {
  brief,
  link,
  moment,
  moments,
  page,
  tours,
  useWords,
  when,
  type Moment,
} from '../time/moments'
import { periodOf } from '../time/periods'
import { useWorks } from '../world/art'
import { Article, Dot, minutes, Picture, Text, useFile } from './Reading'

type More = {
  before: string
  how: string
  after: string
  know: string
  refs: string[]
}
// One event to read in full. The card on the map tells it in four lines.
export default function Happened() {
  const m = moment(useRoute().parts[0])
  if (!m)
    return (
      <Lost title="No such event">
        <p>This atlas has no page under that name.</p>
        <a className="solid" href="#/explore">
          Pick a time
        </a>
      </Lost>
    )
  return <Told key={m.id} m={m} />
}
function Told({ m }: { m: Moment }) {
  const { words, failed, retry } = useWords(),
    more = useFile<More>(`/read/at-${m.id}.json`),
    { works } = useWorks(),
    text = words?.[m.id],
    x = more.value,
    i = moments.indexOf(m),
    time = periodOf(m.year),
    who = m.of.map((id) => entity(id)!).filter(Boolean),
    walks = tours.filter((t) => t.ids.includes(m.id)),
    near = moments.slice(Math.max(0, i - 2), i + 3).filter((o) => o !== m),
    lost = (again: () => void) => (
      <p role="alert">
        Part of this page did not load.{' '}
        <button className="text" onClick={again}>
          Try again
        </button>
      </p>
    )
  useEffect(() => mark(`event/${m.id}`), [m])
  useCover(m.title, 'hall')
  return (
    <main id="main" tabIndex={-1} className="story">
      <Crumb to={time.name} href={'#/time/' + time.id} />
      <Article
        kind={`${alone(when(m))}, ${m.place}`}
        title={m.title}
        lede={
          text ? <p className="overview">{text.what}</p> : failed && lost(retry)
        }
        time={
          text && x
            ? minutes([text.what, text.why, x.before, x.how, x.after, x.know])
            : undefined
        }
        picture={<Picture w={works?.find((w) => w.id === m.art)} eager />}
        facts={[
          ['When', alone(when(m))],
          ['Where', m.place],
          [
            'Time',
            <a key="t" href={'#/time/' + time.id}>
              {time.name}
            </a>,
          ],
        ]}
        wait={more.failed && lost(more.retry)}
        parts={[
          text && {
            id: 'why',
            title: 'Why it matters',
            body: (
              <div className="know">
                <p>{text.why}</p>
              </div>
            ),
          },
          x && {
            id: 'before',
            title: 'What led to it',
            body: <Text>{x.before}</Text>,
          },
          x && {
            id: 'how',
            title: 'What happened',
            body: <Text>{x.how}</Text>,
          },
          x && {
            id: 'after',
            title: 'What came of it',
            body: <Text>{x.after}</Text>,
          },
          x && {
            id: 'know',
            title: 'Good to know',
            body: (
              <div className="know">
                <Text>{x.know}</Text>
              </div>
            ),
          },
          {
            id: 'map',
            title: 'Where it happened',
            body: (
              <figure className="lie">
                <div className="sheet-of">
                  <img
                    src={`/ground/at-${m.id}.webp`}
                    width={960}
                    height={600}
                    alt={'Relief map of the land around ' + m.place}
                    loading="lazy"
                  />
                  <Dot name={m.place} x={480} y={300} />
                </div>
                <figcaption>
                  Mountains, coasts and rivers are those of today.{' '}
                  <a href={link(m)}>See it on the map of its time</a>
                </figcaption>
              </figure>
            ),
          },
          who.length > 0 && {
            id: 'who',
            title: 'Who was part of it',
            body: (
              <ul className="who-is">
                {who.map((p) => (
                  <li key={p.id}>
                    <b>
                      <a href={'#/profile/' + p.id}>{p.name}</a>
                    </b>{' '}
                    {p.type}, {p.region}, {span(p)}
                  </li>
                ))}
              </ul>
            ),
          },
          {
            id: 'around',
            title: 'Just before and after',
            body: (
              <ol className="key-dates">
                {near.map((o) => (
                  <li key={o.id}>
                    <span className="happened">{brief(o)}</span>
                    <div>
                      <h3>
                        <a href={page(o)}>{o.title}</a>
                      </h3>
                    </div>
                  </li>
                ))}
              </ol>
            ),
          },
          walks.length > 0 && {
            id: 'tours',
            title: 'In these tours',
            body: (
              <ul className="who-is">
                {walks.map((t) => (
                  <li key={t.id}>
                    <b>
                      <a href={link(moment(t.ids[0])!, t.id)}>{t.title}</a>
                    </b>{' '}
                    {t.text}
                  </li>
                ))}
              </ul>
            ),
          },
          text && {
            id: 'sources',
            title: 'Sources',
            body: (
              <div className="sources">
                {m.day?.[1] && m.year < 1582 && (
                  <p>
                    The day follows the Julian calendar, which was in use then.
                  </p>
                )}
                <ul>
                  {[...new Set([...text.refs, ...(x?.refs ?? [])])].map((u) => (
                    <li key={u}>
                      <a href={u}>{cite(u)}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ),
          },
        ]}
      >
        <nav className="on-to" aria-label="Other events">
          {[moments[i - 1], moments[i + 1]].map(
            (o, n) =>
              o && (
                <a key={o.id} href={page(o)} className={n ? 'later-of' : ''}>
                  <Icon name={n ? 'right' : 'left'} />
                  <span>
                    <small>{n ? 'Next' : 'Before'}</small>
                    {o.title}
                  </span>
                </a>
              ),
          )}
        </nav>
      </Article>
      <Foot />
    </main>
  )
}
