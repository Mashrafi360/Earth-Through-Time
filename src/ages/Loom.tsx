import { useEffect, useMemo, useRef, useState } from 'react'
import { clear, dress, go, veil } from '../app/director'
import { note, read, stops, useRoute } from '../app/route'
import { profiles, span, type Summary } from '../library/records'
import { ageOf } from '../time/ages'
import { place, range, yearAt } from '../time/scale'
import { all, type Moment } from '../world/annals'
import { Crowd } from './Crowd'
import { Sizes } from './Sizes'
import { Foot } from '../app/Foot'
import './loom.css'

const regions = [
  'North America',
  'South America',
  'Africa',
  'Europe',
  'Middle East',
  'Central Asia',
  'South Asia',
  'East Asia',
  'Southeast Asia',
  'Oceania',
]
const LENGTH = 9600
type Strand = {
  p: Summary
  from: number
  to: number
  row: number
  group: number
  knots: Moment[]
}
// Lay every lifespan in the first free row of its region.
function warp() {
  const strands: Strand[] = [],
    heads: { name: string; row: number; group: number }[] = []
  let row = 0
  regions.forEach((name, group) => {
    const ends: number[] = []
    heads.push({ name, row, group })
    for (const p of profiles
      .filter((p) => p.region === name)
      .sort((a, b) => a.start.year - b.start.year)) {
      const from = place(p.start.year) * LENGTH,
        to = place(p.end?.year ?? 2026) * LENGTH,
        need = from + Math.max(to - from, p.name.length * 8.6 + 28)
      let lane = ends.findIndex((e) => e + 12 < from)
      if (lane < 0) lane = ends.length
      ends[lane] = need
      strands.push({
        p,
        from,
        to,
        row: row + lane,
        group,
        knots: all.filter((m) => m.entity === p.id),
      })
    }
    row += ends.length
  })
  return { strands, heads, rows: row }
}
export default function Loom() {
  const box = useRef<HTMLDivElement>(null),
    track = useRef<HTMLDivElement>(null),
    { strands, heads, rows } = useMemo(() => warp(), []),
    [year, setYear] = useState(range[0]),
    [over, setOver] = useState<Summary>(),
    asked = useRoute().query.get('y'),
    under = useRef(NaN),
    noted = useRef<string>(undefined)
  const age = ageOf(year)
  useEffect(() => {
    document.title = 'Ages · Earth Through Time'
    clear()
    veil(1)
    return () => veil(0)
  }, [])
  // The page scrolls normally. Its position sets the year under the needle.
  useEffect(() => {
    const el = box.current!,
      y = Number(read().query.get('y'))
    if (y)
      scrollTo({ top: el.offsetTop + place(y) * LENGTH, behavior: 'instant' })
    let frame = 0,
      timer = 0,
      shown = NaN
    const step = () => {
      frame = 0
      const at = Math.min(LENGTH, Math.max(0, scrollY - el.offsetTop))
      track.current?.style.setProperty('--at', at + 'px')
      const now = Math.round(yearAt(at / LENGTH)) || 1
      if (now !== shown) {
        shown = under.current = now
        setYear(now)
      }
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (read().scene !== 'ages') return
        noted.current = at > 40 ? String(now) : ''
        note('#/ages' + (at > 40 ? '?y=' + now : ''))
      }, 300)
    }
    const scroll = () => {
      frame ||= requestAnimationFrame(step)
    }
    step()
    addEventListener('scroll', scroll, { passive: true })
    addEventListener('resize', scroll)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      removeEventListener('scroll', scroll)
      removeEventListener('resize', scroll)
    }
  }, [])
  // Follow a link to another year, or back to the start.
  useEffect(() => {
    const y = asked ? Number(asked) : range[0],
      top = box.current!.offsetTop
    // The page wrote this one itself, and may have scrolled on since.
    if ((asked ?? '') === noted.current) return
    if (!Number.isFinite(y) || y === under.current) return
    if (!asked && scrollY - top <= 40) return
    scrollTo({ top: asked ? top + place(y) * LENGTH : 0, behavior: 'instant' })
  }, [asked])
  // Repaint the page when the needle enters another age.
  useEffect(() => {
    dress(year)
    void go(
      stops.find((s) => ageOf(s) === age)!,
      { x: innerWidth * 0.42, y: innerHeight * 0.45 },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [age])
  // A sideways drag also moves time.
  useEffect(() => {
    const el = box.current!
    let x = 0,
      total = 0,
      held = false
    const down = (e: PointerEvent) => {
      held = !e.button
      x = e.clientX
      total = 0
    }
    const move = (e: PointerEvent) => {
      // A release outside the window never arrives here.
      if (!e.buttons) held = false
      if (!held) return
      scrollBy({ top: x - e.clientX, behavior: 'instant' })
      total += Math.abs(x - e.clientX)
      x = e.clientX
    }
    const up = () => (held = false)
    const click = (e: MouseEvent) => {
      if (total > 8) e.preventDefault()
    }
    el.addEventListener('pointerdown', down)
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    el.addEventListener('click', click, true)
    return () => {
      el.removeEventListener('pointerdown', down)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
      el.removeEventListener('click', click, true)
    }
  }, [])
  const alive = strands.filter(
      (s) => s.p.start.year <= year && (s.p.end?.year ?? 2026) >= year,
    ).length,
    // The last thing to pass under the needle.
    news = all.findLast((m) => m.year <= year)
  return (
    <main id="main" tabIndex={-1}>
      <h1 className="hidden">Ages: every civilization side by side in time</h1>
      <section
        ref={box}
        className="loom"
        style={
          { '--len': LENGTH + 'px', '--rows': rows } as React.CSSProperties
        }
        aria-label="Timeline of civilizations"
      >
        <div className="frame">
          <ul className="regions" aria-hidden="true">
            {heads.map((h) => (
              <li
                key={h.name}
                style={
                  { '--row': h.row, '--group': h.group } as React.CSSProperties
                }
              >
                {h.name}
              </li>
            ))}
          </ul>
          <div className="web">
            <div className="track" ref={track}>
              {strands.map((s) => {
                const on =
                  s.p.start.year <= year && (s.p.end?.year ?? 2026) >= year
                return (
                  <a
                    key={s.p.id}
                    href={'#/profile/' + s.p.id}
                    draggable={false}
                    className={
                      'strand' +
                      (on ? ' on' : '') +
                      (s.p.start.precision === 'year' ? '' : ' frayA') +
                      (s.p.end && s.p.end.precision !== 'year'
                        ? ' frayB'
                        : '') +
                      (s.p.end ? '' : ' runs')
                    }
                    style={
                      {
                        '--from': s.from + 'px',
                        '--wide': s.to - s.from + 'px',
                        '--row': s.row,
                        '--group': s.group,
                      } as React.CSSProperties
                    }
                    onPointerEnter={(e) =>
                      e.pointerType !== 'touch' && setOver(s.p)
                    }
                    onPointerLeave={() => setOver(undefined)}
                    onFocus={(e) => {
                      setOver(s.p)
                      if (e.currentTarget.matches(':focus-visible'))
                        scrollTo({
                          top: box.current!.offsetTop + s.from + 40,
                          behavior: 'instant',
                        })
                    }}
                    onBlur={() => setOver(undefined)}
                    aria-label={s.p.name + ', ' + span(s.p)}
                  >
                    <span className="cloth" />
                    {s.knots.map((k) => (
                      <i
                        key={k.id}
                        style={{
                          left: `clamp(4px, ${place(k.year) * LENGTH - s.from}px, 100% - 4px)`,
                        }}
                        className={k.year <= year ? 'tied' : ''}
                      />
                    ))}
                    <span className="name">{s.p.name}</span>
                  </a>
                )
              })}
            </div>
          </div>
          <div className="needle" aria-hidden="true" />
          <div className="shuttle">
            <p className="display when" aria-hidden="true">
              {Math.abs(year)}
              <small>{year < 0 ? 'BCE' : 'CE'}</small>
            </p>
            <div className="news">
              {over ? (
                <p>
                  <b>{over.name}</b>
                  {over.type}, {span(over)}
                </p>
              ) : news ? (
                <p key={news.id} className="passing">
                  <b>{news.title}</b>
                  {news.about ? 'About ' : ''}
                  {Math.abs(news.year)} {news.year < 0 ? 'BCE' : 'CE'},{' '}
                  {news.people}
                </p>
              ) : (
                <p>
                  <b>Scroll to weave</b>
                  Each ribbon is one society's lifetime. Frayed ends mean the
                  date is approximate.
                </p>
              )}
              <p className="count">
                {alive === 1
                  ? 'One of these societies is'
                  : alive + ' of these societies are'}{' '}
                alive at the needle
              </p>
            </div>
          </div>
        </div>
      </section>
      <Crowd />
      <Sizes />
      <Foot />
    </main>
  )
}
