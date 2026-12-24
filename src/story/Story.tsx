import { useEffect, useMemo } from 'react'
import { useCover } from '../app/director'
import { Crumb } from '../app/Crumb'
import { Foot } from '../app/Foot'
import { Lost } from '../app/Lost'
import { mark } from '../app/opened'
import { Outline } from '../app/Outline'
import { at, useRoute } from '../app/route'
import { useShapes } from '../app/shapes'
import { MODERN } from '../dates'
import { journeys } from '../discover/routes'
import stopsData from '../discover/stops.json'
import { Lightbox, useWork } from '../gallery/Lightbox'
import { Wall } from '../gallery/Wall'
import { cite } from '../library/cite'
import {
  entity,
  inline,
  profiles,
  span,
  when as dated,
  type Profile,
  type Summary,
} from '../library/records'
import { useRecord } from '../library/useRecord'
import { notes } from '../studies/notes'
import people from '../studies/people.json'
import { brief, moments, page, useWords } from '../time/moments'
import { amid, say } from '../time/words'
import { alone } from '../dates'
import { pictures, useWorks } from '../world/art'
import { Article, Ground, minutes, Picture, Text, useFile } from './Reading'
import sites from './sites.json'

type More = {
  short: string[]
  rule: string
  life: string
  mind: string
  end: string
  know: string
  refs: string[]
}
const site = (id: string) =>
  (sites as unknown as Record<string, { name: string; source: string }>)[id]
