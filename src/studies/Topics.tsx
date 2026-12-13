import { Excerpt } from '../Excerpt'
import { Collection } from '../visual'
import people from './people.json'
import { Chart } from './Chart'
import { load, type Metric, type Pack } from './model'
import { useState, useEffect, useRef } from 'react'
import { categories } from '../data/history'
import { format } from '../dates'
import { entity, url, type Profile } from '../library/records'
import { metrics, country, path } from './model'
import notes from './notes.json'
import events from './events.json'
import './study.css'
export function Topics({
  p,
  year,
  topic,
}: {
  p: Profile
  year?: number
  topic?: number
}) {
  const ref = useRef<HTMLSelectElement>(null)
  useEffect(() => {
    if (topic) {
      ref.current?.focus()
      ref.current?.scrollIntoView({ block: 'center' })
    }
  }, [topic])
  const articles = notes.filter((n) => n.entity === p.id),
    k = country[p.id]
  const [c, set] = useState(topic || articles[0].categories[0])
  const selected = articles.filter((n) => n.categories.includes(c)),
    available = metrics.filter((m) => m.category === c && m.scope.includes(k))
  return (
    <section className="topics">
      <small>
        Topics · {year ? format(year) + ' selected' : 'Present selected'}
      </small>
      <select
        ref={ref}
        aria-label="Profile topic"
        value={c}
        onChange={(e) => set(+e.target.value)}
      >
        {categories.map((label, i) => (
          <option value={i + 1} key={label}>
            {i + 1} · {label}
            {articles.some((n) => n.categories.includes(i + 1)) ||
            i === 0 ||
            i === 14
              ? ' · essay'
              : metrics.some((m) => m.category === i + 1 && m.scope.includes(k))
                ? ' · data'
                : ' · gap'}
          </option>
        ))}
      </select>
      <p className="evidenceCaption">
        {selected.length || c === 1 || c === 15
          ? available.length
            ? 'Partial narrative and series'
            : 'Qualitative evidence'
          : available.length
            ? 'Statistical series'
            : 'No linked evidence yet'}
      </p>
      {selected.map((n) => (
        <div key={n.id}>
          <h2>{n.q}</h2>
          <Excerpt text={n.text} label="Read on">
            <a href={n.ref}>Source →</a>
          </Excerpt>
        </div>
      ))}
      {c === 1 && <p>{p.government}</p>}
      {c === 15 && (
        <>
          <p>
            See the dated turning points below for events and their sources.
          </p>
          {people
            .filter((person) => person.entity === p.id)
            .map((person) => (
              <p key={person.id}>
                <b>{person.name}</b> · {person.role}{' '}
                {person.year && format(person.year)}{' '}
                <a href={p.sources[person.source[0]] ?? person.source[0]}>
                  Source →
                </a>
              </p>
            ))}
        </>
      )}
      <Collection mode="subject" profile={p.id} subject={c} />
      {available.length > 0 && (
        <ProfileFigure
          key={available[0].id}
          metric={available[0]}
          p={p}
          code={k}
          year={year}
        />
      )}
      {available.map((m) => (
        <a className="studyLink" href={path(m.id, k, year)} key={m.id}>
          {m.name} · {m.start}–{m.end} across dataset →
        </a>
      ))}
      <a className="studyLink" href={path('topic-' + c, 'WLD', year)}>
        Explore this subject worldwide →
      </a>
    </section>
  )
}
export function Matches({ q, year }: { q: string; year?: number }) {
  if (q.trim().length < 2) return null
  const term = q.trim().toLowerCase()
  const test = (s: string) => s.toLowerCase().includes(term)
  const links = [
    ...metrics
      .filter((m) => test(m.name + ' ' + m.id))
      .map((m) => [m.name, path(m.id, 'WLD', year), 'Indicator']),
    ...categories.flatMap((v, i) =>
      test(v) ? [[v, path('topic-' + (i + 1), 'WLD', year), 'Topic']] : [],
    ),
    ...notes
      .filter((n) => test(n.title + ' ' + n.text))
      .map((n) => [
        n.title,
        url(n.entity) + '/' + n.categories[0],
        entity(n.entity)!.name,
      ]),
    ...people
      .filter((p) => test(p.name + ' ' + p.role))
      .map((p) => [p.name, url(p.entity) + '/15', p.role]),
    ...events
      .filter((e) => test(e.title) || e.views.some((v) => test(v.title)))
      .flatMap((e) =>
        e.views.map((v) => [
          e.title,
          url(v.entity) + '/15',
          format(e.year) + ' · ' + entity(v.entity)?.name,
        ]),
      ),
  ]
  return links.slice(0, 10).map(([label, href, detail]) => (
    <a className="studyLink indexedHit" key={href + label} href={href}>
      {label} · {detail} →
    </a>
  ))
}
export function Context({
  category,
  year,
}: {
  category: number
  year?: number
}) {
  const matches = notes.filter((n) =>
    category
      ? n.categories.includes(category)
      : year && n.start.year <= year && (!n.end || year <= n.end.year),
  )
  const dated = events.filter((e) => year === e.year)
  return (
    <>
      {dated.length > 0 && (
        <section>
          <h2>Events in {year && format(year)}</h2>
          {dated.map((e) => (
            <div key={e.id}>
              <b>
                {e.precision === 'approximate' ? 'Around this date · ' : ''}
                {e.title}
              </b>
              {e.views.map((v) => (
                <a key={v.entity} className="studyLink" href={url(v.entity)}>
                  {entity(v.entity)?.name} · {v.title}
                </a>
              ))}
            </div>
          ))}
        </section>
      )}
      {matches.length > 0 && (
        <section>
          <h2>
            {category ? 'Across the centuries' : 'Profiles spanning this year'}
          </h2>
          {matches.slice(0, category ? undefined : 4).map((n) => (
            <p key={n.id}>
              <a href={url(n.entity) + '/' + n.categories[0]}>
                {entity(n.entity)?.name} · {n.title}
              </a>
              <br />
              {n.text} <a href={n.ref}>Source</a>
            </p>
          ))}
        </section>
      )}
    </>
  )
}

