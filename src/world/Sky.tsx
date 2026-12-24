import { useEffect, useRef } from 'react'
import { useSize } from '../app/size'
import type { Orbit } from './seat'

const DEG = Math.PI / 180,
  // What the camera sees behind the Earth. It looks down on the north, so the sky of
  // the south stands there. The right ascension is a choice, as the hour is.
  RA = 82,
  DEC = -36,
  // How much of the sky the diagonal of the page spans.
  SPAN = 128,
  // Blue, white, yellow and orange stars.
  TINTS = ['#cfdcff', '#ffffff', '#fff1d0', '#ffd9ad']

// Real stars in their real places. The Earth turns before them, they stand still.
// The front page and the map share them, and behind the map they are faint.
export function Sky({ faint = false }) {
  const calm = useRef<HTMLCanvasElement>(null),
    lively = useRef<HTMLCanvasElement>(null),
    size = useSize()
  useEffect(() => {
    let live = true
    // The page can do without them, so it neither waits nor complains.
    void import('./stars.json')
      .then(({ default: stars }) => {
        if (!live) return
        const w = innerWidth,
          h = innerHeight,
          ratio = Math.min(2, devicePixelRatio),
          scale = Math.hypot(w, h) / (4 * Math.tan((SPAN * DEG) / 4)),
          s0 = Math.sin(DEC * DEG),
          c0 = Math.cos(DEC * DEG),
          [ctx, twinkling] = [calm, lively].map(({ current: c }) => {
            c!.width = w * ratio
            c!.height = h * ratio
            const pen = c!.getContext('2d')!
            pen.scale(ratio, ratio)
            return pen
          })
        // A star between small letters would look like dust.
        const words = [
          ...document.querySelectorAll(
            '.lead p, .top a, .top button, .ways-in a, .stand :is(h1, p, a), .around :is(b, span, .text), .numeral, .relic :is(b, small), .eras button',
          ),
        ].map((e) => e.getBoundingClientRect())
        // Stars as large as the page allows: a phone is held closer.
        const grow = w < 700 ? 1 : 1.25
        for (let i = 0; i < stars.length; i += 4) {
          const l = (stars[i] / 10 - RA) * DEG,
            dec = (stars[i + 1] / 10) * DEG,
            near = s0 * Math.sin(dec) + c0 * Math.cos(dec) * Math.cos(l),
            // Seen from below, so east is on the left.
            k = (2 * scale) / (1 + near),
            x = w / 2 - k * Math.cos(dec) * Math.sin(l),
            y =
              h / 2 -
              k * (c0 * Math.sin(dec) - s0 * Math.cos(dec) * Math.cos(l)),
            bright = 5.4 - stars[i + 2] / 10
          if (near < 0 || x < -4 || x > w + 4 || y < -4 || y > h + 4) continue
          if (
            words.some(
              (o) =>
                x > o.left - 4 &&
                x < o.right + 4 &&
                y > o.top - 2 &&
                y < o.bottom + 2,
            )
          )
            continue
          const star = bright > 2.6 && i % 8 ? twinkling : ctx
          star.fillStyle = TINTS[stars[i + 3]]
          star.globalAlpha = Math.min(1, 0.26 + bright * 0.17)
          star.beginPath()
          star.arc(x, y, (0.4 + 0.29 * bright) * grow, 0, 7)
          star.fill()
        }
        calm.current!.parentElement!.classList.add('out')
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [size, faint])
  return (
    <div className="stars">
      <canvas ref={calm} />
      <canvas ref={lively} className="lively" />
    </div>
  )
}

// One half of the ring that the years go round on.
export function Ring({ of: { x, y, a, b }, back }: { of: Orbit; back?: true }) {
  const id = back ? 'far' : 'near'
  return (
    <svg className="ring" aria-hidden="true">
      <linearGradient
        id={id}
        gradientUnits="userSpaceOnUse"
        x1={0}
        x2={0}
        y1={y - b}
        y2={y + b}
      >
        <stop stopColor="#f4c752" stopOpacity={0.2} />
        <stop offset={0.75} stopColor="#f4c752" />
      </linearGradient>
      {[1, 0.955].map((k) => (
        <path
          key={k}
          pathLength={1}
          stroke={`url(#${id})`}
          d={`M${x - a * k} ${y}A${a * k} ${b * k} 0 0 ${back ? 1 : 0} ${x + a * k} ${y}`}
        />
      ))}
    </svg>
  )
}
