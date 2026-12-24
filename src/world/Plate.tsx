import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../app/Icon'
import { Outline } from '../app/Outline'
import { mark } from '../app/opened'
import { useShapes } from '../app/shapes'
import { label } from '../app/director'
import { inside, type Geometry, type Place } from '../planet/geometry'
import {
  cities,
  entity,
  mapped,
  span,
  type Profile,
  type Summary,
} from '../library/records'
import { useRecord } from '../library/useRecord'
import { statuses } from '../data/political'
import { MODERN, within } from '../dates'
import { amid, say, survey } from '../time/words'
import { brief, link, moments, onMap } from '../time/moments'
import packs from '../library/maps.json'
import type { Work } from '../visual/catalog'
import { pictures, src, srcset, useWorks } from './art'

export function Panel({
  title,
  close,
  children,
  focus = true,
  turn,
}: {
  title: string
  close: () => void
  children: ReactNode
  focus?: boolean
  // Changes when the panel moves on to another subject.
  turn?: string
}) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    if (focus) ref.current?.focus({ preventScroll: true })
    return () => {
      // What opened it may be gone by now, such as the thing beside the globe.
      const to =
        before?.isConnected && before !== document.body
          ? before
          : document.getElementById('main')
      to?.focus({ preventScroll: true })
    }
  }, [focus])
  useEffect(() => {
    ref.current?.scrollTo(0, 0)
    if (turn) ref.current?.focus({ preventScroll: true })
  }, [turn])
  return (
    <aside
      ref={ref}
      className="panel plate"
      aria-label={title}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          close()
        }
      }}
    >
      <button className="square shut" onClick={close} aria-label="Close">
        <Icon name="close" />
      </button>
      {children}
    </aside>
  )
}
// The picture at the top of a panel. Its room is kept from the start, so the
// words below do not jump when it comes.
export function Art({ w, wait }: { w?: Work; wait: boolean }) {
  const [broken, fail] = useState<string>()
  if (!w) return wait ? <div className="art blank" /> : null
  if (broken === w.id) return null
  const big = w.variants.at(-1)!
  return (
    <img
      key={w.id}
      className="art"
      src={src(w)}
      srcSet={srcset(w)}
      sizes="440px"
      width={big.w}
      height={big.h}
      alt={w.alt}
      onError={() => fail(w.id)}
    />
  )
}
const compact = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumSignificantDigits: 2,
})
export function Outlines({
  p,
  year,
  pick,
}: {
  p: Summary
  year?: number
  pick: (y: number) => void
}) {
  const s = useShapes()?.[p.id],
    row = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const on = row.current?.querySelector<HTMLElement>('[aria-pressed=true]')
    if (on && row.current)
      row.current.scrollLeft = on.offsetLeft - row.current.clientWidth / 2 + 46
  }, [year, s])
  if (!s) return null
  const dates = Object.entries(s.dates).sort((a, b) => +a[0] - +b[0])
  return (
    <div className="outlines" ref={row}>
      {dates.map(([y, [, km]]) => (
        <button key={y} aria-pressed={+y === year} onClick={() => pick(+y)}>
          <Outline id={p.id} year={+y} />
          {say(+y)}
          <br />
          <span style={{ fontWeight: 'var(--book)' }}>
            {compact.format(km)} km²
          </span>
        </button>
      ))}
    </div>
  )
}
// Where to read on. Only the source's own article title is trusted by itself.
function wiki(place: Place, name: string) {
  const title = place.external?.wiki?.split(';')[0].trim()
  return title
    ? 'https://en.wikipedia.org/wiki/' +
        encodeURIComponent(title.replace(/ /g, '_'))
    : 'https://en.wikipedia.org/w/index.php?search=' + encodeURIComponent(name)
}
export function Polity({
  place,
  year,
  geometry,
  close,
  go,
}: {
  place: Place
  year: number
  geometry: Geometry
  close: () => void
  go: (y: number, code?: number) => void
}) {
  const p = mapped(year, place.gwcode),
    name = label(place, year),
    { value: record, failed, retry } = useRecord<Profile>(p?.id),
    { works, failed: noArt } = useWorks(),
    art = p && pictures(works, p.id)[0],
    ruler =
      place.status !== 'external' && place.status !== 'independent'
        ? geometry.places.find((o) => String(o.gwcode) === String(place.owner))
        : undefined,
    capital = record?.capitals.filter((c) => c.year <= year).at(-1),
    // The rest waits for the record, which would push it down.
    here = !p || !!record || failed,
    // Events tied to this society, and those on this map that lie inside it.
    happened = p
      ? moments
          .filter(
            (m) =>
              m.of.includes(p.id) &&
              m.year >= p.start.year &&
              m.year <= (p.end?.year ?? 2026),
          )
          .sort((a, b) => Math.abs(a.year - year) - Math.abs(b.year - year))
          .slice(0, 6)
          .sort((a, b) => a.year - b.year)
      : onMap(year).filter((m) => inside(geometry, place, ...m.at))
  useEffect(() => {
    if (p) mark(`people/${p.id}`)
  }, [p])
  return (
    <Panel title={name} close={close}>
      {/* Every society with a page of its own has a picture. */}
      <Art w={art} wait={!!p && !works && !noArt} />
      <div className="body">
        <h2>{name}</h2>
        {p ? (
          <>
            <p className="fact">
              {p.name !== name && p.name + ' · '}
              {p.type}, {span(p)}
            </p>
            {record ? (
              <>
                <p>{record.overview}</p>
                <dl className="fact">
                  <Fact name="Government">{record.government}</Fact>
                  <Fact name={capital ? 'Capital then' : 'Centres'}>
                    {capital?.name ?? record.places}
                  </Fact>
                </dl>
              </>
            ) : failed ? (
              <p>
                The full record did not load.{' '}
                <button className="text" onClick={retry}>
                  Try again
                </button>
              </p>
            ) : (
              <p className="fact">Loading the record…</p>
            )}
            {here && (
              <a className="solid" href={'#/profile/' + p.id}>
                Read more
                <Icon name="right" />
              </a>
            )}
            {here && p.maps.length > 1 && (
              <>
                <h3>Its outline over time</h3>
                <Outlines
                  p={p}
                  year={year}
                  pick={(y) => {
                    const m = p.maps.find(([a]) => (a || MODERN) === y)
                    go(y, m?.[1])
                  }}
                />
              </>
            )}
          </>
        ) : (
          <>
            <p>There is no page about it in this atlas.</p>
            <a className="solid" href={wiki(place, name)}>
              Read about it on Wikipedia
            </a>
          </>
        )}
        {here && happened.length > 0 && (
          <>
            <h3>What happened there</h3>
            <ul className="list dated">
              {happened.map((m) => (
                <li key={m.id}>
                  <a href={link(m)}>
                    <small>{brief(m)}</small>
                    {m.title}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
        {here && (
          <>
            <h3>About this outline</h3>
            <p className="fact">
              {place.status === 'external'
                ? place.external?.note || survey(year).note
                : statuses[place.status] +
                  (ruler ? ' of ' + label(ruler, year) : '') +
                  ' in the CShapes record for 1 January ' +
                  year +
                  '.'}
              {place.b_def === 0 &&
                ' The source marks this frontier as uncertain, so its edge is drawn softer.'}
            </p>
          </>
        )}
        {here && art && (
          <p className="credit">
            Picture: <a href={'#/pictures?work=' + art.id}>{art.title}</a>,{' '}
            {within(art.date)}. {art.creator}. {art.license}.
          </p>
        )}
      </div>
    </Panel>
  )
}
export const Fact = ({
  name,
  children,
}: {
  name: string
  children: ReactNode
}) => (
  <div style={{ margin: '6px 0' }}>
    <dt style={{ display: 'inline', fontWeight: 'var(--strong)' }}>{name}: </dt>
    <dd style={{ display: 'inline' }}>{children}</dd>
  </div>
)
export function Roster({
  geometry,
  year,
  close,
  pick,
}: {
  geometry: Geometry
  year: number
  close: () => void
  pick: (p: Place) => void
}) {
  const [q, set] = useState(''),
    rows = geometry.places
      .map((p) => ({ p, name: label(p, year), story: mapped(year, p.gwcode) }))
      .filter((r) => r.name.toLowerCase().includes(q.trim().toLowerCase()))
      .sort(
        (a, b) =>
          Number(!!b.story) - Number(!!a.story) || a.name.localeCompare(b.name),
      ),
    s = survey(year),
    of = packs.find((m) => m.id === 'clio-' + year)?.of
  return (
    <Panel title="Mapped polities" close={close}>
      <div className="body long">
        <h2>On&nbsp;the&nbsp;map, {amid(year)}</h2>
        <p>
          {of && of > geometry.places.length
            ? `The source lists ${of} polities for this date. This map keeps the ${geometry.places.length} largest and best known, so it stays readable. `
            : ''}
          {s.note} <a href="#/about">How the maps were made</a>
        </p>
        {geometry.places.length > 12 && (
          <input
            className="filter"
            value={q}
            onChange={(e) => set(e.target.value)}
            placeholder="Filter by name"
            aria-label="Filter by name"
          />
        )}
        <ul className="list">
          {rows.map(({ p, name, story }) => (
            <li key={p.gwcode + '-' + p.fid}>
              <button onClick={() => pick(p)}>
                {name}
                {story && <small>has a story</small>}
              </button>
            </li>
          ))}
        </ul>
        {!rows.length && <p>No mapped name contains “{q}”.</p>}
      </div>
    </Panel>
  )
}
export { cities, entity }
