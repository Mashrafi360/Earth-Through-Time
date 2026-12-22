import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { clear, current, dress, go, still, veil } from '../app/director'
import { Foot } from '../app/Foot'
import { note, stops, useRoute } from '../app/route'
import { entity } from '../library/records'
import { ageOf, ages, until } from '../time/ages'
import { say } from '../time/words'
import { useWorks } from '../world/art'
import type { Work } from '../visual/catalog'
import { Lightbox } from './Lightbox'
import { Wall } from './Wall'
import tones from './tones.json'
import { when } from './when'
import './gallery.css'

// The fifteen research subjects, in plain words. Keys match the catalogue.
export const subjects: Record<number, string> = {
  1: 'Government',
  2: 'Population',
  3: 'Money',
  4: 'Trade',
  5: 'Buildings and cities',
  6: 'Engineering',
  7: 'Science',
  8: 'War and diplomacy',
  9: 'Culture and belief',
  10: 'Daily life',
  11: 'Health and schooling',
  12: 'Environment',
  13: 'Energy and industry',
  14: 'Food and farming',
  15: 'People',
}
const orders = { time: 'Time', place: 'Place', colour: 'Colour' }
type Order = keyof typeof orders
type Group = {
  key: string
  title: string
  note: string
  works: Work[]
  year?: number
}
const tone = (w: Work) =>
  (tones as unknown as Record<string, [number, number, number]>)[w.id] ?? [
    0.5, 0, 0,
  ]
