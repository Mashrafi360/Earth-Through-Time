import { Excerpt } from '../Excerpt'
import { Collection } from '../visual'
import { lazy, Suspense } from 'react'
const Topics = lazy(() =>
  import('../studies/Topics').then((m) => ({ default: m.Topics })),
)
import { useRecord } from './useRecord'
import { useState, useRef, useLayoutEffect } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  MapPin,
  Map as MapIcon,
  Landmark,
} from 'lucide-react'
import { MODERN, format } from '../dates'
import {
  entity,
  span,
  when,
  cityDate,
  url,
  type Profile,
  type Summary,
} from './records'
import type { Navigate } from '../Timeline'
export function Teaser({
  p,
  year,
  illustrate = true,
}: {
  p?: Summary
  year: number
  illustrate?: boolean
}) {
  const { value, failed, retry } = useRecord<Profile>(p?.id)
  if (!p)
    return <p className="credit">Map record only · No detailed profile yet.</p>
  const cap = value?.capitals.find((c) => (c.year || MODERN) === year)
  return (
    <section className="teaser">
      {illustrate && <Collection mode="panel" profile={p.id} />}
      <strong>
        {p.type} · {span(p)}
      </strong>
      {value ? (
        <>
          <Excerpt key={p.id} text={value.overview} />
          <details>
            <summary>Government{cap ? ' and capital' : ''}</summary>
            {cap && (
              <>
                Capital record · {cap.name}
                <br />
              </>
            )}
            {value.government}
          </details>
        </>
      ) : failed ? (
        <button onClick={retry}>Profile unavailable · Retry</button>
      ) : (
        <p>Loading profile…</p>
      )}
      <a href={url(p.id)}>
        View full profile <ArrowUpRight size={16} />
      </a>
      <a href={'#/compare?tab=societies&a=' + p.id}>Compare societies →</a>
    </section>
  )
}

