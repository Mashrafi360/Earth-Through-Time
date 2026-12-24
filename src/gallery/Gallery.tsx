import { useDeferredValue, useMemo, useState } from 'react'
import { useCover } from '../app/director'
import { here, note, useRoute } from '../app/route'
import { Choices, Hall } from '../explore/Frame'
import { entity } from '../library/records'
import { norm } from '../library/norm'
import { periodOf, periods } from '../time/periods'
import { useWorks } from '../world/art'
import type { Work } from '../visual/catalog'
import { Lightbox, useWork } from './Lightbox'
import { Wall } from './Wall'
import { subjects } from './subjects'
import tones from './tones.json'
import { when } from './when'
import './gallery.css'

// How many of a group show before someone asks for all of them.
const FEW = 24
// The first wall, chosen by hand: famous works and places from every part of
// the world, from the pharaohs to a laboratory in orbit.
const best = [
  'oi-a2e34048ebfb8377', // Nefertiti
  'wm-21d221b1accb', // Mansa Musa in the Catalan Atlas
  'met-45434', // The Great Wave
  'oi-2d0e2d7d0d993306', // Terracotta warrior
  'wm-9e6354dfe6e3', // The Taj Mahal
  'wm-7050b3c26a72', // Nebamun’s garden
  'cma-103244', // Sudden Shower over Shin-Ōhashi Bridge
  'wm-10f891dc390b', // Machu Picchu
  'met-318622', // Queen Idia
  'wm-8699831a738d', // Angkor Wat
  'met-436535', // Wheat Field with Cypresses
  'cma-170835', // Nur Jahan
  'wm-0b6ee33ccbcb', // The Monastery at Petra
  'wm-eb7d460cbc67', // Justinian in mosaic
  'cma-158259', // The Blanket Weaver
  'wm-1c47aca47fd8', // Great Zimbabwe
  'cma-147481', // Seated Buddha
  'met-437881', // Young Woman with a Water Pitcher
  'wm-e740b4955e4f', // The Great Wall
  'oi-26114700c478694c', // Moai
  'cma-155400', // Yosemite
  'cma-153768', // Tigress and cubs
  'si-fd540a2f7720', // A Wright aeroplane
  'wm-798f8aced27c', // Kibō in orbit
]
const orders = {
  time: 'By time',
  place: 'By place',
  subject: 'By subject',
  colour: 'By colour',
}
type Order = keyof typeof orders
type Group = [key: string, name: string]
const tone = (w: Work) =>
  (tones as unknown as Record<string, [number, number, number]>)[w.id] ?? [
    0.5, 0, 0,
  ]
