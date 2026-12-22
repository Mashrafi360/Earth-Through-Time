import { useEffect, useMemo, useRef, useState } from 'react'
import { clear, go, nearest, still, veil, wear } from '../app/director'
import { Foot } from '../app/Foot'
import { at, note, useRoute } from '../app/route'
import { profiles, span, type Summary } from '../library/records'
import { ageOf } from '../time/ages'
import { Dots } from '../time/Dots'
import { link, moments, when, type Moment } from '../time/moments'
import { periodOf, periods, type Period } from '../time/periods'
import { place } from '../time/scale'
import { say } from '../time/words'
import type { Work } from '../visual/catalog'
import { src, srcset, useWorks } from '../world/art'
import { Crowd } from './Crowd'
import { Sizes } from './Sizes'
import './timeline.css'

const regions = [
  'Europe',
  'Middle East',
  'Africa',
  'Central Asia',
  'South Asia',
  'East Asia',
  'Southeast Asia',
  'North America',
  'South America',
  'Oceania',
]
const now = new Date().getFullYear(),
  endOf = (p: Summary) => p.end?.year ?? now
// Lay every lifespan in the first free row of its region. Names need room too,
// so a short life still keeps a readable line to itself.
function rows(name: string) {
  const ends: number[] = []
  const bars = profiles
    .filter((p) => p.region === name)
    .sort((a, b) => a.start.year - b.start.year)
    .map((p) => {
      const from = place(p.start.year),
        to = place(endOf(p)),
        // Close to today a name has no room on the right.
        text = p.name.length * 0.0066 + 0.014,
        left = to - from < text && from + text > 1,
        head = left ? Math.min(from, to - text) : from,
        tail = left ? to : Math.max(to, from + text)
      let lane = ends.findIndex((e) => e + 0.004 < head)
      if (lane < 0) lane = ends.length
      ends[lane] = tail
      return { p, from, to, lane, left, head, tail }
    })
  return { name, bars, lanes: ends.length }
}
function Chart() {
  const groups = useMemo(() => regions.map(rows), [])
  return (
    <section className="lives" aria-labelledby="lives">
      <h2 id="lives">Who lived when</h2>
      <p>
        Each bar is the lifetime of one civilization. Choose one to read its
        story. Recent centuries get more room, because more is known about them.
      </p>
      <div className="scroll" tabIndex={0} aria-label="Chart of civilizations">
        <div className="sheetlike">
          <div className="bounds" aria-hidden="true">
            {periods.map((p) => (
              <span
                key={p.id}
                style={{ left: place(Math.max(p.from, -3150)) * 100 + '%' }}
              >
                {p.name}
              </span>
            ))}
          </div>
          {groups.map((g) => (
            <div className="region" key={g.name}>
              <h3>{g.name}</h3>
              <ul style={{ '--lanes': g.lanes } as React.CSSProperties}>
                {g.bars.map((b) => (
                  <li
                    key={b.p.id}
                    className={b.left ? 'left' : ''}
                    style={
                      {
                        left: b.head * 100 + '%',
                        width: (b.tail - b.head) * 100 + '%',
                        '--lane': b.lane,
                      } as React.CSSProperties
                    }
                  >
                    <a href={'#/profile/' + b.p.id} title={span(b.p)}>
                      <i
                        style={{
                          background: ageOf(b.p.start.year).washes[1],
                          left:
                            ((b.from - b.head) / (b.tail - b.head)) * 100 + '%',
                          width:
                            ((b.to - b.from) / (b.tail - b.head)) * 100 + '%',
                        }}
                      />
                      <span>{b.p.name}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
function Card({ m, art }: { m: Moment; art?: Work }) {
  return (
    <li>
      <a href={link(m)}>
        {art ? (
          <img
            src={src(art, 360)}
            srcSet={srcset(art)}
            sizes="(max-width: 560px) 44vw, (max-width: 960px) 30vw, 22vw"
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : (
          <Dots at={[m.at]} near />
        )}
        <span className="happened">{when(m)}</span>
        <b>{m.title}</b>
        <small>{m.place}</small>
      </a>
    </li>
  )
}
const dates = (p: Period) =>
  p.to >= now
    ? 'From ' + p.from
    : p.from < 0 && p.to < 0
      ? `${-p.from} to ${-p.to} BCE`
      : `${say(p.from).replace(' CE', '')} to ${say(p.to).replace(p.from < 0 ? '' : ' CE', '')}`
// The page is painted chapter by chapter in the colours of each time.
const paint = (p: Period) => wear(Math.min(2000, Math.max(p.from, p.to - 60)))
function Chapter({ p, works }: { p: Period; works: Map<string, Work> }) {
  const list = moments.filter((m) => periodOf(m.year) === p),
    people = profiles
      .filter((o) => o.start.year <= p.to && endOf(o) >= p.from)
      .sort((a, b) => a.name.localeCompare(b.name))
  return (
    <section className="chapter" id={'p-' + p.id} style={paint(p)}>
      <header>
        <p className="dates">{dates(p)}</p>
        <h2>{p.name}</h2>
        <p>{p.text}</p>
        <a className="solid" href={at(nearest(Math.min(2019, list[0].year)))}>
          See this time on the map
        </a>
      </header>
      <ol className="cards">
        {list.map((m) => (
          <Card key={m.id} m={m} art={works.get(m.art ?? '')} />
        ))}
      </ol>
      <div className="people">
        <h3>Who was there</h3>
        <ul>
          {people.map((o) => (
            <li key={o.id}>
              <a href={'#/profile/' + o.id}>{o.name}</a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
export default function Timeline() {
  const { works } = useWorks(),
    map = useMemo(() => new Map(works?.map((w) => [w.id, w])), [works]),
    { query } = useRoute(),
    page = useRef<HTMLElement>(null),
    strip = useRef<HTMLElement>(null),
    [active, setActive] = useState<string>(),
    asked = query.get('y')
      ? periodOf(Number(query.get('y'))).id
      : (query.get('p') ?? undefined),
    written = useRef<string>(undefined)
  useEffect(() => {
    document.title = 'Timeline · Earth Through Time'
    clear()
    veil(1)
    void go(-1500)
    return () => veil(0)
  }, [])
  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      let on: string | undefined
      page.current?.querySelectorAll('.chapter').forEach((e) => {
        const r = e.getBoundingClientRect()
        if (r.top < innerHeight * 0.4 && r.bottom > innerHeight * 0.3)
          on = e.id.slice(2)
      })
      setActive(on)
    }
    const scroll = () => {
      frame ||= requestAnimationFrame(read)
    }
    read()
    addEventListener('scroll', scroll, { passive: true })
    addEventListener('resize', scroll)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', scroll)
      removeEventListener('resize', scroll)
    }
  }, [])
  // The address follows the chapter, so a link or Back returns to it.
  useEffect(() => {
    if (!active) return
    written.current = active
    note('#/ages?p=' + active)
  }, [active])
  // How much of the window the fixed bars take.
  const covered = () =>
    strip.current!.offsetHeight +
    parseFloat(getComputedStyle(strip.current!).top)
  // The current chapter stays in view where the names scroll sideways.
  useEffect(() => {
    const bar = strip.current!,
      on = bar.querySelector<HTMLElement>('[aria-current]')
    if (on && bar.scrollWidth > bar.clientWidth)
      bar.scrollTo({ left: on.offsetLeft - bar.clientWidth / 3 })
  }, [active])
  const show = (id: string, smooth: boolean) => {
    const el = document.getElementById('p-' + id)
    if (el)
      scrollTo({
        // Just under the bar with the chapters.
        top: el.getBoundingClientRect().top + scrollY - covered(),
        behavior: smooth && !still.matches ? 'smooth' : 'instant',
      })
  }
  useEffect(() => {
    if (asked && asked !== written.current) show(asked, false)
    if (!asked && written.current) {
      written.current = undefined
      scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [asked])
  return (
    <main id="main" tabIndex={-1} className="ages" ref={page}>
      <header className="opening">
        <h1>Timeline</h1>
        <p>
          {moments.length} turning points and {profiles.length} civilizations in
          seven chapters. Click anything to open it.
        </p>
      </header>
      <nav className="chapters" aria-label="Chapters" ref={strip}>
        {periods.map((p) => (
          <button
            key={p.id}
            aria-current={active === p.id || undefined}
            onClick={() => show(p.id, true)}
          >
            {p.name}
          </button>
        ))}
      </nav>
      <Chart />
      {periods.map((p) => (
        <Chapter key={p.id} p={p} works={map} />
      ))}
      <Crowd />
      <Sizes />
      <Foot />
    </main>
  )
}
