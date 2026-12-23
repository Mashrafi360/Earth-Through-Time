import { useEffect, useRef, useState } from 'react'
import {
  bare,
  current,
  gather,
  gathered,
  planet,
  pose,
  seat,
  still,
  useDirector,
  wear,
} from '../app/director'
import { at } from '../app/route'
import { useResize, useSize } from '../app/size'
import { drag } from '../app/Stage'
import { say } from '../time/words'
import { clamp } from '../planet/camera'
import { earth, front, orbit, poster } from './seat'
import { Ring, Sky } from './Sky'
import { sliceAt, slices } from './slices'

// Degrees a second. The Earth turns east, so the next age comes round from the
// west and time goes forward.
const TURN = -2.4

// The name of the atlas in letters as large as the page allows, under real stars,
// and what stands behind the Earth.
export function Name() {
  const { opening, placed, sheet } = useDirector(),
    [here, stay] = useState(opening)
  useSize()
  // It fades when the map comes.
  if (opening && !here) stay(true)
  useEffect(() => {
    if (opening) return
    const t = setTimeout(() => stay(false), 400)
    return () => clearTimeout(t)
  }, [opening])
  if (!here) return null
  const { size, top } = poster(),
    { x, y, r } = earth()
  let n = 0
  return (
    <>
      {!sheet && (
        <div className={'night' + (opening ? '' : ' gone')} aria-hidden="true">
          <Sky />
          <Ring of={orbit()} back />
        </div>
      )}
      {/* Light behind the Earth, or its darker seas would be lost in the night. */}
      {placed && !sheet && (
        <div
          className={'halo' + (opening ? '' : ' gone')}
          style={{ left: x, top: y, width: r * 3.2 }}
        />
      )}
      <p
        className={'banner display' + (opening ? '' : ' gone')}
        style={{ fontSize: size, top }}
        aria-hidden="true"
      >
        {['Earth', 'Through', 'Time'].map((word) => (
          <span key={word}>
            {[...word].map((c, i) => (
              <i key={i} style={{ '--i': n++ } as React.CSSProperties}>
                {c}
              </i>
            ))}
          </span>
        ))}
      </p>
    </>
  )
}

