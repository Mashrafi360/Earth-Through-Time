import { useEffect, useRef, useState } from 'react'
import { still } from '../app/director'
import { ageOf, ages } from '../time/ages'
import { digits, era, say } from '../time/words'
import steps from './crowd.json'

const DOT = 5,
  // One bright paint for each age, light enough to stand on the dark sheet.
  paints = [
    '#6fb2e8',
    '#e0824f',
    '#e2533a',
    '#8c93f0',
    '#a5cbb0',
    '#f2efe4',
    '#e84a78',
    '#5c93ea',
    '#c884d4',
    '#ffffff',
  ],
  rows = steps as [number, number, number][],
  total = Math.ceil(Math.max(...rows.map((r) => r[2])) / DOT),
  // The age in which the count first reached each dot colours it for good.
  born = Array.from({ length: total }, (_, i) => {
    const first = rows.find((r) => r[2] > i * DOT) ?? rows.at(-1)!
    return ages.indexOf(ageOf(first[0]))
  })
const count = (n: number) =>
  n >= 1000
    ? (n / 1000).toFixed(n % 1000 && n < 10000 ? 1 : 0) + ' billion'
    : n + ' million'
const range = (a: number, b: number) =>
  a === b
    ? count(a)
    : b < 1000
      ? `${a} to ${b} million`
      : `${count(a)} to ${count(b)}`
// Humanity as rings of dots. Scrolling steps through the published dates.
export function Crowd() {
  const box = useRef<HTMLElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    want = useRef(rows[0]),
    wake = useRef<() => void>(() => {}),
    [i, set] = useState(0)
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext('2d')!,
      solid = new Float32Array(total),
      ring = new Float32Array(total)
    let frame = 0,
      visible = false,
      w = 0,
      h = 0
    const size = () => {
      const r = Math.min(2, devicePixelRatio)
      w = el.clientWidth
      h = el.clientHeight
      el.width = w * r
      el.height = h * r
      ctx.setTransform(r, 0, 0, r, 0, 0)
      start()
    }
    const draw = () => {
      frame = 0
      const [, low, high] = want.current,
        a = Math.round(low / DOT),
        b = Math.max(1, Math.round(high / DOT)),
        gap = (Math.min(w, h) / 2 - 8) / Math.sqrt(total),
        size = Math.max(1.6, gap * 0.74)
      let moving = false
      ctx.clearRect(0, 0, w, h)
      ctx.lineWidth = Math.max(1, size * 0.28)
      for (let n = 0; n < total; n++) {
        const s = n < a ? 1 : 0,
          o = n < b ? 1 : 0,
          k = still.matches ? 1 : 0.1
        solid[n] += (s - solid[n]) * k
        ring[n] += (o - ring[n]) * k
        if (Math.abs(s - solid[n]) > 0.004 || Math.abs(o - ring[n]) > 0.004)
          moving = true
        else {
          solid[n] = s
          ring[n] = o
        }
        if (ring[n] < 0.01) continue
        // A sunflower's packing keeps every dot the same distance apart.
        const t = n * 2.39996323,
          d = gap * Math.sqrt(n + 0.6),
          // New dots arrive from outside the crowd.
          out = d + (1 - ring[n]) * gap * 9,
          x = w / 2 + Math.cos(t) * out,
          y = h / 2 + Math.sin(t) * out
        ctx.globalAlpha = ring[n]
        ctx.fillStyle = ctx.strokeStyle = paints[born[n]]
        ctx.beginPath()
        ctx.arc(x, y, size - ctx.lineWidth / 2, 0, 7)
        ctx.stroke()
        if (solid[n] > 0.02) {
          ctx.beginPath()
          ctx.arc(x, y, size * solid[n], 0, 7)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
      if (moving && visible) start()
    }
    const start = () => {
      frame ||= requestAnimationFrame(draw)
    }
    wake.current = start
    const ro = new ResizeObserver(size),
      io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting
        if (visible) start()
      })
    ro.observe(el)
    io.observe(el)
    return () => {
      ro.disconnect()
      io.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])
  useEffect(() => {
    const scroll = () => {
      const r = box.current!.getBoundingClientRect(),
        t = -r.top / (r.height - innerHeight),
        n = Math.max(0, Math.min(rows.length - 1, Math.floor(t * rows.length)))
      if (want.current === rows[n]) return
      want.current = rows[n]
      wake.current()
      set(n)
    }
    scroll()
    addEventListener('scroll', scroll, { passive: true })
    addEventListener('resize', scroll)
    return () => {
      removeEventListener('scroll', scroll)
      removeEventListener('resize', scroll)
    }
  }, [])
  const [year, low, high] = rows[i]
  return (
    <section
      ref={box}
      className="crowd"
      style={{ '--steps': rows.length } as React.CSSProperties}
      aria-labelledby="crowd"
    >
      <div className="hold">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="count">
          <h2 id="crowd">Everyone alive</h2>
          <p className="display" aria-hidden="true">
            {digits(year)} <small>{era(year)}</small>
          </p>
          <p className="many" aria-hidden="true">
            {range(low, high)}
          </p>
        </div>
        <p className="key">
          A dot is five million people. A ring is where the lowest and highest
          estimates disagree. Colours mark the age a dot first appeared in.
          <small>
            <a href="https://www.census.gov/data/tables/time-series/demo/international-programs/historical-est-worldpop.html">
              US Census Bureau
            </a>{' '}
            to 1950, then{' '}
            <a href="#/study/SP.POP.TOTL">World Bank and United Nations</a>.
            Only published dates are shown.
          </small>
        </p>
        <i
          className="bar"
          style={{ width: (i / (rows.length - 1)) * 100 + '%' }}
        />
      </div>
      <table className="hidden">
        <caption>World population by date</caption>
        <tbody>
          {rows.map(([y, a, b]) => (
            <tr key={y}>
              <th scope="row">{say(y)}</th>
              <td>{range(a, b)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