function Sources({ p, refs }: { p: Profile; refs: string[] }) {
  return (
    <>
      {refs.map((s) => (
        <a
          key={s}
          className="footnote"
          href={p.sources[s]}
          aria-label={'Source ' + s}
        >
          [{Object.keys(p.sources).indexOf(s) + 1}]
        </a>
      ))}
    </>
  )
}
function Illustration({ image: m }: { image: NonNullable<Profile['image']> }) {
  const [failed, set] = useState(false)
  return (
    <figure>
      {failed ? (
        <p>Image unavailable. Visit the collection record below.</p>
      ) : (
        <img
          loading="lazy"
          onError={() => set(true)}
          src={'/library/' + m.file}
          alt={m.title + ', ' + m.medium}
        />
      )}
      <figcaption>
        <a href={m.objectURL}>{m.title}</a>, {m.objectDate}.{' '}
        {m.artistDisplayName} {m.medium}. {m.kind} · The Met, {m.creditLine} ·{' '}
        {m.license}
      </figcaption>
    </figure>
  )
}
export function Reader({
  topic,
  year,
  id,
  close,
  go,
  city,
}: {
  topic?: number
  year?: number
  id: string
  close: () => void
  go: Navigate
  city: (i: string, y: number) => void
}) {
  const [background, expand] = useState(false)
  const found = entity(id)
  const { value: p, failed, retry } = useRecord<Profile>(found?.id)
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    ref.current?.focus()
    if (found) void import('../visual/Room').catch(() => undefined)
    if (found)
      void import('../visual/catalog')
        .then((m) => m.load())
        .catch(() => undefined)
    const old = document.title
    document.title =
      (found?.name ?? 'Profile unavailable') + ' · Earth Through Time'
    return () => {
      document.title = old
    }
  }, [found])
  const caps = p?.capitals.filter(
    (c, i, a) => a.findIndex((x) => x.city === c.city) === i,
  )
  return (
    <div
      ref={ref}
      className="reader"
      role="main"
      tabIndex={-1}
      aria-label="Historical profile"
      onKeyDown={(e) => {
        if (e.key === 'Escape') close()
      }}
    >
      <div className="folio">
        <button onClick={close}>
          <ArrowLeft size={18} /> Return to map
        </button>
        <span>Earth Through Time</span>
        <img src="/favicon.svg" alt="" />
      </div>
      {!found ? (
        <p role="alert">
          No profile at this address. Use Directory to browse available entries.
        </p>
      ) : failed ? (
        <button className="primary" onClick={retry}>
          Profile unavailable · Retry
        </button>
      ) : !p ? (
        <p role="status">Opening profile…</p>
      ) : (
        <article className="spread" data-era={p.era}>
          <div className="lead">
            <small>
              {p.region}　/　{p.era}　/　{p.type}
            </small>
            <h1>{p.name}</h1>
            <div className="period">
              {span(p)} <Sources p={p} refs={p.refs} />
            </div>
            <Excerpt text={p.overview} />
            {p.id === 'rome' && (
              <a
                className="studyLink"
                href="#/compare?tab=maps&x=117&y=200&c=16,39,4"
              >
                Compare the frontiers · 117 and 200 CE →
              </a>
            )}
            <div className="compareLinks">
              <a href={'#/discover?entity=' + p.id}>
                Discover related stories →
              </a>
              <a href={'#/compare?tab=societies&a=' + p.id}>
                Compare societies →
              </a>
              {p.type === 'Empire' && (
                <a href={'#/compare?tab=empires&a=' + p.id}>Trace empire →</a>
              )}
            </div>
          </div>
          <section className="margin">
            <Collection mode="profile" profile={id} />
            <details>
              <summary>Names, government and geography</summary>
              <dl>
                {Object.entries({
                  'Also known as': p.aliases.join(' · '),
                  Geography: p.extent,
                  'Government over time': p.government,
                  'Important places': p.places,
                }).map(([label, v]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </details>
            {caps?.length ? (
              <>
                <small>Capital observations</small>
                {caps.map((c) => (
                  <button
                    key={c.city}
                    className="mapLink"
                    onClick={() => city(c.city, c.year)}
                  >
                    <MapPin size={16} />
                    {c.name} · {cityDate(c.year)}
                  </button>
                ))}
              </>
            ) : null}
            {p.image && <Illustration image={p.image} />}
            <h2>In the atlas</h2>
            {p.maps.length > 0 &&
              ['sumer', 'indus', 'maya', 'olmec', 'minoan', 'zapotec'].includes(
                p.id,
              ) && (
                <p>
                  Approximate regional extent. These communities did not
                  necessarily share a government.
                </p>
              )}
            {p.maps.length ? (
              <div className="chips">
                {p.maps.map(([y, c]) => (
                  <button key={y} onClick={() => go(y || MODERN, c)}>
                    <MapIcon size={15} />
                    {y < 0 ? format(y) : y || 'Modern'}
                  </button>
                ))}
              </div>
            ) : (
              <p>
                No linked political outline. Explore the evidence in this
                profile.
              </p>
            )}
          </section>
          <section className="narrative">
            <Suspense fallback={<p>Opening subjects…</p>}>
              <Topics topic={topic} p={p} year={year} />
            </Suspense>
            <div className="storyTrail">
              <a
                href={'#turns-' + p.id}
                onClick={(e) => {
                  e.preventDefault()
                  const heading = document.getElementById('turns-' + p.id)
                  heading?.focus({ preventScroll: true })
                  heading?.scrollIntoView({ block: 'start' })
                }}
              >
                <Landmark size={16} /> {p.events.length} turning points ↓
              </a>
              <span>
                <MapPin size={16} /> {p.places}
              </span>
            </div>
            <button
              className="compareBackground"
              aria-expanded={background}
              onClick={() => expand(!background)}
            >
              {background ? '−' : '+'} Origins and political development
            </button>
            <div hidden={!background}>
              <h2>Origins</h2>
              <p>{p.origins}</p>
              <h2>Political development</h2>
              <p>{p.development}</p>
            </div>
            <h2 tabIndex={-1} id={'turns-' + p.id}>
              Turning points
            </h2>
            <ol>
              {p.events.map((e) => (
                <li key={e.title}>
                  <small>{when(e.date)}</small>
                  <strong>{e.title}</strong>
                  <Collection
                    mode="timeline"
                    profile={id}
                    event={e.date.year}
                  />
                  <p>
                    {e.text} <Sources p={p} refs={e.refs} />
                  </p>
                </li>
              ))}
            </ol>
            <h2>Legacy</h2>
            <Excerpt text={p.legacy} />
            {!!p.links.length && (
              <>
                <h2>Connected histories</h2>
                {p.links.map((x) => {
                  const other = entity(x.a === id ? x.b : x.a)!
                  return (
                    <div className="connection" key={other.id}>
                      <a href={url(other.id)}>{other.name} →</a> · {x.type},{' '}
                      {when(x.start)}
                      {x.start.year !== x.end.year ? ' – ' + when(x.end) : ''}
                      <p>
                        {x.text} <Sources p={p} refs={x.refs} />
                      </p>
                    </div>
                  )
                })}
              </>
            )}
            <details>
              <summary>Sources & coverage</summary>
              <p>
                Selected history · Partial coverage. Dates frame the subject of
                this entry. “c.” indicates an estimate. Capital records are
                individual observations.{' '}
                {p.maps.length
                  ? 'Only listed editions have linked territory records.'
                  : 'Boundary data is unavailable for this entry.'}{' '}
                {!p.capitals.length &&
                  'No capital observations are linked yet.'}{' '}
                {!p.links.length && 'Relationships await further research.'}{' '}
                Reviewed {p.reviewed}.
              </p>
              {Object.entries(p.sources).map(([k, v], i) => (
                <p key={k}>
                  <a href={v}>
                    [{i + 1}] {new URL(v).hostname.replace('www.', '')} ·{' '}
                    {decodeURI(new URL(v).pathname)
                      .split('/')
                      .filter(Boolean)
                      .at(-1)
                      ?.replace(/[-_]/g, ' ')}
                  </a>
                </p>
              ))}
            </details>
          </section>
        </article>
      )}
    </div>
  )
}
