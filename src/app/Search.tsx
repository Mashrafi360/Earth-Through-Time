import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from './Icon'
import { Outline } from './Outline'
import { norm } from '../library/norm'
import { libraryMatches, type Item } from '../library/search'
import { entity } from '../library/records'
import { findHistory } from '../searchHistory'
import { regions, type Region } from './regions'
import { mapped, nearest } from './director'
import { at, visit } from './route'
import { format, alone } from '../dates'
import {
  link,
  moment,
  moments,
  tours,
  when,
  type Moment,
} from '../time/moments'
import { periods } from '../time/periods'
import { say } from '../time/words'
import { games } from '../play/games'
import { allFinds, find, picture, thingAt } from '../world/things'

type Hit = {
  key: string
  name: string
  detail: string
  href: string
  shape?: string
  also?: string[]
  year?: number
  region?: Region
  // Events and tours have a mark in place of an outline.
  mark?: 'event' | 'tour' | 'right'
  // A thing beside the globe shows itself.
  thing?: string
  first?: boolean
}
const starters = [
  'rome',
  'm:bastille',
  'egypt',
  'm:columbus',
  'mongol',
  'm:moon',
  'ottoman',
  'm:machu',
  'mughal',
  'm:ww2',
  'maya',
  'm:qin',
]
// Pages and games, with the words people may use for them.
const pages: [name: string, detail: string, href: string, words: string][] = [
  ['Map', 'The globe and its timeline', '', 'home globe timeline'],
  [
    'Library',
    'Times, civilizations, tours, pictures and more',
    '#/explore',
    'explore menu',
  ],
  ['Play', 'Five questions a day and four games', '#/play', 'games quiz fun'],
  [
    'Today’s five',
    'Five questions, new every day',
    '#/play/today',
    'daily quiz game questions today',
  ],
  [
    'Surprise me',
    'Something from history at random',
    '#/surprise',
    'random dice die luck',
  ],
  ...Object.values(games).map((g): [string, string, string, string] => [
    g.name,
    'Game',
    '#/play/' + Object.entries(games).find(([, v]) => v === g)![0],
    'game quiz play ' + g.text,
  ]),
  [
    'Tours',
    'Guided tours on the globe and in pictures',
    '#/tours',
    'stories journeys',
  ],
  [
    'Pictures',
    'Objects, buildings and photographs',
    '#/pictures',
    'gallery art photos museum',
  ],
  [
    'Civilizations',
    'Empires, kingdoms and countries',
    '#/people',
    'timeline empires',
  ],
  [
    'Compare',
    'Places, dates, empires and people side by side',
    '#/compare',
    'side by side versus',
  ],
  [
    'Cities',
    'Their names and rulers at each date',
    '#/compare?tab=places',
    'towns places',
  ],
  [
    'World in numbers',
    'Population, income, health and more',
    '#/numbers',
    'statistics data figures population gdp',
  ],
  [
    'Then and now',
    'Two pictures of one place',
    '#/compare?tab=photos',
    'satellite compare before after',
  ],
  [
    'Two dates',
    'Compare two maps on one globe',
    '#/compare?tab=maps',
    'compare maps borders',
  ],
  [
    'Compare two civilizations',
    'Side by side',
    '#/compare?tab=societies',
    'societies empires',
  ],
  [
    'Everyone alive',
    'World population, dot by dot',
    '#/compare?tab=alive',
    'population people',
  ],
  [
    'One scale for all',
    'Empires at their largest',
    '#/compare?tab=scale',
    'size area largest empires',
  ],
  [
    'Sources and methods',
    'Where everything comes from',
    '#/about',
    'about credits licence help',
  ],
  ...periods.map((p): [string, string, string, string] => [
    p.name,
    'A time in history',
    '#/time/' + p.id,
    'era period age ' + p.text,
  ]),
]
const event = (m: Moment): Hit => ({
  key: 'm' + m.id,
  name: m.title,
  detail: alone(when(m)) + ' · ' + m.place,
  href: link(m),
  mark: 'event',
})
// Some events are better known by another word than the ones in their title.
const known: Record<string, string> = {
  bastille: 'french revolution storming',
  jesus: 'christ christianity',
  islam: 'islam medina hijra prophet mecca',
  ww2: 'world war two 2 wwii ww2 hitler invasion',
  sarajevo: 'first world war one 1 wwi ww1 begins assassination archduke',
  revolution: 'russian lenin soviet communism revolution',
  holocaust: 'holocaust jews genocide nazi',
  hiroshima: 'nuclear bomb nagasaki',
  moon: 'apollo landing aldrin space',
  gagarin: 'space cosmonaut yuri',
  dday: 'd-day invasion',
  plague: 'black death',
  influenza: 'spanish influenza pandemic 1918',
  covid: 'coronavirus pandemic',
  crash: 'great depression',
  partition: 'india pakistan independence',
  america: 'american revolution usa united states independence',
  machu: 'machu picchu inca',
  uprising: 'sepoy mutiny rebellion',
  scramble: 'berlin conference colonialism',
  emancipation: 'lincoln civil war slavery',
  dream: 'martin luther king civil rights',
  september: '9/11 terror washington terrorism',
  web: 'internet www',
  dna: 'genetics crick watson franklin',
  type: 'printing chinese',
  gutenberg: 'printing press bible',
  vaccine: 'edward smallpox vaccination',
  renaissance: 'da vinci painting art renaissance leonardo',
  wall: 'cold war',
  missiles: 'cold war cuba cuban missile crisis',
  un: 'united nations charter',
  alphabet: 'phoenician writing letters',
  ashoka: 'kalinga buddhism',
  trajan: 'roman empire britain mesopotamia',
  constantine: 'christianity edict milan persecution roman',
  vikings: 'norse leif erikson',
  aotearoa: 'maori',
  taj: 'tajmahal mughal tomb love emperor',
  silkroad: 'china han trade',
  zero: 'number india mathematics',
  sack: 'mongol hulegu siege abbasid',
  adwa: 'adwa taytu italian invasion menelik',
  angkor: 'khmer temple cambodia',
  qin: 'chinese emperor terracotta army',
  ghana: 'african british freedom',
  zhenghe: 'ming treasure fleets voyages',
  magellan: 'ferdinand elcano circumnavigation magellan ship voyage around',
  tenochtitlan: 'cortes tenochtitlan spain mexico falls',
  cajamarca: 'atahualpa',
  steam: 'industrial revolution',
  opium: 'britain nanjing opening chinese ports',
  prc: 'chinese revolution zedong',
  iran: 'iranian islamic',
  mandela: 'nelson south africa',
  paris: 'climate change agreement',
  kadesh: 'kadesh ramses hittite treaty',
  hannibal: 'punic war carthage',
  democracy: 'athenian cleisthenes',
  buddha: 'siddhartha buddhism',
  musa: 'mali empire pilgrimage',
  gama: 'portuguese explorer',
  luther: 'martin reformation protestant',
  copernicus: 'earth around astronomy',
  edo: 'tokugawa shogun',
  haiti: 'haitian revolution slavery',
  bolivar: 'simon bolivar sucre spain independence',
  meiji: 'meiji restoration modernise',
  electric: 'electric light bulb electricity',
  penicillin: 'antibiotics medicine',
  reform: 'chinese economy reform opening up',
  ussr: 'gorbachev communism',
  maya: 'classic maya tikal',
  baghdad: 'abbasid house of wisdom',
  smallpox: 'vaccination eradicated',
  waterloo: 'wellington french emperor',
  fall: 'barbarians odoacer',
}
const spoken = new Map(
  moments.map((m) => [
    m,
    ' ' +
      norm(
        [m.title, m.place, known[m.id], ...m.of.map((id) => entity(id)?.name)]
          .filter(Boolean)
          .join(' '),
      ),
  ]),
)
function hits(q: string): Hit[] {
  if (!q.trim())
    return starters.flatMap((id) => {
      if (id.startsWith('m:')) return [event(moment(id.slice(2))!)]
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
    // Turning points of that very year come right after it.
    for (const m of moments) if (m.year === y) add({ ...event(m), first: true })
  }
  const words = norm(q).trim().split(' ')
  if (words[0]) {
    for (const m of moments)
      if (words.every((w) => spoken.get(m)!.includes(' ' + w))) add(event(m))
    for (const t of tours)
      if (words.every((w) => (' ' + norm(t.title)).includes(' ' + w)))
        add({
          key: 't' + t.id,
          name: t.title,
          detail: 'Guided tour · ' + t.ids.length + ' stops',
          href: link(moment(t.ids[0])!, t.id),
          mark: 'tour',
        })
  }
  if (words[0]) {
    for (const [name, detail, href, more] of pages)
      if (words.every((w) => (' ' + norm(name + ' ' + more)).includes(' ' + w)))
        add({
          key: 'p' + href,
          name,
          detail,
          href: href || mapped(),
          mark: 'right',
        })
    for (const id of allFinds) {
      const f = find(id)
      if (words.every((w) => (' ' + norm(f.name)).includes(' ' + w)))
        add({
          key: 'f' + id,
          name: f.name,
          detail: 'Object · ' + f.date,
          href: thingAt(id),
          thing: id,
        })
    }
  }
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
        href: mapped(),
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
            ? g.years[0] + ' to ' + say(g.years.at(-1)!)
            : say(g.years[0])),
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
    : h.first
      ? -0.5
      : (n === t
          ? 0
          : h.also?.some((a) => norm(a).trim() === t)
            ? 0.6
            : n.startsWith(t)
              ? 1
              : (' ' + n).includes(' ' + t)
                ? 2
                : 3) + (h.shape ? 0 : h.mark || h.thing ? 0.25 : 0.5)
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
export default function Search({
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
          aria-label="Search events, places, people and years"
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
      {!q.trim() && <h2>Good places to start</h2>}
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
                ) : h.thing ? (
                  <img className="glyph" src={picture(h.thing)} alt="" />
                ) : h.mark ? (
                  <Icon name={h.mark} />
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
          Nothing here matches “{q}”. Try an event, a place or a year like 1250
          CE.
        </p>
      )}
    </dialog>
  )
}
