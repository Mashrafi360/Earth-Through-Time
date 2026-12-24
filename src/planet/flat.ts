import { rgb, css } from './color'
import { MODERN } from '../dates'
import { ageOf, type Age } from '../time/ages'
import { roomOf } from '../time/rooms'
import tints from './tints.json'
import { geometry, hit, type Geometry, type Place } from './geometry'
import {
  clamp,
  equal,
  flight,
  HEIGHT,
  mix,
  redirect,
  WIDTH,
  type Stage,
  type Trip,
  type View,
} from './camera'
import type { Frame, Ink, Options, Planet, Slice } from './engine'

// A plain equal-area map for browsers without WebGL 2. Same data, same colours.
export class Sheet {
  view: View = {
    lon: 0,
    lat: 10,
    zoom: 1,
    tilt: 0,
    flat: 1,
    x: 0,
    y: 0,
    fit: 1,
  }
  stage: Stage = { w: 1, h: 1 }
  busy = false
  ready = false
  sides: Frame['sides']
  // The land under the mapped areas, as today's coasts have it.
  private land?: Geometry
  private canvas: HTMLCanvasElement
  private page: HTMLCanvasElement
  private options: Options
  private frame = 0
  private listeners = new Set<(f: Frame) => void>()
  private split = -1
  // How close the last scene wanted to be.
  private near = 1
  private chosen?: number
  private hovered?: number
  private ink?: Ink
  private trip?: Trip
  constructor(
    canvas: HTMLCanvasElement,
    page: HTMLCanvasElement,
    options: Options,
    year: number,
  ) {
    this.canvas = canvas
    this.page = page
    this.options = options
    this.sides = [
      { year, age: roomOf(year) },
      { year, age: roomOf(year) },
    ]
    void geometry(MODERN).then(
      (g) => {
        this.land = g
        this.wake()
      },
      () => {},
    )
  }
  get side() {
    return this.split >= 0 ? this.sides[1] : this.sides[0]
  }
  private scale() {
    return (
      Math.min((this.stage.w * 0.94) / WIDTH, (this.stage.h * 0.8) / HEIGHT) *
      this.view.fit *
      this.view.zoom
    )
  }
  private project = (lon: number, lat: number) => {
    const s = this.scale(),
      [x, y] = equal(lon, lat),
      [cx, cy] = equal(this.view.lon, this.view.lat)
    return {
      x: this.stage.w * (0.5 + this.view.x) + (x - cx) * s,
      y: this.stage.h * (0.5 + this.view.y) - (y - cy) * s,
      z: 1,
      front: true,
      face: 1,
    }
  }
  locate(px: number, py: number): [number, number] | undefined {
    // Invert numerically. The projection is monotonic along both axes.
    let lat = 0
    for (let step = 45; step > 0.01; step /= 2)
      lat += this.project(0, lat).y > py ? step : -step
    const a = this.project(0, lat).x,
      b = this.project(1, lat).x,
      lon = (px - a) / (b - a)
    return Math.abs(lon) <= 180 && Math.abs(lat) < 89.9 ? [lon, lat] : undefined
  }
  pick(x: number, y: number): Place | undefined {
    const at = this.locate(x, y),
      s = this.under(x)
    return at && s.geometry && hit(s.geometry, ...at)
  }
  resize(w: number, h: number) {
    this.stage = { w, h }
    cancelAnimationFrame(this.frame)
    this.tick(performance.now())
  }
  on(f: (f: Frame) => void) {
    this.listeners.add(f)
    this.wake()
    return () => void this.listeners.delete(f)
  }
  show(g: Geometry, _?: { x: number; y: number }, paint = g.year) {
    this.sides[0] = { year: g.year, age: roomOf(paint), geometry: g }
    this.ready = true
    this.wake()
  }
  under(x: number) {
    return this.split >= 0 && x < this.split ? this.sides[0] : this.side
  }
  fan(g: Geometry, age: Age, slices: Slice[]) {
    this.sides[0] = {
      year: g.year,
      age,
      geometry: g,
      fan: slices.map((s) => ({ ...s, grown: 1 })),
    }
    this.ready = true
    this.wake()
  }
  unfold(g: Geometry) {
    for (const c of this.sides[0].fan ?? [])
      if (c.year === g.year)
        c.side = { year: g.year, age: ageOf(g.year), geometry: g }
    this.wake()
  }
  compare(a: Geometry, b: Geometry) {
    this.sides = [a, b].map((g) => ({
      year: g.year,
      age: roomOf(g.year),
      geometry: g,
    }))
    if (this.split < 0) this.split = this.stage.w / 2
    this.ready = true
    this.wake()
  }
  divide(x: number) {
    if (x < 0 && this.split >= 0) this.sides[0] = this.sides[1]
    this.split = x
    this.wake()
  }
  select(code?: number) {
    this.chosen = code
    this.wake()
  }
  hover(code?: number) {
    if (this.hovered === code) return
    this.hovered = code
    this.wake()
  }
  paint(ink?: Ink) {
    this.ink = ink
    this.wake()
  }
  swift = false
  rotate() {}
  fade() {}
  // Most scenes ask for a globe of some size. This map gets as wide as that, so
  // it keeps clear of the words beside it. Closer views may fill the page.
  private fitted(to: Partial<View>): Partial<View> {
    if (to.fit === undefined || to.flat) return to
    this.near = to.zoom ?? this.near
    const { w, h } = this.stage,
      wide =
        (0.82 * Math.min(w, h)) / Math.min(w * 0.94, (h * 0.8 * WIDTH) / HEIGHT)
    return { ...to, fit: to.fit * mix(wide, 1, clamp(this.near - 1, 0, 1)) }
  }
  fly(view: Partial<View>, time?: number) {
    const to = this.fitted(view),
      under = !!this.trip,
      goal = { ...this.trip?.goal, ...to, flat: 1, tilt: 0 },
      f = flight(this.view, goal)
    this.trip?.done(false)
    return new Promise<boolean>((done) => {
      if (this.options.reduced || time === 0) {
        this.trip = undefined
        this.view = f.at(1)
        done(true)
      } else
        this.trip = {
          from: 0,
          time: Math.max(time ?? 0, under || time === undefined ? f.time : 0),
          t: 0,
          at: f.at,
          goal,
          done,
        }
      this.wake()
    })
  }
  move(change: Partial<View>) {
    if (this.trip) {
      // The map still goes to its place on the page.
      const { x, y, fit } = { ...this.view, ...this.trip.goal }
      this.view = { ...this.view, x, y, fit }
      this.trip.done(false)
      this.trip = undefined
    }
    const v = { ...this.view, ...change, flat: 1, tilt: 0 }
    this.view = {
      ...v,
      lon: clamp(v.lon, -180, 180),
      lat: clamp(v.lat, -80, 85),
    }
    this.wake()
  }
  seat(view: Partial<View>) {
    const to = this.fitted(view)
    if (this.trip) redirect(this.trip, this.view, to)
    else this.move(to)
  }
  wake() {
    this.frame ||= requestAnimationFrame(this.tick)
  }
  destroy() {
    cancelAnimationFrame(this.frame)
    this.listeners.clear()
  }
  private tick = (now: number) => {
    this.frame = 0
    if (this.trip) {
      this.trip.from ||= now
      const t = clamp((now - this.trip.from) / this.trip.time, 0, 1)
      this.trip.t = t
      this.view = { ...this.trip.at(t), ...this.trip.seat?.(t) }
      if (t === 1) {
        const { done } = this.trip
        this.trip = undefined
        done(true)
      } else this.wake()
    }
    this.busy = !!this.trip
    this.draw()
    const frame: Frame = {
      view: this.view,
      stage: this.stage,
      side: this.side,
      split: this.split,
      sides: this.sides,
      project: this.project,
      moving: this.busy,
    }
    this.listeners.forEach((f) => f(frame))
  }
  private trace(ctx: CanvasRenderingContext2D, p: Place, g: Geometry) {
    for (const rings of p.rings)
      for (let k = 0; k + 1 < rings.length; k++) {
        for (let n = rings[k]; n < rings[k + 1]; n++) {
          const q = this.project(g.points[n * 2], g.points[n * 2 + 1])
          if (n === rings[k]) ctx.moveTo(q.x, q.y)
          else ctx.lineTo(q.x, q.y)
        }
        ctx.closePath()
      }
  }
  private draw() {
    const { w, h } = this.stage,
      r = Math.min(devicePixelRatio || 1, 2)
    for (const c of [this.canvas, this.page])
      if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) {
        c.width = Math.round(w * r)
        c.height = Math.round(h * r)
      }
    const back = this.page.getContext('2d')!,
      ctx = this.canvas.getContext('2d')!
    back.setTransform(r, 0, 0, r, 0, 0)
    ctx.setTransform(r, 0, 0, r, 0, 0)
    ctx.clearRect(0, 0, w, h)
    const parts =
      this.split >= 0
        ? [
            { s: this.sides[0], x: 0, w: this.split },
            { s: this.sides[1], x: this.split, w: w - this.split },
          ]
        : [{ s: this.sides[0], x: 0, w }]
    // From pole to pole between two meridians.
    const gore = (west: number, east: number) => {
      ctx.beginPath()
      for (let i = -90; i <= 90; i += 3) {
        const p = this.project(west, i)
        ctx.lineTo(p.x, p.y)
      }
      for (let i = 90; i >= -90; i -= 3) {
        const p = this.project(east, i)
        ctx.lineTo(p.x, p.y)
      }
    }
    for (const part of parts) {
      back.fillStyle = part.s.age.ground
      back.fillRect(part.x, 0, part.w, h)
    }
    const { fan } = this.sides[0]
    for (const part of fan
      ? fan.flatMap((c) =>
          // One that crosses the edge of the map has a piece at each end.
          [0, 360].map((d) => ({
            s: c.side ?? this.sides[0],
            x: 0,
            w,
            cut: [Math.max(-180, c.west + d), Math.min(180, c.east + d)],
          })),
        )
      : parts.map((p) => ({ ...p, cut: undefined }))) {
      const { age, geometry: g, year } = part.s,
        { cut } = part
      if (cut && cut[1] <= cut[0]) continue
      ctx.save()
      if (cut) gore(cut[0], cut[1])
      else {
        ctx.beginPath()
        ctx.rect(part.x, 0, part.w, h)
      }
      ctx.clip()
      gore(-180, 180)
      ctx.fillStyle = age.sea
      ctx.fill()
      const slots = (tints as Record<string, string>)[year] ?? ''
      if (this.land) {
        ctx.beginPath()
        for (const p of this.land.places) this.trace(ctx, p, this.land)
        ctx.fillStyle = ctx.strokeStyle = age.land
        ctx.lineWidth = 0.6
        ctx.fill()
        ctx.stroke()
      }
      g?.places
        .map((p, i) => ({ p, i }))
        .sort((a, b) => b.p.area - a.p.area)
        .forEach(({ p, i }) => {
          ctx.beginPath()
          this.trace(ctx, p, g)
          const c = this.ink
            ? this.ink.get(p.gwcode)
            : rgb(age.washes[Number(slots[i] ?? 0)])
          ctx.globalAlpha =
            this.chosen !== undefined && this.chosen !== p.gwcode ? 0.45 : 1
          ctx.fillStyle = c ? css(c) : age.land
          ctx.fill('evenodd')
          ctx.strokeStyle =
            p.gwcode === this.chosen || p.gwcode === this.hovered
              ? age.mark
              : age.line
          ctx.lineWidth = p.gwcode === this.chosen ? 2.5 : 0.8
          ctx.stroke()
          ctx.globalAlpha = 1
        })
      ctx.restore()
    }
  }
}
export type Globe = Omit<Pick<Planet, keyof Sheet & keyof Planet>, 'sides'>
