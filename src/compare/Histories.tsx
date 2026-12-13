import sceneLinks from './scenes.json'
import { useEffect, useState } from 'react'
import { ArrowLeftRight, Play, Pause } from 'lucide-react'
import {
  cities,
  cityDate,
  entity,
  profiles,
  span,
  url,
  when,
  type Cities,
  type Profile,
  type Summary,
} from '../library/records'
import { useRecord } from '../library/useRecord'
import { categories } from '../data/history'
import { MODERN } from '../dates'
import { load as catalog } from '../visual/catalog'
import { usePack } from './load'
import { Collection } from '../visual'
import notes from '../studies/notes.json'
import { country } from '../studies/model'
import { href, label, type Options, type Change, encode, camera } from './model'
import { Pane, MapNotes } from './Maps'
import { SearchChoice } from './Stats'
import { Photos } from './Photos'
import pairs from '../../research/pairs.json'

type Props = { o: Options; set: Change }
const choices = (items: Summary[]) =>
  items.map((p) => [p.id, p.name, p.aliases.join(' ')])
function Events({ p }: { p: Profile }) {
  return (
    <ol className="cpEvents">
      {p.events.map((e) => (
        <li key={e.title}>
          <small>{when(e.date)}</small>
          <h3>{e.title}</h3>
          <p>{e.text}</p>
          {e.refs.map((r, i) => (
            <a key={r} href={p.sources[r] ?? r}>
              [{i + 1}]{' '}
            </a>
          ))}
        </li>
      ))}
    </ol>
  )
}
function Society({
  p,
  side,
  change,
  topic,
}: {
  p: Summary
  side: string
  change: (id: string) => void
  topic: number
}) {
  const { value: v, failed, retry } = useRecord<Profile>(p.id)
  const article = notes.find(
    (n) => n.entity === p.id && n.categories.includes(topic),
  )
  const ordered = p.maps
    .slice()
    .sort((a, b) => (a[0] || MODERN) - (b[0] || MODERN))
  const map = ordered[0],
    last = ordered.at(-1)
  return (
    <section>
      <SearchChoice
        name={side + ' society'}
        value={p.id}
        choose={change}
        choices={choices(profiles)}
      />
      <Collection mode="compare" profile={p.id} />
      <small>
        {p.region} · {p.type}
      </small>
      <h2>{p.name}</h2>
      <b>{span(p)}</b>
      {v ? (
        <>
          <p>
            {topic === 1
              ? v.government
              : topic === 5
                ? v.places
                : topic === 15
                  ? v.events[0].title
                  : (article?.text ??
                    'No linked account for this subject.')}{' '}
            {article && ![1, 5, 15].includes(topic) && (
              <a href={article.ref}>Source →</a>
            )}
          </p>
          <p>{v.extent}</p>
          <details>
            <summary>Origins and milestones</summary>
            <p>{v.origins}</p>
            <Events p={v} />
          </details>
          <a href={url(p.id) + '/' + topic}>Read profile →</a>{' '}
          {map && last ? (
            <a
              href={href('maps', {
                x: String(map[0] || MODERN),
                y: String(last[0] || MODERN),
                left: String(map[1]),
                right: String(last[1]),
                c: '0,0,1',
              })}
            >
              {[
                'sumer',
                'indus',
                'maya',
                'olmec',
                'minoan',
                'zapotec',
              ].includes(p.id)
                ? 'Regional estimates'
                : 'Mapped dates'}{' '}
              →
            </a>
          ) : (
            <small>No verified outline</small>
          )}
        </>
      ) : failed ? (
        <button onClick={retry}>Retry profile</button>
      ) : (
        'Loading…'
      )}
    </section>
  )
}
export function Societies({ o, set }: Props) {
  const a = entity(o.a) ?? entity('egypt')!,
    b = entity(o.b) ?? entity(a.id === 'rome' ? 'maya' : 'rome')!
  const topic = categories[+o.topic - 1] ? +o.topic : 1
  return (
    <>
      <div className="cpControls">
        <select
          aria-label="Comparison subject"
          value={topic}
          onChange={(e) => set({ topic: e.target.value })}
        >
          {categories.map((t, i) => (
            <option key={t} value={i + 1}>
              {t}
            </option>
          ))}
        </select>
        <button onClick={() => set({ a: b.id, b: a.id })}>
          <ArrowLeftRight />
          Swap
        </button>
        {country[a.id] && country[b.id] ? (
          <a
            href={href('stats', {
              a: country[a.id],
              b: country[b.id],
              x: '2019',
              y: '2019',
            })}
          >
            Compare statistics →
          </a>
        ) : (
          <small>Modern series excluded for historical societies</small>
        )}
      </div>
      <div className="cpTwo">
        {[a, b].map((p, i) => (
          <Society
            key={i}
            p={p}
            side={i ? 'Second' : 'First'}
            change={(id) => set({ [i ? 'b' : 'a']: id })}
            topic={topic}
          />
        ))}
      </div>
    </>
  )
}
const empires = profiles.filter((p) => p.type === 'Empire')
export function Empires({ o, set }: Props) {
  const p = empires.find((p) => p.id === o.a) ?? entity('ottoman')!
  const { value: v, failed, retry } = useRecord<Profile>(p.id)
  const [run, play] = useState(false)
  const maps = p.maps,
    idx = Math.max(
      0,
      maps.findIndex(([y]) => y === +o.x),
    )
  const current = maps[idx]
  useEffect(() => {
    if (!run || idx >= maps.length - 1) return
    const timer = setTimeout(() => {
      set({ x: String(maps[idx + 1][0]) }, true)
      if (idx + 1 === maps.length - 1) play(false)
    }, 2300)
    return () => clearTimeout(timer)
  }, [idx, run, maps, set])
  return (
    <>
      <div className="cpControls">
        <SearchChoice
          name="Empire"
          value={p.id}
          choices={choices(empires)}
          choose={(a) => {
            play(false)
            set({ a, x: '', c: '' })
          }}
        />
        <span>{span(p)}</span>
      </div>
      <div className="cpHistory">
        <section>
          {current ? (
            <>
              <div className="cpRail">
                {maps.length > 1 && (
                  <button
                    title={run ? 'Pause empire' : 'Play empire'}
                    onClick={() => {
                      if (idx === maps.length - 1)
                        set({ x: String(maps[0][0]) })
                      play(!run)
                    }}
                  >
                    {run ? <Pause /> : <Play />}
                  </button>
                )}
                {maps.map(([y], i) => (
                  <button
                    aria-pressed={i === idx}
                    key={y}
                    onClick={() => {
                      play(false)
                      set({ x: String(y) })
                    }}
                  >
                    {y < 0 ? Math.abs(y) + ' BCE' : y}
                  </button>
                ))}
              </div>
              <Focus
                key={p.id}
                code={current[1]}
                y={current[0]}
                o={o}
                set={set}
                fallback={
                  ['qing', 'han', 'ming', 'tang', 'song'].includes(p.id)
                    ? '109,34,3'
                    : p.region === 'South Asia'
                      ? '78,22,4'
                      : p.region === 'Africa'
                        ? '0,15,4'
                        : p.region === 'South America'
                          ? '-75,-11,4'
                          : p.region === 'North America'
                            ? '-95,18,4'
                            : p.region === 'Southeast Asia'
                              ? '108,6,4'
                              : p.region === 'Central Asia'
                                ? '80,42,2.5'
                                : p.id === 'russian'
                                  ? '82,54,2'
                                  : '27,42,4'
                }
              />
              <p>
                {p.id === 'rome'
                  ? 'Cliopatria and AWMC use different methods. These estimates do not trace continuous borders.'
                  : 'Highlighted source unit · only listed years are mapped. Dependencies may be separate.'}
              </p>
              <MapNotes />
            </>
          ) : (
            <>
              <Collection mode="profile" profile={p.id} />
              <p>
                No verified boundary series. Follow the documented milestones.
              </p>
            </>
          )}
        </section>
        <section>
          <h2>{p.name}</h2>
          {v ? (
            <>
              <p>{v.development}</p>
              <details>
                <summary>Origins and legacy</summary>
                <p>{v.origins}</p>
                <p>{v.legacy}</p>
              </details>
              <Events p={v} />
              {v.links.map((l) => (
                <p key={l.text}>
                  {l.text}{' '}
                  <a href={url(l.a === p.id ? l.b : l.a)}>{l.type} →</a>
                </p>
              ))}
              <a href={url(p.id)}>Full account and sources →</a>
              {current && <Collection mode="compare" profile={p.id} />}
            </>
          ) : failed ? (
            <button onClick={retry}>Retry profile</button>
          ) : (
            'Loading…'
          )}
        </section>
      </div>
    </>
  )
}
function Focus({
  o,
  set,
  y,
  code,
  pin,
  fallback,
}: Props & { y: number; code?: number; pin?: number[]; fallback: string }) {
  const [drag, paint] = useState('')
  return (
    <Pane
      year={y}
      code={code}
      pin={pin}
      cam={camera(drag || o.c || fallback)}
      update={(c, end) => {
        paint(end ? '' : encode(c))
        if (end) set({ c: encode(c) }, true)
      }}
    />
  )
}
const cityNames = new Map<string, string[]>()
for (const [id, name] of cities) {
  if (!cityNames.has(id)) cityNames.set(id, [])
  cityNames.get(id)!.push(name)
}
const cityList = Array.from(cityNames, ([id, names]) => [
  id,
  names.join(' / '),
  names[names.length - 1],
])
export function Places({ o, set }: Props) {
  const { value: data, failed, retry } = useRecord<Cities>('cities')
  const id = cityList.some(([k]) => k === o.place) ? o.place : 'istanbul'
  const { data: works } = usePack('archive', catalog)
  const rows = [...(data?.[id] ?? [])].sort(
    (a, b) => (a.year || MODERN) - (b.year || MODERN),
  )
  const row = rows.find((c) => (c.year || MODERN) === +o.x) ?? rows[0]
  const p = entity(row?.entity),
    pair = pairs.find((a) => a.place === id)
  const record = useRecord<Profile>(p?.id)
  if (!row)
    return failed ? (
      <button onClick={retry}>Retry settlements</button>
    ) : (
      <p>Loading places…</p>
    )
  const scenes = works
    ?.filter((w) =>
      (sceneLinks as Record<string, string[]>)[id]?.includes(w.id),
    )
    .slice(0, 4)
  const y = row.year || MODERN
  return (
    <>
      <div className="cpControls">
        <SearchChoice
          name="Place"
          choices={cityList}
          value={id}
          choose={(place) => set({ place, x: '', c: '' })}
        />
        <small>
          {rows.length === 1
            ? 'One recorded date'
            : rows.length + ' recorded dates'}{' '}
          · gaps do not establish continuity
        </small>
      </div>
      <div className="cpRail">
        {rows.map((c) => (
          <button
            key={c.year}
            aria-pressed={c === row}
            onClick={() => set({ x: String(c.year || MODERN), c: '' })}
          >
            {label(c.year || MODERN)}
          </button>
        ))}
      </div>
      <div className="cpHistory">
        <section>
          <Focus
            y={y}
            o={o}
            set={set}
            pin={row.point}
            fallback={row.point.join(',') + ',6'}
          />
          {(id === 'rome' || id.startsWith('pl-')) && (
            <p>
              <a
                href={href('maps', {
                  x: '117',
                  y: '200',
                  c: row.point.join(',') + ',6',
                })}
              >
                Compare Roman frontiers here · 117 and 200 CE →
              </a>
              <br />
              <small>
                Regional estimates only. These dates do not establish occupation
                of this site.
              </small>
            </p>
          )}
          <MapNotes />
        </section>
        <section>
          <small>
            {cityDate(row.year)} ·{' '}
            {row.capital ? 'Capital record' : 'Settlement'} · approximate point
          </small>
          <h2>{row.name}</h2>
          <p>
            {[p?.name ?? row.country, row.note].filter(Boolean).join(' · ')}
          </p>
          <Collection mode="panel" place={row.name} />
          {pair && (
            <a href={href('photos', { pair: pair.id })}>
              Then & now · {pair.images[0].year} → {pair.images[1].year}
            </a>
          )}
          {p && (
            <p>
              <a href={'#/discover?entity=' + p.id}>
                Discover related stories →
              </a>
            </p>
          )}
          {p && (
            <>
              <a href={url(p.id)}>Explore {p.name} →</a>
              {record.value && (
                <details>
                  <summary>Events in the wider society</summary>
                  <Events p={record.value} />
                </details>
              )}
              {country[p.id] && (
                <a
                  href={href('stats', {
                    a: country[p.id],
                    b: country[p.id],
                    x: String(row.year || 2000),
                    y: '2019',
                  })}
                >
                  National population and economy →
                </a>
              )}
            </>
          )}
          <p>
            <a
              href={href('maps', {
                x: String(rows[0].year || MODERN),
                y: String(rows.at(-1)!.year || MODERN),
                c: row.point.join(',') + ',6',
              })}
            >
              Compare this location →
            </a>
          </p>
          <details>
            <summary>Settlement source and limits</summary>
            {row.locator && <a href={row.locator}>Coordinate reference · </a>}
            {[row.credit, row.source, row.raw].filter(Boolean).join(' · ')}.
            City observations do not establish uninterrupted political control.
            National figures do not measure city populations.{' '}
            <a
              href={
                row.source === 'gw'
                  ? 'https://icr.ethz.ch/data/cshapes/'
                  : ['market', 'site'].includes(row.source) && row.credit
                    ? row.credit
                    : row.source.startsWith('http')
                      ? row.source
                      : 'https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-populated-places/'
              }
            >
              Source →
            </a>
          </details>
        </section>
      </div>
      {!!scenes?.length && (
        <section>
          <h2>Views of this place</h2>
          <p>Image dates are independent of the selected settlement record.</p>
          <div className="cpScenes">
            {scenes.map((a) => (
              <a href={'#/archive?q=' + encodeURIComponent(a.title)} key={a.id}>
                <img
                  src={'/visual/' + a.variants[0].file}
                  loading="lazy"
                  alt={a.alt}
                />
                {a.date} · {a.title} →
              </a>
            ))}
          </div>
        </section>
      )}
      {pair && <Photos o={{ pair: pair.id }} set={set} embedded />}
    </>
  )
}
