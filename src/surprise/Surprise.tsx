import { useEffect, useRef, useState } from 'react'
import { useCover, wear } from '../app/director'
import { Icon } from '../app/Icon'
import { Lost } from '../app/Lost'
import { forget, mark, useSeen, type Key } from '../app/opened'
import { note, useRoute, visit } from '../app/route'
import { isToday, known, onGlobe, surprise, total } from '../app/surprise'
import { MODERN, alone } from '../dates'
import { Sign } from '../explore/Sign'
import { cite } from '../library/cite'
import { entity, inline, span, type Profile } from '../library/records'
import { useRecord } from '../library/useRecord'
import { Dots } from '../time/Dots'
import { moment, useWords, when } from '../time/moments'
import type { Work } from '../visual/catalog'
import { src, srcset, useWorks } from '../world/art'
import { Cut, find, showing } from '../world/things'
import './surprise.css'

type Told = {
  title: string
  date: string
  // The time whose colours it wears.
  year: number
  place?: string
  more?: { name: string; href: string }
}
function about(kind: string, id: string): Told {
  if (kind === 'event') {
    const m = moment(id)!
    return {
      title: m.title,
      date: alone(when(m)),
      year: m.year,
      place: m.place,
    }
  }
  if (kind === 'thing') {
    const f = find(id)
    return { title: f.name, date: f.date, year: showing(id) }
  }
  const p = entity(id)!,
    map = p.maps[Math.floor(p.maps.length / 2)]
  return {
    title: p.name,
    date: span(p),
    year: map ? map[0] || MODERN : p.start.year,
    place: p.region,
  }
}
const Waiting = ({ failed, retry }: { failed?: boolean; retry: () => void }) =>
  failed ? (
    <p role="alert">
      The text did not load.{' '}
      <button className="text" onClick={retry}>
        Try again
      </button>
    </p>
  ) : (
    <p className="quiet">Loading the story</p>
  )
const Shown = ({ w }: { w: Work }) => (
  <>
    Picture: {w.creator || 'maker not recorded'}.{' '}
    <a href={w.source}>{w.provider}</a>, <a href={w.terms}>{w.license}</a>.
  </>
)
function EventWords({ id, art }: { id: string; art?: Work }) {
  const { words, failed, retry } = useWords(),
    text = words?.[id]
  if (!text) return <Waiting failed={failed} retry={retry} />
  return (
    <>
      <p>{text.what}</p>
      <p>{text.why}</p>
      <p className="credit">
        Sources:{' '}
        {text.refs.map((u, n) => (
          <span key={u}>
            {n > 0 && ', '}
            <a href={u}>{cite(u)}</a>
          </span>
        ))}
        . {art && <Shown w={art} />}
      </p>
    </>
  )
}
function PeopleWords({ id }: { id: string }) {
  const { value: record, failed, retry } = useRecord<Profile>(id)
  if (!record) return <Waiting failed={failed} retry={retry} />
  return (
    <>
      <p>{record.overview}</p>
      <p>{record.legacy}</p>
    </>
  )
}
function ThingWords({ w }: { w: Work }) {
  const p = entity(w.entity),
    // Some records give the material here and then the place again.
    [stuff, more] = w.caption.split(' · ')
  return (
    <>
      <p>
        {more
          ? `Made of ${stuff[0].toLowerCase() + stuff.slice(1)}.`
          : w.caption}
      </p>
      {p && (
        <p>
          From <a href={'#/profile/' + p.id}>{inline(p.name)}</a>, {span(p)}.
        </p>
      )}
      <p className="credit">
        <Shown w={w} />
        {w.license !== 'CC0' && ' The background was removed.'}
      </p>
    </>
  )
}
// One thing at a time, on a sheet in the colours of its own time.
export default function Surprise() {
  const { parts } = useRoute(),
    [kind, id] = parts,
    key = kind + '/' + id
  useEffect(() => {
    if (!kind) note(surprise())
  }, [kind])
  if (!kind) return <main id="main" tabIndex={-1} className="surprise" />
  if (!known(key))
    return (
      <Lost title="Nothing here">
        <p>This atlas has nothing under that name.</p>
        <a className="solid" href="#/surprise">
          Surprise me
        </a>
      </Lost>
    )
  return <One kind={kind} id={id} own={key} />
}
function One({ kind, id, own }: { kind: string; id: string; own: Key }) {
  const it = about(kind, id),
    seen = useSeen(),
    { works, failed, retry } = useWorks(),
    m = kind === 'event' ? moment(id) : undefined,
    art = works?.find((w) => w.id === (kind === 'thing' ? id : m?.art)),
    globe = onGlobe(kind, id),
    down = useRef<{ x: number; y: number }>(undefined),
    // The sheet before this one stays below it while the new one opens.
    [sheets, lay] = useState({ now: it.year, before: it.year, own })
  if (sheets.own !== own) lay({ now: it.year, before: sheets.now, own })
  useCover(it.title, it.year)
  useEffect(() => mark(own), [own])
  useEffect(() => {
    const turn = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowRight' &&
        !e.metaKey &&
        !e.altKey &&
        !e.ctrlKey &&
        !document.querySelector('dialog[open]')
      )
        visit(surprise())
    }
    addEventListener('keydown', turn)
    return () => removeEventListener('keydown', turn)
  }, [])
  return (
    <main
      id="main"
      tabIndex={-1}
      className="surprise"
      style={wear(sheets.before)}
      onTouchStart={(e) => {
        const t = e.touches[0]
        down.current =
          e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : undefined
      }}
      onTouchEnd={(e) => {
        const from = down.current,
          t = e.changedTouches[0]
        down.current = undefined
        if (
          from &&
          from.x - t.clientX > 70 &&
          Math.abs(from.y - t.clientY) < 50
        )
          visit(surprise())
      }}
    >
      <article key={own} className={'found is-' + kind} style={wear(it.year)}>
        <div className="shown-large" aria-hidden="true">
          {kind === 'thing' ? (
            <Cut id={id} eager />
          ) : kind === 'people' ? (
            <Sign id={id} works={works} />
          ) : art ? (
            <img
              src={src(art, 900)}
              srcSet={srcset(art)}
              sizes="(max-width: 720px) 92vw, 48vw"
              alt=""
            />
          ) : (
            (!m!.art || failed) && <Dots at={[m!.at]} near />
          )}
        </div>
        <div className="tale" aria-live="polite">
          <p className="display happened">
            {m && isToday(m.day) && <small>On this day</small>}
            {it.date}
          </p>
          <h1>{it.title}</h1>
          <p className="fact">{kind === 'thing' ? art?.location : it.place}</p>
          <div className="retold">
            {kind === 'event' ? (
              <EventWords id={id} art={art} />
            ) : kind === 'people' ? (
              <PeopleWords id={id} />
            ) : art ? (
              <ThingWords w={art} />
            ) : (
              <Waiting failed={failed} retry={retry} />
            )}
          </div>
        </div>
      </article>
      <nav className="again" style={wear(it.year)} aria-label="Go on">
        <button className="solid" onClick={() => visit(surprise())}>
          <Icon name="die" />
          Another surprise
        </button>
        {globe && (
          <a className="text" href={globe}>
            See it on the globe
          </a>
        )}
        {kind === 'people' && (
          <a className="text" href={'#/profile/' + id}>
            Read the whole story
          </a>
        )}
        <p>
          {seen.size} of {total} found
          <button className="text" onClick={forget}>
            Start over
          </button>
        </p>
      </nav>
    </main>
  )
}