function arrange(works: Work[], by: Order): Group[] {
  if (by === 'colour') {
    // Greys run from light to dark. Colours follow the spectrum from red.
    const quiet = works
        .filter((w) => tone(w)[1] < 0.032)
        .sort((a, b) => tone(b)[0] - tone(a)[0]),
      loud = works
        .filter((w) => tone(w)[1] >= 0.032)
        .sort((a, b) => {
          const band = (w: Work) => Math.floor(((tone(w)[2] + 345) % 360) / 9)
          return (
            band(a) - band(b) ||
            (band(a) % 2 ? 1 : -1) * (tone(a)[0] - tone(b)[0])
          )
        })
    return [{ key: 'colour', title: '', note: '', works: [...loud, ...quiet] }]
  }
  const sorted = works
    .map((w) => ({ w, y: when(w.date) }))
    .sort((a, b) => (a.y ?? 1e5) - (b.y ?? 1e5))
  if (by === 'place') {
    const names = [...new Set(works.map((w) => w.region))].sort()
    return names.map((r) => ({
      key: r,
      title: r,
      note: '',
      works: sorted.filter((o) => o.w.region === r).map((o) => o.w),
    }))
  }
  return [
    ...ages.map((a) => ({
      key: a.id,
      title:
        a.from < -9000
          ? 'Before 1200 BCE'
          : `${say(a.from)} to ${until(a) ? say(until(a)!) : 'now'}`,
      note: a.name,
      year: a.from,
      works: sorted
        .filter((o) => o.y !== undefined && ageOf(o.y) === a)
        .map((o) => o.w),
    })),
    {
      key: 'undated',
      title: 'Undated',
      note: 'The catalogue gives no date',
      works: sorted.filter((o) => o.y === undefined).map((o) => o.w),
    },
  ].filter((g) => g.works.length)
}
export default function Gallery() {
  const route = useRoute(),
    { query } = route,
    by =
      (query.get('by') as Order) in orders
        ? (query.get('by') as Order)
        : 'time',
    q = query.get('q') ?? '',
    subject = Number(query.get('category')) || 0,
    open = query.get('work') ?? undefined,
    { works, failed, retry } = useWorks(),
    slow = useDeferredValue(q),
    page = useRef<HTMLDivElement>(null),
    [text, type] = useState(q)
  const change = (o: Record<string, string | undefined>) => {
    const n = new URLSearchParams(query)
    for (const [k, v] of Object.entries(o))
      if (v) n.set(k, v)
      else n.delete(k)
    const s = n.toString()
    note('#/archive' + (s ? '?' + s : ''))
  }
  const groups = useMemo(() => {
      const t = slow.trim().toLowerCase().split(/\s+/).filter(Boolean),
        found = (works ?? []).filter((w) => {
          if (subject && w.category !== subject) return false
          const all = [
            w.title,
            w.caption,
            w.location,
            w.creator,
            w.date,
            w.kind,
            w.region,
            entity(w.entity)?.name,
          ]
            .join(' ')
            .toLowerCase()
          return t.every((x) => all.includes(x))
        })
      return arrange(found, by)
    }, [works, slow, subject, by]),
    list = useMemo(() => groups.flatMap((g) => g.works), [groups])
  useEffect(() => {
    document.title = 'Gallery · Earth Through Time'
    clear()
    veil(1)
    return () => veil(0)
  }, [])
  // The page takes on the pigments of whichever age is on screen.
  useEffect(() => {
    if (by !== 'time') return
    let frame = 0,
      shown = ''
    const read = () => {
      frame = 0
      const parts = [
          ...(page.current?.querySelectorAll<HTMLElement>('[data-year]') ?? []),
        ],
        on =
          parts.findLast(
            (e) => e.getBoundingClientRect().top < innerHeight * 0.55,
          ) ?? parts[0],
        year = Number(on?.dataset.year)
      if (!on || on.dataset.year === shown) return
      shown = on.dataset.year!
      dress(year)
      const stop = stops.find((s) => ageOf(s) === ageOf(year))!
      if (stop !== current().year)
        void go(stop, { x: innerWidth * 0.1, y: innerHeight })
    }
    const scroll = () => {
      frame ||= requestAnimationFrame(read)
    }
    read()
    addEventListener('scroll', scroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', scroll)
    }
  }, [by, groups])
  // Let each picture travel to its new place when the order changes.
  const reorder = (to: Order) => {
    const apply = () => change({ by: to === 'time' ? undefined : to })
    if (!document.startViewTransition || still.matches) return apply()
    const seen = () =>
        [...(page.current?.querySelectorAll<HTMLElement>('[data-work]') ?? [])]
          .filter((e) => {
            const r = e.getBoundingClientRect()
            return r.bottom > 0 && r.top < innerHeight
          })
          .slice(0, 60),
      tag = (l: HTMLElement[]) =>
        l.forEach(
          (e) =>
            (e.style.viewTransitionName =
              'w-' + e.dataset.work!.replace(/[^\w-]/g, '')),
        )
    tag(seen())
    document.documentElement.classList.add('sorting')
    const t = document.startViewTransition(() => {
      flushSync(apply)
      tag(seen())
    })
    void t.finished.finally(() => {
      document.documentElement.classList.remove('sorting')
      page.current
        ?.querySelectorAll<HTMLElement>('[data-work]')
        .forEach((e) => (e.style.viewTransitionName = ''))
    })
  }
  return (
    <main id="main" tabIndex={-1} className="gallery">
      <header>
        <h1>Gallery</h1>
        <div className="sort">
          <p>
            {works ? works.length.toLocaleString('en') : 'Hundreds of'} objects,
            buildings and photographs from museums, archives and photographers.
          </p>
          <fieldset>
            <legend>Arrange by</legend>
            {(Object.keys(orders) as Order[]).map((o) => (
              <label key={o}>
                <input
                  type="radio"
                  name="order"
                  checked={by === o}
                  onChange={() => reorder(o)}
                />
                <span>{orders[o]}</span>
              </label>
            ))}
          </fieldset>
          <div className="find">
            <input
              type="search"
              value={text}
              onChange={(e) => {
                type(e.target.value)
                change({ q: e.target.value || undefined })
              }}
              placeholder="Find a work"
              aria-label="Find a work"
            />
            <select
              value={subject}
              onChange={(e) =>
                change({
                  category: Number(e.target.value) ? e.target.value : undefined,
                })
              }
              aria-label="Subject"
            >
              <option value={0}>All subjects</option>
              {Object.entries(subjects).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>
      <p className="hidden" role="status">
        {works ? list.length + ' works shown' : 'Loading works'}
      </p>
      <div ref={page} className={'groups by-' + by}>
        {groups.map((g) => (
          <section
            key={g.key}
            data-year={g.year}
            aria-label={g.title || 'All works by colour'}
          >
            {g.title && (
              <header>
                <h2>{g.title}</h2>
                <p>
                  {g.note && g.note + ', '}
                  {g.works.length === 1
                    ? 'one work'
                    : g.works.length + ' works'}
                </p>
              </header>
            )}
            <Wall
              works={g.works}
              open={(id) => change({ work: id })}
              height={by === 'colour' ? 128 : 270}
            />
          </section>
        ))}
        {works && !list.length && (
          <div className="empty">
            <p>No work matches that search.</p>
            <button
              className="solid"
              onClick={() => {
                type('')
                change({ q: undefined, category: undefined })
              }}
            >
              Show everything
            </button>
          </div>
        )}
        {failed && (
          <div className="empty" role="alert">
            <p>The gallery did not load.</p>
            <button className="solid" onClick={retry}>
              Try again
            </button>
          </div>
        )}
      </div>
      <Foot />
      {open && works && (
        <Lightbox
          list={list.some((w) => w.id === open) ? list : works}
          id={open}
          show={(id) => change({ work: id })}
          close={() => change({ work: undefined })}
        />
      )}
    </main>
  )
}
