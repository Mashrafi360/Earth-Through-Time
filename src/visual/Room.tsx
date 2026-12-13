import { useState, useEffect, useRef, useLayoutEffect } from 'react'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Expand,
  Search,
  X,
  Images,
} from 'lucide-react'
import { profiles, entity, url } from '../library/records'
import { categories } from '../data/history'
import type { Selection } from './index'
import './visual.css'
import { load, type Work, type Variant } from './catalog'
const src = (v: Variant) => '/visual/' + v.file
const name = (a: Work) => entity(a.entity)?.name ?? a.region
export function Image({
  item: a,
  full = false,
  large = false,
}: {
  item: Work
  full?: boolean
  large?: boolean
}) {
  const [failed, set] = useState('')
  const thumb = a.variants[0]
  return failed === a.id ? (
    <span className="artMissing">Image unavailable · {a.title}</span>
  ) : (
    <img
      width={thumb.w}
      height={thumb.h}
      alt={a.alt}
      fetchPriority={large ? 'high' : 'auto'}
      loading={full || large ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => set(a.id)}
      src={src(thumb)}
      srcSet={a.variants
        .slice(0, full ? 3 : large ? 2 : 1)
        .map((v) => src(v) + ' ' + v.w + 'w')
        .join(',')}
      sizes={full ? '90vw' : large ? '(max-width:760px) 95vw, 660px' : '330px'}
    />
  )
}
function Viewer({
  works,
  all,
  start,
  close,
}: {
  works: Work[]
  all: Work[]
  start: Work
  close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [a, set] = useState(start)
  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  const i = works.indexOf(a),
    list = i < 0 ? all : works
  useEffect(() => {
    const d = dialog.current
    if (d) {
      d.scrollTop = 0
      if (!d.contains(document.activeElement))
        d.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus()
    }
  }, [a])
  const related = all
    .filter(
      (b) =>
        b !== a &&
        ((b.entity && b.entity === a.entity) ||
          (b.category === a.category && b.region === a.region) ||
          b.location === a.location ||
          (b.event && b.event === a.event)),
    )
    .slice(0, 4)
  function move(n: number) {
    set(list[(list.indexOf(a) + n + list.length) % list.length])
  }
  return (
    <dialog
      className="lightbox"
      ref={dialog}
      aria-label="Full-screen image"
      onCancel={close}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.key === 'ArrowRight') move(1)
        if (e.key === 'ArrowLeft') move(-1)
      }}
    >
      <div className="viewerTop">
        <span>
          Visual archive　 {list.indexOf(a) + 1} / {list.length}
        </span>
        <button
          title="Previous image"
          disabled={list.length < 2}
          onClick={() => move(-1)}
        >
          <ChevronLeft />
        </button>
        <button
          title="Next image"
          disabled={list.length < 2}
          onClick={() => move(1)}
        >
          <ChevronRight />
        </button>
        <button title="Close viewer" onClick={close}>
          <X />
        </button>
      </div>
      <div className="exhibit">
        <div className="mount">
          <Image key={a.id} item={a} full />
        </div>
        <section key={a.id} aria-live="polite">
          <small>
            {a.kind} · {a.date}
          </small>
          <h2>{a.title}</h2>
          <p>{a.caption}</p>
          {a.entity === 'mongol' && (
            <p>Yuan China · related dynastic context</p>
          )}
          <p className="artMeta">
            {a.event && (
              <>
                Related event · {a.event} CE
                <br />
              </>
            )}
            Subject · {a.depicted}
            <br />
            {categories[a.category - 1]}
          </p>
          {a.entity && (
            <a className="toProfile" onClick={close} href={url(a.entity)}>
              {name(a)} →
            </a>
          )}
          <a
            className="moreSubject"
            onClick={close}
            href={'#/archive?category=' + a.category}
          >
            Explore this subject →
          </a>
          {['Shanghai', 'Sydney', 'Padma River'].includes(a.location) && (
            <a
              className="moreSubject"
              href={
                '#/compare?tab=photos&pair=' +
                a.location.toLowerCase().replace(' ', '-')
              }
              onClick={close}
            >
              Then and now →
            </a>
          )}
          <details>
            <summary>Source & attribution · {a.license}</summary>
            <p>
              {a.creator} · {a.provider}
            </p>
            {a.credit && <p>{a.credit}</p>}
            <p>{a.note}</p>
            <a href={a.source}>{a.original ?? 'Museum record'} →</a>
            <br />
            <a href={a.terms}>{a.license} →</a>
          </details>
          {related.length > 0 && (
            <>
              <h3>Look closer</h3>
              <div className="mini">
                {related.map((b) => (
                  <button key={b.id} onClick={() => set(b)}>
                    <Image item={b} />
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </dialog>
  )
}
const fold = (v: string) =>
  v
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
const terms = ['entity', 'era', 'region', 'category', 'kind'] as const
const labels = [
  'Country or civilization',
  'Profile era',
  'Region',
  'Subject',
  'Image type',
]
const searchTerms = new WeakMap<Work, string>()
function indexed(a: Work) {
  const previous = searchTerms.get(a)
  if (previous !== undefined) return previous
  const text = fold(
    [
      a.title,
      name(a),
      a.location,
      a.caption,
      a.creator,
      a.provider,
      a.region,
      a.era,
      a.original,
      a.event,
      a.credit,
      a.license,
      a.date,
      a.depicted,
      a.kind,
      categories[a.category - 1],
    ].join(' '),
  )
  searchTerms.set(a, text)
  return text
}
function Archive({ all, close }: { all: Work[]; close?: () => void }) {
  const params = new URLSearchParams(location.hash.split('?')[1])
  const [filter, update] = useState<Record<string, string>>(() =>
    Object.fromEntries(params),
  )
  const [count, more] = useState(18)
  const [selected, open] = useState<Work>()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])
  function change(next: Record<string, string>) {
    update(next)
    more(18)
    history.replaceState(null, '', '#/archive?' + new URLSearchParams(next))
  }
  const query = fold(filter.q ?? '').trim()
  const matches = all.filter(
    (a) =>
      terms.every((k) => !filter[k] || String(a[k]) === filter[k]) &&
      (!query || indexed(a).includes(query)),
  )
  return (
    <div
      className="reader archive"
      data-era={filter.era}
      ref={ref}
      role="main"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close?.()
      }}
    >
      <div className="folio">
        <button onClick={close}>
          <ArrowLeft size={18} /> Return to map
        </button>
        <span>Earth Through Time</span>
        <img alt="" src="/favicon.svg" />
      </div>
      <div className="collection">
        <div className="galleryHead">
          <div>
            <small>Objects · Places · People</small>
            <h1>Visual archive</h1>
          </div>
          <label>
            <Search size={18} />
            <input
              type="search"
              aria-label="Search archive"
              placeholder="Find a place, object or artist…"
              value={filter.q ?? ''}
              onChange={(e) => change({ ...filter, q: e.target.value })}
            />
          </label>
        </div>
        <div className="artFilters">
          {terms.map((k, j) => (
            <select
              key={k}
              aria-label={labels[j]}
              value={filter[k] ?? ''}
              onChange={(e) => change({ ...filter, [k]: e.target.value })}
            >
              <option value="">{labels[j]}</option>
              {(k === 'entity'
                ? profiles.map((p) => [p.id, p.name])
                : k === 'category'
                  ? categories.map((c, i) => [String(i + 1), c])
                  : Array.from(new Set(all.map((a) => a[k]))).map((x) => [x, x])
              )
                .sort((a, b) => a[1].localeCompare(b[1]))
                .map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
            </select>
          ))}
        </div>
        <div className="collectionCount">
          <span role="status">
            {matches.length} {matches.length === 1 ? 'work' : 'works'} ·{' '}
            {filter.era
              ? 'Era follows the linked society'
              : 'Dates show creation'}
          </span>
          <button onClick={() => change({})}>Clear filters</button>
        </div>
        {!matches.length && (
          <p>No matches. Try a broader subject or clear the filters.</p>
        )}
        <div className="plates">
          {matches.slice(0, count).map((a, i) => (
            <button key={a.id} className="plateItem" onClick={() => open(a)}>
              <span className="frame" data-object={a.id.startsWith('cma')}>
                <Image item={a} large={i === 0} />
                <Expand size={18} />
              </span>
              <small>
                {name(a)} · {a.date}
              </small>
              <strong>{a.title}</strong>
            </button>
          ))}
        </div>
        {matches.length > count && (
          <button className="primary nextArt" onClick={() => more(count + 18)}>
            Show more works
          </button>
        )}
      </div>
      {selected && (
        <Viewer
          works={matches}
          all={all}
          start={selected}
          close={() => open(undefined)}
        />
      )}
    </div>
  )
}
export default function Room(p: Selection) {
  const [all, put] = useState<Work[] | null>(),
    [attempt, retry] = useState(0),
    [selected, open] = useState<Work>()
  useEffect(() => {
    let live = true
    load()
      .then((data) => {
        if (live) put(data)
      })
      .catch(() => {
        if (live) put(null)
      })
    return () => {
      live = false
    }
  }, [attempt])
  if (!all && ['timeline', 'subject', 'world', 'shelf'].includes(p.mode))
    return null
  if (!all)
    return (
      <div
        role="status"
        className={
          p.mode === 'archive'
            ? 'reader artMissing'
            : p.mode === 'profile'
              ? 'artMissing artOpening'
              : 'artMissing'
        }
      >
        {all === null ? (
          <button
            onClick={() => {
              put(undefined)
              retry(attempt + 1)
            }}
          >
            Collection unavailable · Retry
          </button>
        ) : (
          'Opening collection…'
        )}
        {p.close && <button onClick={p.close}>Return to map</button>}
      </div>
    )
  if (p.mode === 'shelf')
    return (
      <a href="#/archive" aria-label="Explore the visual archive">
        {all.slice(0, 3).map((x) => (
          <Image key={x.id} item={x} />
        ))}
        <span>
          Explore the
          <br />
          visual archive →
        </span>
      </a>
    )
  if (p.mode === 'archive') return <Archive all={all} close={p.close} />
  const works = all.filter(
    (a) =>
      (!p.profile || a.entity === p.profile) &&
      (!p.place || (a.original && a.location === p.place)) &&
      (!p.subject || a.category === p.subject),
  )
  const a = p.event
    ? (p.mode === 'timeline' ? [...works].reverse() : works).find(
        (x) =>
          x.event === p.event ||
          (p.mode === 'world' && x.date === String(p.event)),
      )
    : works[0]
  if (!a) return null
  if (p.mode === 'subject')
    return (
      <a
        className="subjectArt"
        href={
          '#/archive?category=' +
          p.subject +
          (p.profile ? '&entity=' + p.profile : '')
        }
      >
        {works.slice(0, 3).map((x) => (
          <Image key={x.id} item={x} />
        ))}
        <span>
          In the archive
          <br />
          {works.length} {works.length === 1 ? 'work' : 'works'} →
        </span>
      </a>
    )
  const hero = p.mode === 'profile'
  return (
    <div className={'piece ' + p.mode}>
      <button className="plateItem" onClick={() => open(a)}>
        <span className="frame" data-object={a.id.startsWith('cma')}>
          <Image key={a.id} item={a} large={hero || p.mode === 'compare'} />
          <Expand size={16} />
        </span>
        <span className="artLabel">
          {p.mode === 'world' && 'From the archive · '}
          {a.title} · {a.kind}, {a.date}
        </span>
      </button>
      {hero && works.length > 1 && (
        <div className="mini">
          {works.slice(1, 5).map((b) => (
            <button key={b.id} onClick={() => open(b)}>
              <Image item={b} />
            </button>
          ))}
        </div>
      )}
      {hero && (
        <a className="collectionLink" href={'#/archive?entity=' + p.profile}>
          <Images size={17} /> Explore the collection · {works.length}
        </a>
      )}
      {selected && (
        <Viewer
          works={works}
          all={all}
          start={selected}
          close={() => open(undefined)}
        />
      )}
    </div>
  )
}