const wide = new Intl.NumberFormat('en', { maximumSignificantDigits: 2 })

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
    more = useFile<More>(`/read/${p.id}.json`),
    { words } = useWords(),
    { works, failed: noArt, retry: moreArt } = useWorks(),
    shapes = useShapes(),
    art = useMemo(() => pictures(works, p.id), [works, p.id]),
    { open, show, close } = useWork(),
    m = more.value
  useEffect(() => mark(`people/${p.id}`), [p])
  useCover(p.name, 'hall')
  const [a, b] = [p.start.year, p.end?.year ?? 2026],
    turning = moments.filter(
      (m) => m.of.includes(p.id) && m.year >= a && m.year <= b,
    ),
    // Its own record and the turning points of the world, told once each.
    line = useMemo(() => {
      if (!record) return []
      const taken = new Set<string>(),
        own = record.events.map((e) => {
          const same = turning.find(
            (m) => m.year === e.date.year && !taken.has(m.id),
          )
          if (same) taken.add(same.id)
          return {
            key: e.title + e.date.year,
            year: e.date.year,
            when: same ? brief(same) : alone(dated(e.date)),
            title: same?.title ?? e.title,
            text: e.text,
            href: same && page(same),
          }
        })
      return [
        ...own,
        ...turning
          .filter((m) => !taken.has(m.id))
          .map((m) => ({
            key: m.id,
            year: m.year,
            when: brief(m),
            title: m.title,
            text: words?.[m.id]?.what ?? '',
            href: page(m) as string | undefined,
          })),
      ].sort((x, y) => x.year - y.year)
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [record, words, p]),
    questions = notes.filter((n) => n.entity === p.id),
    who = people.filter((o) => o.entity === p.id),
    // Societies that shared the most years, one for each region.
    peers = profiles
      .filter((o) => o.id !== p.id)
      .map((o) => ({
        o,
        shared: Math.min(b, o.end?.year ?? 2026) - Math.max(a, o.start.year),
      }))
      .filter(({ o, shared }) => shared > 0 && (!shapes || shapes[o.id]))
      .sort((x, y) => y.shared - x.shared)
      .filter((x, i, l) => l.findIndex((y) => y.o.region === x.o.region) === i)
      .slice(0, 6),
    mine = new Set(works?.filter((w) => w.entity === p.id).map((w) => w.id)),
    trips = journeys.filter((j) =>
      j.ids.some((s) => mine.has(stopsData.find((o) => o.id === s)?.art ?? '')),
    ),
    name = inline(p.name),
    // The largest extent of all mapped dates.
    [top, most] = Object.entries(shapes?.[p.id]?.dates ?? {}).reduce(
      (x, [y, [, km]]) => (km > x[1] ? [Number(y), km] : x),
      [0, 0],
    ),
    sources = [
      ...new Set([
        ...(record ? Object.values(record.sources) : []),
        ...(m?.refs ?? []),
      ]),
    ],
    globe = p.maps[0]
  return (
    <main id="main" tabIndex={-1} className="story">
      <Crumb to="Civilizations" href="#/people" />
      <Article
        kind={`${p.type}, ${p.region}, ${span(p)}`}
        title={p.name}
        lede={
          record ? (
            <p className="overview">{record.overview}</p>
          ) : (
            failed && (
              <p className="overview" role="alert">
                This story did not load.{' '}
                <button className="text" onClick={retry}>
                  Try again
                </button>
              </p>
            )
          )
        }
        time={
          record && m
            ? minutes([
                record.overview,
                record.origins,
                record.development,
                record.legacy,
                ...line.map((e) => e.title + ' ' + e.text),
                ...m.short,
                m.rule,
                m.life,
                m.mind,
                m.end,
                m.know,
                ...questions.map((q) => q.text),
              ])
            : undefined
        }
        picture={<Picture w={art[0]} eager />}
        short={m?.short}
        facts={
          record
            ? ([
                ['When', span(p)],
                ['Where', record.extent],
                ['Centres', record.places],
                ['Rule', record.government],
                most && [
                  'Largest on our maps',
                  `about ${wide.format(most)} km², ${amid(top)}`,
                ],
                p.aliases.length && ['Also called', p.aliases.join(', ')],
              ].filter(Boolean) as [string, string][])
            : []
        }
        wait={
          more.failed && (
            <p role="alert">
              Part of this page did not load.{' '}
              <button className="text" onClick={more.retry}>
                Try again
              </button>
            </p>
          )
        }
        parts={
          record
            ? [
                {
                  id: 'beginnings',
                  title: 'How it began',
                  body: <p>{record.origins}</p>,
                },
                {
                  id: 'dates',
                  title: 'Key dates',
                  body: (
                    <ol className="key-dates">
                      {line.map((e) => (
                        <li key={e.key}>
                          <span className="happened">{e.when}</span>
                          <div>
                            <h3>
                              {e.href ? (
                                <a href={e.href}>{e.title}</a>
                              ) : (
                                e.title
                              )}
                            </h3>
                            {e.text && <p>{e.text}</p>}
                          </div>
                        </li>
                      ))}
                    </ol>
                  ),
                },
                {
                  id: 'map',
                  title: 'Where it was',
                  body: (
                    <Ground
                      id={p.id}
                      name={name}
                      codes={p.maps as [number, number][]}
                      spot={site(p.id)}
                    />
                  ),
                },
                m && {
                  id: 'rule',
                  title: 'How it was ruled',
                  body: <Text>{m.rule}</Text>,
                },
                m && {
                  id: 'life',
                  title: 'How people lived',
                  body: <Text>{m.life}</Text>,
                },
                m && {
                  id: 'ideas',
                  title: 'Beliefs, art and ideas',
                  body: <Text>{m.mind}</Text>,
                },
                {
                  id: 'change',
                  title: 'What changed along the way',
                  body: <p>{record.development}</p>,
                },
                {
                  id: 'after',
                  title: p.end
                    ? 'How it ended, and what came after'
                    : 'Since then',
                  body: (
                    <>
                      <Text>{m?.end}</Text>
                      <p>{record.legacy}</p>
                    </>
                  ),
                },
                m && {
                  id: 'know',
                  title: 'Good to know',
                  body: (
                    <div className="know">
                      <Text>{m.know}</Text>
                    </div>
                  ),
                },
                ...questions.map((n) => ({
                  id: n.id,
                  title: n.q,
                  body: (
                    <>
                      <p>{n.text}</p>
                      <p className="fine">
                        {n.scope}, <a href={n.ref}>source</a>
                      </p>
                    </>
                  ),
                })),
                (who.length > 0 || record.links.length > 0) && {
                  id: 'names',
                  title: who.length ? 'Names to know' : 'Tied to',
                  body: (
                    <ul className="who-is">
                      {who.map((o) => (
                        <li key={o.id}>
                          <b>{o.name}</b> {o.role}
                          {o.year ? ', ' + say(o.year) : ''}
                        </li>
                      ))}
                      {record.links.map((l) => {
                        const other = entity(l.a === p.id ? l.b : l.a)
                        return (
                          <li key={l.a + l.b + l.start.year}>
                            <b>
                              <a href={'#/profile/' + other?.id}>
                                {other?.name}
                              </a>
                            </b>{' '}
                            {l.text}
                          </li>
                        )
                      })}
                    </ul>
                  ),
                },
                (art.length > 0 || noArt) && {
                  id: 'survives',
                  title: 'What survives',
                  body: noArt ? (
                    <p>
                      The pictures did not load.{' '}
                      <button className="text" onClick={moreArt}>
                        Try again
                      </button>
                    </p>
                  ) : (
                    <Wall works={art} open={show} height={190} />
                  ),
                },
                peers.length > 0 && {
                  id: 'peers',
                  title: 'Alive at the same time',
                  body: (
                    <>
                      <ul className="peers">
                        {peers.map(({ o, shared }) => (
                          <li key={o.id}>
                            <a href={'#/profile/' + o.id}>
                              <Outline id={o.id} />
                              <b>{o.name}</b>
                              <small>
                                {o.region}, {shared.toLocaleString('en')} shared
                                years
                              </small>
                            </a>
                          </li>
                        ))}
                      </ul>
                      <a
                        className="text"
                        href={`#/compare?tab=societies&a=${p.id}&b=${peers[0].o.id}`}
                      >
                        Compare {name} with {inline(peers[0].o.name)}
                      </a>
                    </>
                  ),
                },
                trips.length > 0 && {
                  id: 'tours',
                  title: 'In these tours',
                  body: (
                    <ul className="who-is">
                      {trips.map((j) => (
                        <li key={j.id}>
                          <b>
                            <a href={'#/tours?path=' + j.id}>{j.title}</a>
                          </b>{' '}
                          {j.description}
                        </li>
                      ))}
                    </ul>
                  ),
                },
                {
                  id: 'sources',
                  title: 'Sources',
                  body: (
                    <div className="sources">
                      <p>
                        Dates and wording were last reviewed on{' '}
                        {new Date(record.reviewed).toLocaleDateString('en-GB', {
                          dateStyle: 'long',
                          timeZone: 'UTC',
                        })}
                        .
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
                        {sources.map((u) => (
                          <li key={u}>
                            <a href={u}>{cite(u)}</a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ),
                },
              ]
            : []
        }
      >
        {globe && (
          <a className="solid" href={at(globe[0] || MODERN, globe[1])}>
            See {name} on the globe
          </a>
        )}
      </Article>
      <Foot />
      {open && works && (
        <Lightbox list={art} id={open} show={show} close={close} />
      )}
    </main>
  )
}