// Greys run from light to dark. Colours follow the spectrum from red.
function spectrum(works: Work[]) {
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
  return [...loud, ...quiet]
}
const groupOf = (w: Work, by: Order) => {
  if (by === 'place') return w.region
  if (by === 'subject') return String(w.category)
  const y = when(w.date)
  return y === undefined ? 'undated' : periodOf(y).id
}
// The walls there are in each order. A wall without pictures is left out.
function groupsOf(works: Work[], by: Order): Group[] {
  if (by === 'colour') return []
  const n = new Map<string, number>()
  for (const w of works) {
    const k = groupOf(w, by)
    n.set(k, (n.get(k) ?? 0) + 1)
  }
  if (by === 'place')
    return [...n.keys()].sort().map((region) => [region, region])
  if (by === 'subject')
    return [...n]
      .sort((a, b) => b[1] - a[1])
      .map(([k]) => [k, subjects[Number(k)]])
  return [
    ['best', 'Highlights'],
    ...periods.map((p): Group => [p.id, p.name]),
    ...(n.has('undated') ? [['undated', 'Undated'] as Group] : []),
  ]
}
export default function Gallery() {
  const { query } = useRoute(),
    subject = query.get('category'),
    // Older links name a subject on its own.
    by: Order = subject
      ? 'subject'
      : ((Object.keys(orders) as Order[]).find((o) => o === query.get('by')) ??
        'time'),
    q = query.get('q') ?? entity(query.get('entity') ?? '')?.name ?? '',
    { open, show, close } = useWork(),
    { works, failed, retry } = useWorks(),
    slow = useDeferredValue(q).trim(),
    [text, type] = useState(q),
    [held, hold] = useState(q),
    [whole, openGroup] = useState('')
  // The box follows the address when a link changes it.
  if (held !== q) {
    hold(q)
    if (text.trim() !== q.trim()) type(q)
  }
  const groups = useMemo(() => groupsOf(works ?? [], by), [works, by]),
    asked = subject ?? query.get('on'),
    on = groups.find(([k]) => k === asked)?.[0] ?? groups[0]?.[0],
    list = useMemo(() => {
      const all = works ?? [],
        t = norm(slow).split(' ').filter(Boolean),
        inTime = (l: Work[]) =>
          l
            .map((w) => ({ w, y: when(w.date) ?? 1e5 }))
            .sort((a, b) => a.y - b.y)
            .map((o) => o.w)
      if (t.length)
        return inTime(
          all.filter((w) => {
            const words = norm(
              [
                w.title,
                w.caption,
                w.location,
                w.creator,
                w.date,
                w.kind,
                w.region,
                entity(w.entity)?.name,
              ].join(' '),
            )
            return t.every((x) => words.includes(x))
          }),
        )
      if (by === 'colour') return spectrum(all)
      if (on === 'best')
        return best
          .map((id) => all.find((w) => w.id === id))
          .filter((w) => w !== undefined)
      return inTime(all.filter((w) => groupOf(w, by) === on))
    }, [works, slow, by, on]),
    wall = slow || by === 'colour' ? by : by + on,
    cut = !slow && by !== 'colour' && whole !== wall && list.length > FEW + 4
  const shown = works?.find((w) => w.id === query.get('work'))
  useCover(shown?.title ?? 'Pictures', 'night')
  // A choice starts a fresh wall, so whatever was searched for goes.
  const change = (o: Record<string, string | undefined>) =>
    note(here({ q: undefined, category: undefined, entity: undefined, ...o }))
  return (
    <Hall
      here="Pictures"
      choices={
        <Choices
          label="Which pictures"
          list={groups}
          now={slow ? undefined : on}
          pick={(k) =>
            change({
              by: by === 'time' ? undefined : by,
              on: k === groups[0][0] ? undefined : k,
            })
          }
        >
          <div className="tools-for-pictures">
            <select
              value={by}
              aria-label="Arrange the pictures"
              onChange={(e) =>
                change({
                  by: e.target.value === 'time' ? undefined : e.target.value,
                  on: undefined,
                })
              }
            >
              {Object.entries(orders).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <input
              type="search"
              value={text}
              onChange={(e) => {
                type(e.target.value)
                note(
                  here({
                    q: e.target.value || undefined,
                    entity: undefined,
                  }),
                )
              }}
              placeholder={
                works ? `Find in all ${works.length}` : 'Find a picture'
              }
              aria-label="Find a picture"
            />
          </div>
        </Choices>
      }
    >
      <p className="hidden" role="status">
        {works ? list.length + ' pictures found' : 'Loading pictures'}
      </p>
      <div className={'hang' + (by === 'colour' && !slow ? ' by-colour' : '')}>
        {!works && !failed && <p className="empty">Loading pictures</p>}
        {list.length > 0 && (
          <Wall
            key={wall}
            works={cut ? list.slice(0, FEW) : list}
            open={show}
            height={by === 'colour' && !slow ? 116 : 250}
          />
        )}
        {cut && (
          <button className="solid" onClick={() => openGroup(wall)}>
            Show all {list.length}
          </button>
        )}
        {works && !list.length && (
          <div className="empty">
            <p>No picture matches that search.</p>
            <button
              className="solid"
              onClick={() => {
                type('')
                change({ on: undefined })
              }}
            >
              Back to the highlights
            </button>
          </div>
        )}
        {failed && (
          <div className="empty" role="alert">
            <p>The pictures did not load.</p>
            <button className="solid" onClick={retry}>
              Try again
            </button>
          </div>
        )}
      </div>
      {open && works && (
        <Lightbox
          list={list.some((w) => w.id === open) ? list : works}
          id={open}
          show={show}
          close={close}
        />
      )}
    </Hall>
  )
}