function ProfileFigure({
  metric,
  p,
  code,
  year,
}: {
  metric: Metric
  p: Profile
  code: string
  year?: number
}) {
  const [d, set] = useState<Pack | null>()
  useEffect(() => {
    const a = new AbortController()
    load(metric, a.signal)
      .then((v) => {
        if (!a.signal.aborted) set(v)
      })
      .catch(() => {
        if (!a.signal.aborted) set(null)
      })
    return () => a.abort()
  }, [metric])
  if (!d)
    return (
      <p role="status">
        {d === null
          ? 'Chart unavailable. Open the indicator below to retry.'
          : 'Loading series…'}
      </p>
    )
  const row = Object.fromEntries(
    Object.entries(d.rows[code]).filter(([y]) => +y >= p.start.year),
  )
  return (
    <div>
      <h2>{metric.name}</h2>
      {metric.id === 'EG.ELC.ACCS.ZS' && row[2000] && row[2019] && (
        <p>
          Longer view · Access reached {Number(row[2019]).toFixed(1)}% of
          residents in 2019, compared with {Number(row[2000]).toFixed(1)}% in
          2000. A connection can make electric lighting possible at home. These
          figures cannot tell us whether power was affordable or uninterrupted.
        </p>
      )}
      <Chart m={metric} year={year} row={row} />
      <p className="evidenceCaption">
        <a href={metric.source}>
          {['MPD.PC', 'HIST.POP'].includes(metric.id)
            ? 'Reconstruction via OWID'
            : 'World Bank · WDI'}{' '}
          →
        </a>{' '}
        · {metric.release} · CC BY 4.0 · May include estimates. See indicator
        for methods.
      </p>
    </div>
  )
}
