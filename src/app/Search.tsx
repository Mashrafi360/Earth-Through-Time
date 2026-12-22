import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from './Icon'
import { Outline } from './Outline'
import { norm } from '../library/norm'
import { libraryMatches, type Item } from '../library/search'
import { entity } from '../library/records'
import { findHistory } from '../searchHistory'
import { regions, type Region } from './regions'
import { nearest } from './director'
import { at, visit } from './route'
import { format } from '../dates'
import { say } from '../time/words'

type Hit = {
  key: string
  name: string
  detail: string
  href: string
  shape?: string
  also?: string[]
  year?: number
  region?: Region
}
const starters = [
  'egypt',
  'maya',
  'mali',
  'ottoman',
  'khmer',
  'inca',
  'mughal',
  'song',
  'aksum',
  'rome',
]
function hits(q: string): Hit[] {
  if (!q.trim())
    return starters.flatMap((id) => {
      const p = entity(id)
      return p
        ? [profile({ profile: p, name: p.name, detail: '' } as Item)]
        : []
    })
  const out: Hit[] = [],
    seen = new Set<string>()
  const add = (h: Hit) => {
    if (!seen.has(h.key)) {
      seen.add(h.key)
      out.push(h)
    }
  }
  const year = /^\s*(?:ad\s*)?(\d{1,5})\s*(bce|bc|ce|ad)?\s*$/i.exec(q)
  if (year && +year[1]) {
    const y = +year[1] * (/^b/i.test(year[2] ?? '') ? -1 : 1)
    if (y <= new Date().getFullYear() && y >= -10000)
      add({
        key: 'year',
        name: 'Go to ' + format(y),
        detail: 'The nearest surveyed date opens',
        href: at(nearest(y)),
        year: y,
      })
  }
  const words = norm(q).trim().split(' ')
  for (const r of regions)
    if (
      words[0] &&
      words.every((w) =>
        norm(r.name)
          .split(' ')
          .some((n) => n.startsWith(w)),
      )
    )
      add({
        key: 'r' + r.name,
        name: r.name,
        detail: r.ocean
          ? 'Turn the globe to this ocean'
          : 'Turn the globe here',
        href: '#/',
        region: r,
      })
  for (const i of libraryMatches(q)) {
    if (i.profile && !i.target && !i.city) add(profile(i))
    else if (i.city)
      add({
        key: 'c' + i.city[0] + i.name,
        name: i.name,
        detail: i.type + ' · ' + i.detail,
        href: '#/compare?tab=places&place=' + i.city[0],
      })
    else if (i.target && !i.profile)
      add({
        key: 'u' + i.name,
        name: i.name,
        detail: 'Mapped ' + say(i.target[0]),
        href: at(i.target[0], i.target[1]),
      })
    if (out.length > 80) break
  }
  for (const g of findHistory(q).slice(0, 30))
    if (!out.some((o) => o.name === g.name))
      add({
        key: 'g' + g.name,
        name: g.name,
        detail:
          'Mapped ' +
          (g.years.length > 1
            ? g.years[0] + ' to ' + g.years.at(-1)
            : g.years[0]),
        href: at(g.years.at(-1)!, g.code),
      })
  const t = norm(q).trim(),
    order = new Map(out.map((h) => [h, rank(h, t)]))
  return out.sort((a, b) => order.get(a)! - order.get(b)!).slice(0, 60)
}
// Whole names first, then names that start the same way, then the rest.
const rank = (h: Hit, t: string) => {
  const n = norm(h.name).trim()
  return h.year
    ? -1
    : (n === t
        ? 0
        : h.also?.some((a) => norm(a).trim() === t)
          ? 0.6
          : n.startsWith(t)
            ? 1
            : (' ' + n).includes(' ' + t)
              ? 2
              : 3) + (h.shape ? 0 : 0.5)
}
function profile(i: Item): Hit {
  const p = i.profile!
  return {
    key: p.id,
    name: p.name,
    detail: `${p.region} · ${say(p.start.year)} to ${p.end ? say(p.end.year) : 'today'}`,
    href: '#/profile/' + p.id,
    shape: p.maps.length ? p.id : undefined,
    also: p.aliases,
  }
}
export function Search({
  close,
  jump,
  turn,
}: {
  close: () => void
  jump: (year: number) => void
  turn: (to: Region) => void
}) {
  const ref = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null),
    [q, set] = useState(''),
    slow = useDeferredValue(q)
  const list = useMemo(() => hits(slow), [slow]),
    results = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (!d.open) d.showModal()
  }, [])
  // Closing the dialog hands focus back, then tells the page.
  const shut = () => ref.current?.close()
  const open = (h: Hit) => {
    shut()
    if (h.year) jump(h.year)
    else if (h.region) turn(h.region)
    else visit(h.href)
  }
  return (
    <dialog
      ref={ref}
      className="sheet search"
      aria-label="Search"
      onClose={close}
      onClick={(e) => e.target === e.currentTarget && shut()}
      onKeyDown={(e) => {
        const way = { ArrowDown: 1, ArrowUp: -1 }[e.key]
        if (!way) return
        e.preventDefault()
        const all = [...(results.current?.querySelectorAll('a') ?? [])],
          to = all.indexOf(document.activeElement as HTMLAnchorElement) + way
        if (to < 0) input.current?.focus()
        else all[Math.min(to, all.length - 1)]?.focus()
      }}
    >
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          // The list below can be a moment behind fast typing.
          const [first] = q.trim() ? hits(q) : []
          if (first) open(first)
        }}
      >
        <input
          ref={input}
          autoFocus
          value={q}
          onChange={(e) => set(e.target.value)}
          placeholder="Search"
          aria-label="Search people, places and years"
          autoComplete="off"
          spellCheck={false}
        />
        <button
          type="button"
          className="square"
          onClick={shut}
          aria-label="Close search"
        >
          <Icon name="close" />
        </button>
      </form>
      <p className="hidden" role="status">
        {q.trim() ? list.length + ' results' : ''}
      </p>
      {list.length ? (
        <ul ref={results}>
          {list.map((h) => (
            <li key={h.key}>
              <a
                href={h.href}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return
                  e.preventDefault()
                  open(h)
                }}
              >
                {h.shape ? (
                  <Outline id={h.shape} className="glyph" />
                ) : (
                  <span />
                )}
                <span>
                  <b>{h.name}</b>
                  <small>{h.detail}</small>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="none">
          Nothing here matches “{q}”. Try a place, a people or a year like 1250.
        </p>
      )}
    </dialog>
  )
}
