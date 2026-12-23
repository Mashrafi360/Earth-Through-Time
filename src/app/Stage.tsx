import { useEffect, useRef, useState, type ReactNode } from 'react'
import { clamp } from '../planet/camera'
import type { Place } from '../planet/geometry'
import {
  current,
  label,
  lean,
  mount,
  overlay,
  planet,
  rest,
  still,
  useDirector,
} from './director'

type Props = {
  // Whether the planet answers to the hand on this page.
  live: boolean
  behind?: ReactNode
  description: string
  onPick?: (place?: Place, pin?: string, at?: [number, number]) => void
  onTouch?: () => void
  onHover?: (place?: Place) => void
  // Words for the tooltip, where a scene has more to say than the name.
  tell?: (place: Place) => string | undefined
}
const MAX = 14
// Whoever uses a wheel or a tap for something else keeps the rest of it from
// the planet: a wheel goes on turning for a while, and a click may be double.
// All of this goes by the time an event was made. A busy page may read it later.
let quiet = 0
export const hush = () => (quiet = performance.now() + 400)
export function zoomAt(factor: number, x?: number, y?: number) {
  const p = planet
  if (!p) return
  const from = x === undefined || y === undefined ? undefined : p.locate(x, y),
    zoom = clamp(p.view.zoom * factor, 0.7, MAX)
  p.move({ zoom, tilt: p.view.flat > 0.5 ? 0 : lean(zoom) })
  if (!from) return
  // Keep the ground under the pointer in place.
  for (let i = 0; i < 3; i++) {
    const to = p.locate(x!, y!)
    if (!to) return
    p.move({
      lon: p.view.lon + (((from[0] - to[0] + 540) % 360) - 180),
      lat: p.view.lat + from[1] - to[1],
    })
  }
}
export function Stage({
  live,
  behind,
  description,
  onPick,
  onTouch,
  onHover,
  tell,
}: Props) {
  const box = useRef<HTMLDivElement>(null),
    sphere = useRef<HTMLCanvasElement>(null),
    page = useRef<HTMLCanvasElement>(null),
    letters = useRef<HTMLCanvasElement>(null),
    tip = useRef<HTMLDivElement>(null)
  const { placed, seen, sheet, year } = useDirector()
  const [name, setName] = useState('')
  useEffect(() => () => setName(''), [year])
  useEffect(() => {
    const stop = mount(sphere.current!, page.current!, letters.current!)
    const size = new ResizeObserver(([e]) =>
      planet?.resize(e.contentRect.width, e.contentRect.height),
    )
    size.observe(box.current!)
    return () => {
      size.disconnect()
      stop()
    }
  }, [])
  const handlers = useRef({ onPick, onTouch, onHover, tell })
  useEffect(() => {
    handlers.current = { onPick, onTouch, onHover, tell }
  })
  useEffect(() => {
    const el = sphere.current!,
      frame = box.current!
    if (!live) return
    const points = new Map<number, { x: number; y: number }>()
    let moved = 0,
      gap = 0,
      speed = { x: 0, y: 0 },
      glide = 0,
      last = 0,
      tap = { x: 0, y: 0, t: -1e3 }
    const local = (e: PointerEvent | WheelEvent | MouseEvent) => {
      const r = el.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const drag = (dx: number, dy: number) => {
      const p = planet
      if (!p) return
      const s = p.stage,
        // Degrees under one pixel near the centre of the view.
        a = p.locate(s.w * (0.5 + p.view.x), s.h * (0.5 + p.view.y)),
        b = p.locate(s.w * (0.5 + p.view.x), s.h * (0.5 + p.view.y) + 8),
        per = a && b ? Math.min(0.6, Math.abs(a[1] - b[1]) / 8) : 0.25
      p.move({
        lon:
          p.view.lon -
          (dx * per) / Math.max(0.35, Math.cos((p.view.lat * Math.PI) / 180)),
        lat: clamp(p.view.lat + dy * per, -84, 84),
      })
    }
    const say = (text: string, at: { x: number; y: number }) => {
      setName(text)
      if (!tip.current) return
      // It stays inside the window.
      const flip = at.x > el.clientWidth - 220,
        rise = at.y > el.clientHeight - 64
      tip.current.style.transform = `translate(${at.x + (flip ? -14 : 16)}px, ${at.y + (rise ? -14 : 18)}px) translate(${flip ? '-100%' : '0'}, ${rise ? '-100%' : '0'})`
    }
    const down = (e: PointerEvent) => {
      if (e.button) return
      cancelAnimationFrame(glide)
      el.setPointerCapture(e.pointerId)
      points.set(e.pointerId, local(e))
      moved = points.size > 1 ? 99 : 0
      gap = 0
      speed = { x: 0, y: 0 }
      frame.classList.add('held')
      planet?.rotate(0)
      setName('')
    }
    const move = (e: PointerEvent) => {
      const at = local(e),
        old = points.get(e.pointerId)
      if (!old) {
        if (e.pointerType === 'touch') return
        const pin = overlay?.pin(at.x, at.y),
          place = pin ? undefined : planet?.pick(at.x, at.y)
        planet?.hover(place?.gwcode)
        handlers.current.onHover?.(place)
        frame.classList.toggle('over', !!(pin || place))
        say(
          pin?.label ??
            (place
              ? (handlers.current.tell?.(place) ??
                label(place, planet?.under(at.x).year ?? current().year))
              : ''),
          at,
        )
        return
      }
      points.set(e.pointerId, at)
      if (points.size === 2) {
        handlers.current.onTouch?.()
        const [a, b] = [...points.values()],
          d = Math.hypot(a.x - b.x, a.y - b.y)
        if (gap) zoomAt(d / gap, (a.x + b.x) / 2, (a.y + b.y) / 2)
        gap = d
        return
      }
      const dx = at.x - old.x,
        dy = at.y - old.y
      moved += Math.abs(dx) + Math.abs(dy)
      if (moved < 5) return
      handlers.current.onTouch?.()
      drag(dx, dy)
      const t = e.timeStamp,
        k = Math.max(8, t - last)
      speed = {
        x: speed.x * 0.6 + (dx / k) * 0.4,
        y: speed.y * 0.6 + (dy / k) * 0.4,
      }
      last = t
    }
    const up = (e: PointerEvent) => {
      if (!points.delete(e.pointerId)) return
      if (!points.size) frame.classList.remove('held')
      gap = 0
      // The browser took the finger away, so nothing was meant by it.
      if (e.type === 'pointercancel' || e.timeStamp < quiet) return
      if (moved < 6) {
        const at = local(e),
          t = e.timeStamp,
          again = t - tap.t < 350 && Math.hypot(at.x - tap.x, at.y - tap.y) < 12
        tap = { ...at, t }
        // The planet is already on its way, so a second click would miss.
        if (again) return
        const touch = e.pointerType === 'touch',
          pin = overlay?.pin(at.x, at.y, touch ? 26 : 16)
        handlers.current.onPick?.(
          pin ? undefined : planet?.pick(at.x, at.y),
          pin?.id,
          planet?.locate(at.x, at.y),
        )
        // Fingers cannot hover, so a tap reads out the pin.
        if (touch && pin?.label) say(pin.label, at)
        return
      }
      if (still.matches || e.timeStamp - last > 60 || points.size) return
      // Let a flick carry on and settle.
      let then = performance.now()
      const roll = (now: number) => {
        const dt = Math.min(40, now - then)
        then = now
        const f = Math.exp(-dt / 260)
        speed = { x: speed.x * f, y: speed.y * f }
        if (Math.hypot(speed.x, speed.y) < 0.015) return
        drag(speed.x * dt, speed.y * dt)
        glide = requestAnimationFrame(roll)
      }
      glide = requestAnimationFrame(roll)
    }
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const now = e.timeStamp
      if (now < quiet) {
        quiet = Math.max(quiet, now + 240)
        return
      }
      cancelAnimationFrame(glide)
      handlers.current.onTouch?.()
      planet?.rotate(0)
      const { x, y } = local(e)
      zoomAt(
        Math.exp(
          -clamp(e.deltaY * (e.deltaMode ? 16 : 1), -120, 120) *
            (e.ctrlKey ? 0.012 : 0.0022),
        ),
        x,
        y,
      )
    }
    const leave = (e?: PointerEvent) => {
      planet?.hover()
      handlers.current.onHover?.()
      // A lifted finger leaves too, but its label should stay readable.
      if (e?.pointerType !== 'touch') setName('')
      frame.classList.remove('over')
    }
    const twice = (e: MouseEvent) => {
      const { x, y } = local(e),
        // A territory opens on the first click, which already moves closer.
        at = planet?.pick(tap.x, tap.y) ? undefined : planet?.locate(x, y)
      if (at && e.timeStamp > quiet)
        void planet?.fly(
          {
            lon: at[0],
            lat: at[1],
            zoom: Math.min(MAX, planet.view.zoom * 2),
            tilt: planet.view.flat > 0.5 ? 0 : lean(planet.view.zoom * 2),
          },
          700,
        )
    }
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const step = 60,
        run: Record<string, () => void> = {
          ArrowLeft: () => drag(step, 0),
          ArrowRight: () => drag(-step, 0),
          ArrowUp: () => drag(0, step),
          ArrowDown: () => drag(0, -step),
          '+': () => zoomAt(1.35),
          '=': () => zoomAt(1.35),
          '-': () => zoomAt(1 / 1.35),
          '0': () => void planet?.fly({ ...rest() }),
        }
      if (!run[e.key]) return
      e.preventDefault()
      handlers.current.onTouch?.()
      planet?.rotate(0)
      run[e.key]()
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('dblclick', twice)
    el.addEventListener('keydown', key)
    return () => {
      cancelAnimationFrame(glide)
      leave()
      frame.classList.remove('held')
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('dblclick', twice)
      el.removeEventListener('keydown', key)
    }
  }, [live])
  return (
    <div
      ref={box}
      className={
        'stage' +
        (live ? ' live' : '') +
        (placed ? '' : ' waiting') +
        (seen ? '' : ' unseen')
      }
    >
      <canvas ref={page} aria-hidden="true" />
      <div id="behind">{behind}</div>
      <canvas
        ref={sphere}
        className="sphere"
        data-testid="planet"
        data-sheet={sheet || undefined}
        {...(live
          ? {
              tabIndex: 0,
              role: 'application',
              'aria-label': description,
              'aria-roledescription': sheet ? 'map' : 'globe',
            }
          : { 'aria-hidden': true })}
      />
      <canvas ref={letters} className="letters" aria-hidden="true" />
      {name && live ? (
        <div ref={tip} className="tip" aria-hidden="true">
          {name}
        </div>
      ) : (
        <div ref={tip} hidden />
      )}
    </div>
  )
}