// Every age of the atlas on one Earth, in slices from pole to pole. It turns
// slowly, a hand can spin it, and a slice opens the map of its time.
export function Opening({
  start,
}: {
  // Goes on to the map of a year, from the spot that was touched.
  start: (year: number, from?: { x: number; y: number }) => void
}) {
  useSize()
  const { ready, placed, sheet, loading } = useDirector(),
    // The globe has come to its place.
    [here, arrive] = useState(false),
    years = useRef<HTMLUListElement>(null),
    hand = useRef<{
      id: number
      // Where it came down, and on which year.
      from: { x: number; y: number }
      link?: Element | null
      x: number
      y: number
      far: number
      speed: number
      last: number
    }>(undefined),
    // The last touch turned the globe, so it is no click on what lies below.
    spun = useRef(false),
    // The slow turn is on.
    going = useRef(false),
    // Turns the globe on after a hand has let go of it.
    roll = useRef(0),
    // Opens the slice below a spot. A year may reach over the edge of its slice.
    open = (from: { x: number; y: number }, link?: Element | null) => {
      const i = link
          ? [...years.current!.children].findIndex((li) => li.contains(link))
          : -1,
        on = planet?.locate(from.x, from.y),
        slice = slices[i] ?? (on && sliceAt(on[0]))
      if (slice) start(slice.year, from)
      return !!slice
    },
    turn = () => {
      going.current = !still.matches
      planet?.rotate(going.current ? TURN : 0, true)
    }
  useEffect(() => () => cancelAnimationFrame(roll.current), [])
  useEffect(() => {
    if (!ready) return
    if (gathered()) bare()
    else void gather({ x: innerWidth / 2, y: innerHeight * 0.7 })
    // Nobody has seen it yet, so it can come in with a turn.
    if (!current().placed && !still.matches && !sheet)
      void pose({ ...front(), lon: front().lon + 120 })
    else if (!current().placed) void pose(front(sheet))
  }, [ready, sheet])
  useEffect(() => {
    if (!ready || !placed) return
    let live = true
    const land = () => pose(front(sheet), 2600)
    planet?.rotate(0)
    // If something else moves the globe on its way, it sets out once more.
    void land()
      .then((there) => there || (live && land()))
      .then((there) => {
        if (!live || !there) return
        arrive(true)
        if (!hand.current) turn()
      })
    return () => {
      live = false
      planet?.rotate(0)
    }
  }, [ready, placed, sheet])
  useResize(() => {
    const { x, y, fit, flat } = front(sheet)
    if (ready) seat({ x, y, fit, flat })
  })
  // While the surveys come in, every device is slow. So it gets another chance
  // when the last one has been painted.
  useEffect(() => {
    if (!here || loading) return
    const t = setTimeout(() => {
      if (!going.current && !hand.current) turn()
    }, 1500)
    return () => clearTimeout(t)
  }, [here, loading])
  useEffect(() => {
    // Whoever asks for less movement while it turns gets it at once.
    const calm = () => here && turn()
    still.addEventListener('change', calm)
    return () => still.removeEventListener('change', calm)
  }, [here])
  // Each year goes round with its slice.
  useEffect(() => {
    if (!ready) return
    return planet?.on((f) => {
      // A slow device shows a still globe, which is sharper than a moving one.
      if (going.current && !planet!.swift) {
        going.current = false
        planet!.rotate(0)
      }
      const fan = f.sides.find((s) => s.fan)?.fan,
        flat = f.view.flat > 0,
        ring = orbit(),
        // The years are smaller on a small ring.
        room = clamp(ring.a / 185, 0.78, 1),
        taken: [number, number, number][] = []
      slices
        .map((s, i) => {
          const lon = (s.west + s.east) / 2,
            t = ((lon - f.view.lon) * Math.PI) / 180
          return { i, lon, t, near: flat ? 1 : Math.cos(t) }
        })
        // The nearest first. Another one that would touch it has to wait.
        .sort((a, b) => b.near - a.near)
        .forEach(({ i, lon, t, near }) => {
          const el = years.current?.children[i] as HTMLElement | undefined
          if (!el) return
          const size = flat ? 1 : (0.7 + 0.3 * near) * room,
            half =
              ((el.firstElementChild as HTMLElement).offsetWidth / 2) * size,
            // The flat map shows every slice at once, so the years take three rows.
            p = flat
              ? f.project(lon, 20)
              : {
                  x: ring.x + ring.a * 0.98 * Math.sin(t),
                  y: ring.y + ring.b * 0.98 * near,
                },
            y = p.y + (flat ? (i % 3) * 36 - 36 : 0),
            // It comes with the survey, and goes on the way behind the Earth or
            // where the page would cut it.
            there =
              fan?.[i].grown === 1 &&
              !!fan[i].side &&
              (flat ||
                (near > 0.1 &&
                  Math.abs(p.x - f.stage.w / 2) + half < f.stage.w / 2 - 2 &&
                  taken.every(
                    ([x, up, wide]) =>
                      Math.abs(p.x - x) > half + wide ||
                      Math.abs(y - up) > 28 * room,
                  )))
          if (there) taken.push([p.x, y, half])
          el.style.transform = `translate(${p.x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${size.toFixed(3)})`
          el.classList.toggle('there', there)
        })
    })
  }, [ready])
  return (
    <div className={'horizon' + (here ? ' here' : '')}>
      {/* A hand turns the Earth. A tap opens the slice below it. */}
      <div
        className="sky"
        onPointerDown={(e) => {
          if (e.button || e.ctrlKey || e.metaKey) return
          const from = { x: e.clientX, y: e.clientY }
          // Two fingers want to come closer, and that is what the map is for.
          if (hand.current) return void open(from)
          cancelAnimationFrame(roll.current)
          planet?.rotate(0)
          spun.current = false
          hand.current = {
            id: e.pointerId,
            from,
            link: (e.target as Element).closest('a'),
            ...from,
            far: 0,
            speed: 0,
            last: e.timeStamp,
          }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          const h = hand.current
          if (h?.id !== e.pointerId) return
          const dx = e.clientX - h.x,
            was = planet?.view.lon ?? 0
          h.far += Math.abs(dx) + Math.abs(e.clientY - h.y)
          h.x = e.clientX
          h.y = e.clientY
          // On its way to its place the Earth follows nobody.
          if (h.far < 6 || !here) return
          spun.current = true
          // The pole stays where it is, or the slices would lose their shape.
          drag(dx, 0)
          const by = (((planet?.view.lon ?? 0) - was + 540) % 360) - 180,
            t = Math.max(8, e.timeStamp - h.last)
          h.speed = h.speed * 0.6 + ((by * 1000) / t) * 0.4
          h.last = e.timeStamp
        }}
        onPointerUp={(e) => {
          const h = hand.current
          if (h?.id !== e.pointerId) return
          hand.current = undefined
          const up = h.from.y - h.y
          // A tap, or a swipe upwards as if to scroll on.
          if (h.far < 6 || (up > 60 && up > 2 * Math.abs(h.x - h.from.x))) {
            if (!open(h.from, h.link)) turn()
            return
          }
          if (still.matches) return
          // A flick carries on and settles into the slow turn.
          let v = e.timeStamp - h.last > 80 ? 0 : clamp(h.speed, -220, 220),
            then = performance.now()
          const go = (now: number) => {
            v *= Math.exp((then - now) / 700)
            then = now
            if (Math.abs(v) < 3) return turn()
            planet?.rotate(v)
            roll.current = requestAnimationFrame(go)
          }
          roll.current = requestAnimationFrame(go)
        }}
        onPointerCancel={() => {
          hand.current = undefined
          turn()
        }}
        onWheel={(e) => {
          if (e.deltaY) open({ x: e.clientX, y: e.clientY })
        }}
        onClickCapture={(e) => {
          if (spun.current) {
            e.preventDefault()
            e.stopPropagation()
          }
          spun.current = false
        }}
      >
        {!sheet && <Ring of={orbit()} />}
        <ul className="years" ref={years} aria-label="Maps to begin with">
          {slices.map((s) => (
            <li key={s.year} style={wear(s.year)}>
              <a
                href={at(s.year)}
                aria-label={say(s.year)}
                draggable={false}
                onClick={(e) => {
                  // A new tab is the browser's business.
                  if (e.ctrlKey || e.metaKey || e.shiftKey) return
                  e.preventDefault()
                  const r = e.currentTarget.getBoundingClientRect()
                  start(s.year, {
                    x: r.x + r.width / 2,
                    y: r.y + r.height / 2,
                  })
                }}
                onFocus={(e) => {
                  // The globe turns to the year that the keyboard has reached.
                  if (sheet || !e.target.matches(':focus-visible')) return
                  cancelAnimationFrame(roll.current)
                  planet?.rotate(0)
                  void pose({ ...front(), lon: (s.west + s.east) / 2 }, 700)
                }}
              >
                {/* Without the era where nobody would miss it. */}
                {s.year < 1000 ? say(s.year) : s.year}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="lead">
        <h1 className="hidden">Earth Through Time</h1>
        <p>Five thousand years of history on one globe</p>
        <button
          className="solid"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            // It begins at the beginning.
            start(slices[0].year, {
              x: r.x + r.width / 2,
              y: r.y + r.height / 2,
            })
          }}
        >
          Start exploring
        </button>
      </div>
    </div>
  )
}
