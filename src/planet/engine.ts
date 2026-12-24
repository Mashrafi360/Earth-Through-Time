import { ageOf, type Age, type Material } from '../time/ages'
import { roomOf } from '../time/rooms'
import tints from './tints.json'
import { hit, type Geometry, type Place } from './geometry'
import {
  clamp,
  equal,
  flight,
  lens,
  locate,
  projector,
  redirect,
  wrap,
  type Stage,
  type Trip,
  type View,
} from './camera'
import { program, texture, type Program } from './gl'
import { rgb, type RGB } from './color'
import * as shader from './shaders'
import { Backdrop } from './backdrop'

const RAD = Math.PI / 180
const order: Material[] = [
  'plaster',
  'gloss',
  'fresco',
  'mural',
  'celadon',
  'porcelain',
  'engraving',
  'aquatint',
  'lithograph',
  'offset',
]
type Window = {
  west: number
  south: number
  w: number
  h: number
  world: boolean
}
// A piece of the globe from pole to pole, in degrees, and the survey on it.
export type Slice = { year: number; west: number; east: number }
type Side = {
  year: number
  age: Age
  geometry?: Geometry
  mesh?: {
    area: WebGLVertexArrayObject
    edge: WebGLVertexArrayObject
    count: number
    edges: number
    buffers: WebGLBuffer[]
  }
  owner?: WebGLTexture
  edge?: WebGLTexture
  tint?: WebGLTexture
  drawn?: Window
  // Many surveys on one globe. They share the images of this side, because each
  // needs only its own part of them.
  fan?: (Slice & { side?: Side; grown: number })[]
}
export type Ink = Map<number, RGB | null>
export type Frame = {
  view: View
  stage: Stage
  side: { year: number; age: Age; geometry?: Geometry }
  // Two surveys share the stage when the split is zero or more.
  split: number
  sides: Pick<Side, 'year' | 'age' | 'geometry' | 'fan'>[]
  // Set when a measure, not a pigment, colours the land.
  ink?: Ink
  project: ReturnType<typeof projector>
  moving: boolean
}
export type Options = {
  reduced: boolean
  onError: (e: unknown) => void
  // The graphics card can drop its contents at any time.
  onLost?: () => void
}
// Sharpness of the moving globe on fast, slower and slow devices. On a sharp screen never
// less than one point of the picture for one of the page.
const STEPS = [1, 0.75, 0.5]
const start: View = {
  lon: 38,
  lat: 26,
  zoom: 1,
  tilt: 0,
  flat: 0,
  x: 0,
  y: 0,
  fit: 1,
}

export function looks(
  gl: WebGL2RenderingContext,
  p: Program,
  first: Age,
  second: Age,
) {
  const pair = [first, second],
    set = (name: string, pick: (a: Age) => string) => {
      if (p.at[name])
        gl.uniform3fv(
          p.at[name],
          pair.flatMap((a) => rgb(pick(a))),
        )
    }
  set('uGround', (a) => a.ground)
  set('uDeep', (a) => a.deep)
  set('uGlow', (a) => a.glow)
  set('uLand', (a) => a.land)
  set('uGrass', (a) => a.grass)
  set('uShade', (a) => a.shade)
  set('uSea', (a) => a.sea)
  set('uAbyss', (a) => a.abyss)
  set('uLine', (a) => a.line)
  set('uAccent', (a) => a.mark)
  if (p.at.uGloss)
    gl.uniform1fv(
      p.at.uGloss,
      pair.map((a) => a.gloss),
    )
  if (p.at.uMaterial)
    gl.uniform1iv(
      p.at.uMaterial,
      pair.map((a) => order.indexOf(a.material)),
    )
}
export class Planet {
  view: View = { ...start }
  stage: Stage = { w: 1, h: 1 }
  sides: [Side, Side]
  busy = false
  private gl: WebGL2RenderingContext
  private canvas: HTMLCanvasElement
  private page: Backdrop
  private options: Options
  private programs!: Record<
    'air' | 'planet' | 'tile' | 'area' | 'shore' | 'edge',
    Program
  >
  private grid!: { vao: WebGLVertexArrayObject; count: number }
  // The same with fewer steps from west to east, for a slice.
  private strip!: { vao: WebGLVertexArrayObject; count: number }
  private images = new Map<string, WebGLTexture>()
  private wanted = new Set<string>()
  private relief?: WebGLTexture
  private water?: WebGLTexture
  private target!: WebGLFramebuffer
  private window: Window = {
    west: -180,
    south: -90,
    w: 360,
    h: 180,
    world: true,
  }
  private size = [0, 0]
  private stale = true
  // How sharp the globe is while it moves, as a share of its sharpness at rest.
  private step = 0
  private raised = 0
  // The time each picture took since the last judgement.
  private pace: number[] = []
  // Surveys are being painted onto the front page.
  private growing = false
  // Slow hardware leaves out the finest grain while the globe moves.
  private plain = false
  // Slow even at the last step, as often as this in a row.
  private weary = 0
  private covered = false
  private ratio = 1
  private touched = -1e4
  // The time between the last two pictures.
  private took = 0
  // Where the globe should still come to rest on the page.
  private due?: Pick<View, 'x' | 'y' | 'fit'>
  private frame = 0
  private last = 0
  private trip?: Trip
  private wave?: {
    // Unknown until the new map has been drawn once, which takes a while.
    from: number
    drawn?: boolean
    time: number
    // How much of the new map shows.
    k: number
    // It spreads from a spot, or melts into the next one where it stands.
    mode: 1 | 2
    x: number
    y: number
  }
  private split = -1
  private spin = 0
  private presence = 1
  private listeners = new Set<(f: Frame) => void>()
  private chosen?: number
  private hovered?: number
  private solo = true
  private focus = [0, 0]
  private ink?: Ink
  private glow = new Map<number, [number, number]>()
  private dead = false
  private late?: ReturnType<typeof setTimeout>
  private atlas = 4096

  constructor(
    canvas: HTMLCanvasElement,
    page: HTMLCanvasElement,
    options: Options,
    year: number,
  ) {
    const gl = canvas.getContext('webgl2', {
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    })
    if (!gl) throw Error('WebGL 2 is not available')
    this.gl = gl
    this.canvas = canvas
    this.page = new Backdrop(page)
    this.options = options
    const age = roomOf(year)
    this.sides = [
      { year, age },
      { year, age },
    ]
    this.setup()
    canvas.addEventListener('webglcontextlost', this.lost)
    canvas.addEventListener('webglcontextrestored', this.restored)
  }
  private lost = (e: Event) => {
    e.preventDefault()
    cancelAnimationFrame(this.frame)
    this.frame = 0
    this.dead = true
    this.options.onLost?.()
    // Browsers give it back within moments. If not, say so.
    this.late = setTimeout(
      () => this.options.onError(Error('Graphics lost')),
      9000,
    )
  }
  private restored = () => {
    clearTimeout(this.late)
    this.dead = false
    this.images.clear()
    this.wanted.clear()
    this.relief = this.water = undefined
    this.size = [0, 0]
    for (const s of this.all())
      s.mesh = s.owner = s.edge = s.tint = s.drawn = undefined
    this.stale = true
    this.setup()
    this.wake()
  }
  private setup() {
    const gl = this.gl
    this.programs = {
      air: program(gl, shader.quad, shader.airFragment),
      planet: program(gl, shader.planetVertex, shader.planetFragment),
      tile: program(gl, shader.tileVertex, shader.tileFragment),
      area: program(gl, shader.areaVertex, shader.areaFragment),
      shore: program(gl, shader.quad, shader.shoreFragment),
      edge: program(gl, shader.edgeVertex, shader.edgeFragment),
    }
    this.target = gl.createFramebuffer()
    const small = Math.min(screen.width, screen.height) < 700
    this.atlas = Math.min(
      gl.getParameter(gl.MAX_TEXTURE_SIZE),
      small ? 2048 : 4096,
    )
    this.grid = this.net(small ? 200 : 300, small ? 120 : 180)
    this.strip = this.net(30, small ? 120 : 180)
    for (const name of ['grain', 'ground', 'relief-t', 'water-t'])
      void this.image(name)
  }
  // Grid of the visible patch. Relief is displaced in the vertex shader.
  private net(nx: number, ny: number) {
    const gl = this.gl,
      p = new Float32Array((nx + 1) * (ny + 1) * 2),
      idx = new Uint32Array(nx * ny * 6)
    for (let y = 0, i = 0; y <= ny; y++)
      for (let x = 0; x <= nx; x++) {
        p[i++] = x / nx
        p[i++] = y / ny
      }
    for (let y = 0, i = 0; y < ny; y++)
      for (let x = 0; x < nx; x++) {
        const a = y * (nx + 1) + x,
          b = a + nx + 1
        idx.set([a, a + 1, b, b, a + 1, b + 1], i)
        i += 6
      }
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, p, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW)
    gl.bindVertexArray(null)
    return { vao, count: idx.length }
  }
  // Images arrive in tiers. The planet draws with whatever is ready.
  private async image(name: string) {
    if (this.wanted.has(name)) return
    this.wanted.add(name)
    try {
      const res = await fetch('/planet/' + name + '.avif')
      if (!res.ok) throw Error('Missing ' + name)
      const bitmap = await createImageBitmap(await res.blob(), {
        premultiplyAlpha: 'none',
        colorSpaceConversion: 'none',
      })
      if (this.dead) return
      const t = texture(this.gl, {
        source: bitmap,
        mip: true,
        repeat:
          name === 'grain'
            ? 'xy'
            : name.includes('-') && !/-[tsm]$/.test(name)
              ? undefined
              : 'x',
      })
      if (name === 'grain') this.page.grain(bitmap)
      else bitmap.close()
      this.images.set(name, t)
      if (/-s$/.test(name)) this.drop(name.replace('-s', '-t'))
      if (/-m$/.test(name)) this.drop(name.replace('-m', '-s'))
      this.sharpen()
      const tiles = [...this.images.keys()].filter((k) => /-\d-\d$/.test(k))
      if (tiles.length > 18) this.drop(tiles[0], true)
      if (name !== 'grain') this.stale = true
      this.wake()
    } catch (e) {
      this.wanted.delete(name)
      if (this.dead) return
      // Without the small one, the larger one has to come at once.
      if (/-t$/.test(name)) void this.image(name.replace('-t', '-s'))
      // Without the larger one, the small one stays.
      else if (
        /^(relief-s|water-s|ground|grain)$/.test(name) &&
        !this.images.has(name.replace('-s', '-t'))
      )
        this.options.onError(e)
    }
  }
  // The larger textures wait until the planet can be seen, so a slow line shows
  // it early. The largest ones also wait while a page covers it.
  private sharpen() {
    if (
      !this.images.has('grain') ||
      !this.images.has('ground') ||
      !this.best('relief') ||
      !this.best('water')
    )
      return
    for (const n of ['relief', 'water'])
      if (this.images.has(n + '-t')) void this.image(n + '-s')
    if (this.covered || this.atlas <= 2048) return
    for (const n of ['relief', 'water'])
      if (this.images.has(n + '-s')) void this.image(n + '-m')
  }
  private drop(name: string, again = false) {
    const t = this.images.get(name)
    if (t) this.gl.deleteTexture(t)
    this.images.delete(name)
    if (again) this.wanted.delete(name)
  }
  get ready() {
    return !!(
      this.images.get('grain') &&
      this.images.get('ground') &&
      this.relief &&
      this.sides[0].drawn
    )
  }
  resize(w: number, h: number) {
    this.stage = { w, h }
    // A canvas loses its picture with its size. Drawn at once, nothing blinks.
    cancelAnimationFrame(this.frame)
    if (!this.dead) this.tick(performance.now())
  }
  private measure(settled: boolean) {
    const base = Math.min(devicePixelRatio || 1, 2)
    this.ratio = settled
      ? base
      : Math.max(base * STEPS[this.step], Math.min(1, base * 0.75))
    const w = Math.round(this.stage.w * this.ratio),
      h = Math.round(this.stage.h * this.ratio)
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w
      this.canvas.height = h
    }
  }
  on(f: (f: Frame) => void) {
    this.listeners.add(f)
    this.wake()
    return () => void this.listeners.delete(f)
  }
  // The visible survey: the incoming side once a change has begun.
  get side() {
    return this.wave || this.split >= 0 ? this.sides[1] : this.sides[0]
  }
  // The survey under a point of the stage.
  under(x: number) {
    return this.split >= 0 && x < this.split ? this.sides[0] : this.side
  }
  // Only the borders are new. The land and sea below them stay as painted.
  // Another year's paint can be lent to a map whose date is still a question.
  show(g: Geometry, origin?: { x: number; y: number }, paint = g.year) {
    this.put({ year: g.year, age: roomOf(paint), geometry: g }, origin)
  }
  // Every age on one globe. The land is bare until a survey comes for its slice.
  fan(
    g: Geometry,
    age: Age,
    slices: Slice[],
    origin?: { x: number; y: number },
  ) {
    const fan = slices.map((s) => ({ ...s, grown: 0 }))
    this.put({ year: g.year, age, geometry: g, fan }, origin)
  }
  // The survey for a slice has come.
  unfold(g: Geometry) {
    for (const s of this.sides)
      for (const c of s.fan ?? [])
        if (c.year === g.year && !c.side)
          c.side = { year: g.year, age: ageOf(g.year), geometry: g }
    this.wake()
  }
  // Both sides and every survey in their slices.
  private all() {
    return this.sides.flatMap((s) => [
      s,
      ...(s.fan ?? []).flatMap((c) => c.side ?? []),
    ])
  }
  private put(next: Side, origin?: { x: number; y: number }) {
    // Quick steps through time: a map that has hardly come into sight gives its
    // place to the next one. From half way on it is finished first. Both keep
    // the jump small.
    const { wave } = this
    if (wave?.mode === 2 && wave.k < 0.5 && !next.fan) {
      if (this.sides[1].geometry === next.geometry) {
        this.sides[1].age = next.age
        return
      }
      this.release(this.sides[1])
      this.sides[1] = next
      return this.wake()
    }
    this.settle()
    const [current] = this.sides
    if (!current.geometry || this.options.reduced) {
      this.release(current)
      this.sides[0] = next
    } else if (
      current.geometry !== next.geometry ||
      current.age !== next.age ||
      next.fan
    ) {
      this.release(this.sides[1])
      this.sides[1] = next
      // Only the way from and to the front page is an event of its own. One year
      // to the next is a quiet step.
      const spread = !!(current.fan || next.fan)
      this.wave = {
        from: 0,
        k: 0,
        time: spread ? 1500 : 560,
        mode: spread ? 1 : 2,
        x: origin?.x ?? this.stage.w / 2,
        y: origin?.y ?? this.stage.h,
      }
    }
    this.wake()
  }
  private settle() {
    if (!this.wave) return
    this.release(this.sides[0])
    this.sides = [
      this.sides[1],
      { year: this.sides[1].year, age: this.sides[1].age },
    ]
    this.wave = undefined
  }
  compare(a: Geometry, b: Geometry) {
    this.settle()
    for (const [i, g] of [a, b].entries()) {
      const age = roomOf(g.year)
      if (this.sides[i].geometry === g && this.sides[i].age === age) continue
      this.release(this.sides[i])
      this.sides[i] = { year: g.year, age, geometry: g }
    }
    if (this.split < 0) this.split = this.stage.w / 2
    this.wake()
  }
  divide(x: number) {
    if (x < 0 && this.split >= 0) {
      // Keep the later date when a comparison closes.
      this.release(this.sides[0])
      this.sides = [
        this.sides[1],
        { year: this.sides[1].year, age: this.sides[1].age },
      ]
    }
    this.split = x
    this.wake()
  }
  private release(s: Side) {
    const gl = this.gl
    if (s.mesh) {
      s.mesh.buffers.forEach((b) => gl.deleteBuffer(b))
      gl.deleteVertexArray(s.mesh.area)
      gl.deleteVertexArray(s.mesh.edge)
    }
    for (const t of [s.owner, s.edge, s.tint]) if (t) gl.deleteTexture(t)
    s.mesh = s.owner = s.edge = s.tint = s.drawn = undefined
    for (const c of s.fan ?? []) if (c.side) this.release(c.side)
  }
  select(code?: number, solo = true) {
    this.chosen = code
    this.solo = solo
    this.wake()
  }
  hover(code?: number) {
    if (this.hovered === code) return
    this.hovered = code
    this.wake()
  }
  paint(ink?: Ink) {
    this.ink = ink
    for (const s of this.sides) if (s.tint) this.colour(s)
    this.wake()
  }
  // Fast enough to look good while it moves on and on.
  get swift() {
    return this.weary < 2
  }
  rotate(speed: number) {
    this.spin = speed
    this.wake()
  }
  // Trade a little sharpness for smoothness on slow hardware. Few steps, seldom
  // taken: a globe that keeps changing its sharpness looks broken.
  private judge(cost: number) {
    const { pace } = this,
      last = STEPS.length - 1
    pace.push(cost)
    // The quickest pictures tell what the device can do. The others may have
    // waited for something else, such as a map that was being painted.
    const quick = pace.slice(-8).sort((a, b) => a - b)[1]
    // Four are enough where it is plain to see.
    if (quick > (pace.length < 8 ? 55 : 30) && pace.length > 3) {
      if (this.step < last) this.step = quick > 55 ? last : this.step + 1
      else if (!this.growing) this.weary = quick > 36 ? this.weary + 1 : 0
    } else if (pace.length < 90) return
    else {
      this.weary = 0
      // Up again only after a long smooth stretch, and twice at most, so it
      // never goes to and fro.
      const mean = pace.reduce((sum, n) => sum + n, 0) / pace.length
      if (mean < 18.5 && this.step && this.raised < 2) {
        this.raised++
        this.step--
      }
    }
    this.pace = []
  }
  // Opacity of the planet's air and halo on the page.
  fade(n: number) {
    this.covered = n === 0
    this.sharpen()
    this.presence = n
    this.wake()
  }
  fly(to: Partial<View>, time?: number) {
    const under = !!this.trip
    // Anything this move leaves out keeps heading where it was already going.
    const goal = {
        ...this.due,
        ...this.trip?.goal,
        ...to,
        ...(to.lon !== undefined && { lon: wrap(to.lon) }),
      },
      f = flight(this.view, goal)
    this.due = undefined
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
    // A hand takes over where the globe looks, but it still goes to its place.
    if (this.trip) {
      const { x, y, fit } = { ...this.view, ...this.trip.goal }
      this.due = { x, y, fit }
      this.trip.done(false)
      this.trip = undefined
    }
    if (change.x !== undefined || change.fit !== undefined) this.due = undefined
    this.view = { ...this.view, ...change }
    this.view.lon = wrap(this.view.lon)
    this.view.lat = clamp(this.view.lat, -88, 88)
    this.touched = performance.now()
    this.wake()
  }
  // Take a new place on a resized stage. A flight goes on and ends there.
  seat(to: Partial<View>) {
    if (this.trip) redirect(this.trip, this.view, to)
    else this.move(to)
  }
  locate(x: number, y: number) {
    return locate(this.view, this.stage, x, y)
  }
  pick(x: number, y: number): Place | undefined {
    const at = this.locate(x, y),
      s = this.under(x)
    return at && s.geometry && hit(s.geometry, at[0], at[1])
  }
  wake() {
    if (!this.frame && !this.dead) this.frame = requestAnimationFrame(this.tick)
  }
  destroy() {
    cancelAnimationFrame(this.frame)
    clearTimeout(this.late)
    this.dead = true
    this.canvas.removeEventListener('webglcontextlost', this.lost)
    this.canvas.removeEventListener('webglcontextrestored', this.restored)
    this.page.destroy()
  }
  private tick = (now: number) => {
    this.frame = 0
    const dt = Math.min(64, now - this.last || 16)
    let active = false
    if (this.trip) {
      this.trip.from ||= now
      const t = clamp((now - this.trip.from) / this.trip.time, 0, 1)
      this.trip.t = t
      this.view = { ...this.trip.at(t), ...this.trip.seat?.(t) }
      if (t === 1) {
        const { done } = this.trip
        this.trip = undefined
        done(true)
      } else active = true
    } else if (this.spin && !this.options.reduced) {
      this.view = {
        ...this.view,
        lon: wrap(this.view.lon + (this.spin * dt) / 1000),
      }
      active = true
    }
    let wave = 0,
      melting = false
    if (this.wave) {
      const w = this.wave
      if (w.drawn) w.from ||= now
      w.drawn = true
      const t = w.from ? clamp((now - w.from) / w.time, 0, 1) : 0
      wave = w.k = t * t * (3 - 2 * t)
      if (t === 1) {
        this.settle()
        wave = 0
      } else if (w.mode === 1) active = true
      else melting = true
    }
    if (this.ease(dt)) active = true
    this.growing = this.grow(dt)
    if (this.growing) active = true
    if (this.last) this.took = Math.min(now - this.last, 500)
    // A drag counts as motion until the hand has paused. On a slow device it has
    // not paused because one picture took long.
    if (now - this.touched < 240 + 2 * this.took) active = true
    this.busy = active || melting
    // Trade resolution for smoothness on slow hardware, then sharpen at rest.
    // A map that only melts into the next one stays sharp, or it would blink.
    if (active && this.last && now - this.last < 1000)
      this.judge(now - this.last)
    this.last = now
    // Two maps that melt into each other are twice the work.
    this.plain =
      (active && this.step > 0) || (melting && this.step === STEPS.length - 1)
    if (!this.covered) this.measure(!active)
    try {
      this.draw(wave)
    } catch (e) {
      this.options.onError(e)
      return
    }
    const frame: Frame = {
      view: this.view,
      stage: this.stage,
      side: this.side,
      split: this.split,
      sides: this.sides,
      ink: this.ink,
      project: projector(this.view, this.stage),
      moving: active || melting,
    }
    this.listeners.forEach((f) => f(frame))
    if (active || melting) this.wake()
    else {
      this.last = 0
      if (!this.covered && this.ratio < Math.min(devicePixelRatio || 1, 2))
        this.wake()
    }
  }
  // Paint the slices one after another. The next one begins before the last is
  // done.
  private grow(dt: number) {
    let active = false
    for (const s of this.sides) {
      let free = true
      for (const c of s.fan ?? []) {
        if (!c.side || c.grown === 1) continue
        if (this.options.reduced) c.grown = 1
        else if (free && c.side.drawn) c.grown = Math.min(1, c.grown + dt / 850)
        // Without the images there is nothing to paint on yet.
        if (this.relief) active = true
        if (c.grown < 0.3) free = false
      }
    }
    return active
  }
  // Ease highlight states so selection never snaps.
  private ease(dt: number) {
    const step = this.options.reduced ? 1 : 1 - Math.exp(-dt / 90)
    let active = false
    const go = (v: number, to: number) => {
      const n = v + (to - v) * step
      if (Math.abs(n - to) < 0.01) return to
      active = true
      return n
    }
    if (this.due) {
      const { due, view } = this,
        near = (k: 'x' | 'y' | 'fit') => {
          const n = view[k] + (due[k] - view[k]) * step
          return Math.abs(n - due[k]) < 5e-4 ? due[k] : n
        }
      this.view = { ...view, x: near('x'), y: near('y'), fit: near('fit') }
      active = true
      if (
        this.view.x === due.x &&
        this.view.y === due.y &&
        this.view.fit === due.fit
      )
        this.due = undefined
    }
    this.focus[0] = go(this.focus[0], this.chosen === undefined ? 0 : 1)
    const codes = new Set(this.glow.keys())
    if (this.chosen !== undefined) codes.add(this.chosen)
    if (this.hovered !== undefined) codes.add(this.hovered)
    for (const code of codes) {
      const [h, c] = this.glow.get(code) ?? [0, 0],
        n: [number, number] = [
          go(h, code === this.hovered ? 1 : 0),
          go(c, code === this.chosen ? 1 : 0),
        ]
      if (n[0] === h && n[1] === c && !(n[0] || n[1])) this.glow.delete(code)
      else this.glow.set(code, n)
      if (n[0] !== h || n[1] !== c)
        for (const s of this.sides) if (s.tint) this.state(s, code, n)
    }
    return active
  }
  private state(s: Side, code: number, [h, c]: [number, number]) {
    const i = s.geometry?.places.findIndex((p) => p.gwcode === code) ?? -1
    if (i < 0) return
    const gl = this.gl
    gl.bindTexture(gl.TEXTURE_2D, s.tint!)
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      i + 1,
      1,
      1,
      1,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([
        h * 255,
        c * 255,
        this.ruled(s.geometry!.places[i]),
        255,
      ]),
    )
  }
  private ruled(p: Place) {
    return !this.ink && p.status !== 'external' && p.status !== 'independent'
      ? 255
      : 0
  }
  private colour(s: Side) {
    const gl = this.gl,
      g = s.geometry!,
      data = new Uint8Array(512 * 2 * 4),
      slots = (tints as Record<string, string>)[s.year] ?? ''
    g.places.forEach((p, i) => {
      const o = (i + 1) * 4,
        ink = this.ink?.get(p.gwcode),
        c = this.ink ? ink : rgb(s.age.washes[Number(slots[i] ?? 0)])
      if (c) data.set([...c.map((v) => v * 255), 255], o)
      const [h, k] = this.glow.get(p.gwcode) ?? [0, 0]
      data.set([h * 255, k * 255, this.ruled(p), 255], 512 * 4 + o)
    })
    s.tint ??= texture(gl, { w: 512, h: 2, near: true })
    gl.bindTexture(gl.TEXTURE_2D, s.tint)
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      512,
      2,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      data,
    )
  }
  private upload(s: Side) {
    const gl = this.gl,
      g = s.geometry!,
      buffers: WebGLBuffer[] = []
    const fill = (data: BufferSource, target: number = gl.ARRAY_BUFFER) => {
      const b = gl.createBuffer()
      buffers.push(b)
      gl.bindBuffer(target, b)
      gl.bufferData(target, data, gl.STATIC_DRAW)
    }
    const area = gl.createVertexArray()
    gl.bindVertexArray(area)
    fill(g.vertices as BufferSource)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    fill(g.owners as BufferSource)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 1, gl.UNSIGNED_SHORT, false, 0, 0)
    fill(g.indices as BufferSource, gl.ELEMENT_ARRAY_BUFFER)
    const edge = gl.createVertexArray()
    gl.bindVertexArray(edge)
    fill(g.edges as BufferSource)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0)
    gl.vertexAttribDivisor(0, 1)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16)
    gl.vertexAttribDivisor(1, 1)
    gl.bindVertexArray(null)
    s.mesh = {
      area,
      edge,
      count: g.indices.length,
      edges: g.edges.length / 5,
      buffers,
    }
    this.colour(s)
  }
  // The patch of the Earth in view, in degrees around the camera.
  private extent() {
    const { stage, view } = this
    let w = 0,
      e = 0,
      s = 90,
      n = -90,
      limb = false
    const add = (at: [number, number]) => {
        const d = wrap(at[0] - view.lon)
        w = Math.min(w, d)
        e = Math.max(e, d)
        s = Math.min(s, at[1])
        n = Math.max(n, at[1])
      },
      N = 16,
      row: boolean[][] = [],
      point = (x: number, y: number) =>
        this.locate((x / N) * stage.w, (y / N) * stage.h),
      // Close in on the edge of the globe between a hit and a miss.
      edge = (x: number, y: number, dx: number, dy: number) => {
        limb = true
        let a = 0,
          b = 1
        for (let i = 0; i < 9; i++) {
          const t = (a + b) / 2,
            at = point(x + dx * t, y + dy * t)
          if (at) {
            add(at)
            a = t
          } else b = t
        }
      }
    for (let y = 0; y <= N; y++) {
      row[y] = []
      for (let x = 0; x <= N; x++) {
        const at = point(x, y)
        row[y][x] = !!at
        if (at) add(at)
        if (x && row[y][x - 1] !== row[y][x])
          if (at) edge(x, y, -1, 0)
          else edge(x - 1, y, 1, 0)
        if (y && row[y - 1][x] !== row[y][x])
          if (at) edge(x, y, 0, -1)
          else edge(x, y - 1, 0, 1)
      }
    }
    // The edge bulges a little between the points tried.
    if (limb) {
      const [a, b] = [(e - w) * 0.05, (n - s) * 0.05]
      w -= a
      e += a
      s -= b
      n += b
    }
    return { w, e, s, n, all: s > n || e - w > 170 || n > 84 || s < -84 }
  }
  private plan(): Window {
    const l = lens(this.view, this.stage),
      full = { west: -180, south: -90, w: 360, h: 180, world: true }
    // Stay with one world-sized window until it would look soft. Slices always
    // need all of it.
    if (
      this.sides.some((s) => s.fan) ||
      l.scale * Math.min(devicePixelRatio || 1, 2) < (this.atlas / 6.283) * 1.5
    )
      return full
    const x = this.extent()
    if (x.all) return full
    const pw = (x.e - x.w) * 0.22 + 0.5,
      ph = (x.n - x.s) * 0.22 + 0.5,
      south = Math.max(-90, x.s - ph),
      north = Math.min(90, x.n + ph)
    return {
      west: this.view.lon + x.w - pw,
      south,
      w: x.e - x.w + pw * 2,
      h: north - south,
      world: false,
    }
  }
  private covers() {
    const a = this.window
    if (a.world) return this.plan().world
    const x = this.extent()
    if (x.all) return false
    const shift = 360 * Math.round((a.west + a.w / 2 - this.view.lon) / 360),
      w = this.view.lon + x.w + shift,
      e = this.view.lon + x.e + shift
    return (
      w >= a.west &&
      e <= a.west + a.w &&
      x.s >= Math.max(-90, a.south) - 0.01 &&
      x.n <= Math.min(90, a.south + a.h) + 0.01 &&
      x.e - x.w > a.w * 0.36
    )
  }
  private best(kind: string) {
    const [size] = ['-m', '-s', '-t'].filter((s) => this.images.has(kind + s))
    return this.images.get(kind + size)
  }
  private bake() {
    const gl = this.gl,
      base = this.best('relief'),
      wet = this.best('water')
    if (!base || !wet) return
    if (this.stale || !this.covers()) {
      this.window = this.plan()
      const l = lens(this.view, this.stage),
        a = this.window
      let w = this.atlas,
        h = this.atlas / 2
      if (!a.world) {
        const density = l.scale * RAD * Math.min(devicePixelRatio || 1, 2),
          mid = Math.min(Math.abs(a.south), Math.abs(a.south + a.h))
        w = clamp(
          Math.ceil(
            (a.w *
              density *
              Math.cos(a.south * (a.south + a.h) < 0 ? 0 : mid * RAD)) /
              256,
          ) * 256,
          1024,
          Math.min(this.atlas, 3072),
        )
        h = clamp(
          Math.ceil((a.h * density) / 256) * 256,
          1024,
          Math.min(this.atlas, 3072),
        )
      }
      if (w !== this.size[0] || h !== this.size[1]) {
        for (const t of [this.relief, this.water]) if (t) gl.deleteTexture(t)
        this.relief = this.water = undefined
        for (const s of this.sides) {
          for (const t of [s.owner, s.edge]) if (t) gl.deleteTexture(t)
          s.owner = s.edge = undefined
        }
        this.size = [w, h]
      }
      const repeat = 'x' as const
      this.relief ??= texture(gl, { w, h, mip: true, repeat })
      this.water ??= texture(gl, { w, h, mip: true, repeat })
      this.compose('relief', this.relief, base)
      this.compose('water', this.water, wet)
      for (const s of this.all()) s.drawn = undefined
      this.stale = false
    }
    for (const s of this.sides) {
      if (!s.geometry) continue
      for (const c of [undefined, ...(s.fan ?? [])]) {
        const it = c ? c.side : s
        if (!it || it.drawn) continue
        if (!it.mesh) this.upload(it)
        this.trace(it, s, c)
        it.drawn = this.window
      }
    }
  }
  private bind(t: WebGLTexture) {
    const gl = this.gl
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.target)
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      t,
      0,
    )
    gl.viewport(0, 0, this.size[0], this.size[1])
  }
  private compose(kind: string, to: WebGLTexture, base: WebGLTexture) {
    const gl = this.gl,
      a = this.window,
      p = this.programs.tile
    p.use()
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    gl.disable(gl.CULL_FACE)
    gl.activeTexture(gl.TEXTURE0)
    gl.uniform1i(p.at.uImage, 0)
    this.bind(to)
    const place = (
      t: WebGLTexture,
      west: number,
      south: number,
      w: number,
      h: number,
    ) => {
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.uniform4f(
        p.at.uRect,
        (west - a.west) / a.w,
        (south - a.south) / a.h,
        w / a.w,
        h / a.h,
      )
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    for (const s of [-360, 0, 360])
      if (a.west < s + 180 && a.west + a.w > s - 180)
        place(base, s - 180, -90, 360, 180)
    const dense = this.size[0] / a.w > (this.images.has(kind + '-m') ? 13 : 7)
    if (!a.world && dense) {
      const tiles: [string, number, number][] = []
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 8; x++)
          for (const s of [-360, 0, 360]) {
            const west = s - 180 + x * 45,
              south = 45 - y * 45
            if (
              west < a.west + a.w &&
              west + 45 > a.west &&
              south < a.south + a.h &&
              south + 45 > a.south
            )
              tiles.push([`${kind}-${x}-${y}`, west, south])
          }
      // A wide view would need more tiles than are kept, so it does without.
      if (tiles.length <= 8)
        for (const [name, west, south] of tiles) {
          const t = this.images.get(name)
          if (t) {
            this.images.delete(name)
            this.images.set(name, t)
            place(t, west, south, 45, 45)
          } else void this.image(name)
        }
    }
    gl.bindTexture(gl.TEXTURE_2D, to)
    gl.generateMipmap(gl.TEXTURE_2D)
  }
  // Draw a survey into the images of a side, all of it or only one slice.
  private trace(s: Side, to: Side, slice?: Slice) {
    const gl = this.gl,
      a = this.window,
      [w, h] = this.size,
      { area, shore, edge } = this.programs,
      near = true
    const rough = texture(gl, { w, h, format: 'pair', near })
    to.owner ??= texture(gl, { w, h, format: 'pair', near, repeat: 'x' })
    to.edge ??= texture(gl, { w, h, format: 'red', mip: true, repeat: 'x' })
    const shifts = [-360, 0, 360].filter(
      (d) => a.west < d + 180 && a.west + a.w > d - 180,
    )
    const clear = () => {
      gl.clearColor(0, 0, 0, 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
    }
    // A slice may cross the line where the image begins again.
    const part = (paint: () => void) => {
      if (!slice) return paint()
      gl.enable(gl.SCISSOR_TEST)
      for (const d of [0, 360]) {
        const x = Math.max(0, Math.round(((slice.west + 180 + d) / 360) * w)),
          e = Math.min(w, Math.round(((slice.east + 180 + d) / 360) * w))
        if (e <= x) continue
        gl.scissor(x, 0, e - x, h)
        paint()
      }
      gl.disable(gl.SCISSOR_TEST)
    }
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.CULL_FACE)
    gl.disable(gl.BLEND)
    this.bind(rough)
    clear()
    area.use()
    gl.uniform4f(area.at.uWindow, a.west, a.south, a.w, a.h)
    gl.bindVertexArray(s.mesh!.area)
    for (const d of shifts) {
      gl.uniform1f(area.at.uShift, d)
      gl.drawElements(gl.TRIANGLES, s.mesh!.count, gl.UNSIGNED_INT, 0)
    }
    this.bind(to.owner)
    shore.use()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, rough)
    gl.uniform1i(shore.at.uOwner, 0)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.water!)
    gl.uniform1i(shore.at.uWater, 1)
    gl.uniform2f(shore.at.uTexel, 0.0439 / a.w, 0.0439 / a.h)
    gl.uniform1f(shore.at.uReach, 10)
    gl.bindVertexArray(null)
    part(() => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4))
    gl.deleteTexture(rough)
    this.bind(to.edge)
    part(clear)
    edge.use()
    gl.enable(gl.BLEND)
    gl.blendEquation(gl.MAX)
    gl.uniform4f(edge.at.uWindow, a.west, a.south, a.w, a.h)
    gl.uniform2f(edge.at.uSize, w, h)
    const density = (h / a.h / (lens(this.view, this.stage).scale * RAD)) * 1
    gl.uniform1f(edge.at.uWide, clamp(0.62 * density, 0.55, 2.4))
    gl.bindVertexArray(s.mesh!.edge)
    part(() => {
      for (const d of shifts) {
        gl.uniform1f(edge.at.uShift, d)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, s.mesh!.edges)
      }
    })
    gl.blendEquation(gl.FUNC_ADD)
    gl.disable(gl.BLEND)
    gl.bindVertexArray(null)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, to.edge)
    gl.generateMipmap(gl.TEXTURE_2D)
  }
  private looks(p: Program) {
    looks(this.gl, p, this.sides[0].age, this.sides[1].age)
  }
  private draw(wave: number) {
    const gl = this.gl,
      { stage, view } = this,
      { air, planet } = this.programs,
      l = lens(view, stage),
      grain = this.images.get('grain'),
      surface = this.images.get('ground')
    if (!this.covered) this.bake()
    const mode = this.wave?.mode ?? 0
    this.page.draw(stage, this.sides[0].age, this.sides[1].age, {
      x: this.wave?.x ?? 0,
      y: this.wave?.y ?? 0,
      t: this.sides[0].age === this.sides[1].age ? 0 : wave,
      mode,
      split: this.split,
    })
    // Behind a full page the last picture of the planet stays as it was.
    if (this.covered) return
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.CULL_FACE)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    const [A, B] = this.sides
    if (!grain || !surface || !this.relief || !this.water || !A.drawn) return
    const second = B.drawn ? B : A
    if (view.flat < 1 && this.presence > 0) {
      const k = this.split >= 0 ? 0.5 : wave,
        // With every age on it the planet shines by itself at night, and what
        // stands behind it stays clear.
        lit = (A.fan ? 0 : 1 - k) + (second.fan ? 0 : k)
      air.use()
      this.looks(air)
      gl.uniform2f(air.at.uStage, stage.w, stage.h)
      gl.uniform4f(
        air.at.uDisc,
        l.cx,
        l.cy,
        l.radius,
        this.presence * (1 - view.flat) * lit,
      )
      gl.uniform1f(air.at.uMix, k)
      gl.bindVertexArray(null)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    planet.use()
    this.looks(planet)
    const u = planet.at
    ;[
      this.relief,
      this.water,
      surface,
      grain,
      A.owner!,
      second.owner!,
      A.edge!,
      second.edge!,
      A.tint!,
      second.tint!,
    ].forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, t)
    })
    ;[
      'uRelief',
      'uWater',
      'uSurface',
      'uGrain',
      'uOwnerA',
      'uOwnerB',
      'uEdgeA',
      'uEdgeB',
      'uTintA',
      'uTintB',
    ].forEach((n, i) => gl.uniform1i(u[n], i))
    const a = this.window,
      middle = a.world
        ? 0
        : 360 * Math.round((a.west + a.w / 2 - view.lon) / 360),
      lon = view.lon + middle
    if (a.world)
      gl.uniform4f(u.uMesh, -Math.PI, -Math.PI / 2, Math.PI * 2, Math.PI)
    else
      gl.uniform4f(
        u.uMesh,
        (a.west - lon) * RAD,
        a.south * RAD,
        a.w * RAD,
        a.h * RAD,
      )
    gl.uniform4f(u.uWindow, a.west * RAD, a.south * RAD, a.w * RAD, a.h * RAD)
    gl.uniform1f(u.uLon, lon * RAD)
    gl.uniform4f(
      u.uTurn,
      Math.sin(view.lat * RAD),
      Math.cos(view.lat * RAD),
      Math.sin(view.tilt * RAD),
      Math.cos(view.tilt * RAD),
    )
    gl.uniform4f(u.uLens, l.f, l.alt, l.cx, l.cy)
    gl.uniform2f(u.uStage, stage.w, stage.h)
    gl.uniform1f(u.uFlat, view.flat)
    gl.uniform1f(u.uMiddle, equal(0, view.lat)[1])
    gl.uniform1f(u.uRise, 0.02 / Math.sqrt(Math.max(1, view.zoom)))
    gl.uniform1f(u.uScale, l.scale)
    gl.uniform1f(u.uDpr, this.ratio)
    gl.uniform1f(u.uDetail, clamp(Math.log2(view.zoom) / 2.5, 0, 1))
    gl.uniform3f(u.uWave, this.wave?.x ?? 0, this.wave?.y ?? 0, wave)
    gl.uniform1i(u.uPlain, this.plain ? 1 : 0)
    gl.uniform1i(u.uWaving, mode)
    gl.uniform1f(u.uSplit, this.split)
    gl.uniform2f(u.uFocus, this.focus[0], this.focus[1])
    gl.uniform1f(u.uSolo, this.solo ? 1 : 0)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.CULL_FACE)
    gl.cullFace(gl.BACK)
    const whole = [-9, 9, 1]
    gl.uniform3fv(u.uSlice, [...whole, ...whole])
    const cut = A.fan ? 0 : second.fan ? 1 : undefined
    if (cut === undefined) {
      gl.bindVertexArray(this.grid.vao)
      gl.drawElements(gl.TRIANGLES, this.grid.count, gl.UNSIGNED_INT, 0)
    } else {
      const base = [A, second][cut]
      gl.bindVertexArray(this.strip.vao)
      gl.activeTexture(gl.TEXTURE8 + cut)
      for (const c of base.fan!) {
        // It is painted from east to west, the way the sun goes.
        const t = 1 - (1 - (c.side?.drawn ? c.grown : 0)) ** 3,
          to = c.east - (c.east - c.west) * t
        for (const [west, east, on] of [
          [c.west, to, 0],
          [to, c.east, 1],
        ]) {
          if (east - west < 1e-3) continue
          const s = on ? c.side! : base,
            pair = [A.age, second.age],
            edges = [whole, whole]
          pair[cut] = s.age
          // Half a texel stays free, so nothing is read from the next slice.
          edges[cut] = [
            (c.west + 180) / 360 + 0.6 / this.size[0],
            (c.east + 180) / 360 - 0.6 / this.size[0],
            on,
          ]
          looks(gl, planet, pair[0], pair[1])
          gl.uniform3fv(u.uSlice, edges.flat())
          gl.bindTexture(gl.TEXTURE_2D, s.tint!)
          // A little wider than it is, so no gap shows between two of them.
          gl.uniform4f(
            u.uMesh,
            (west - lon) * RAD,
            -Math.PI / 2,
            (east - west + 0.01) * RAD,
            Math.PI,
          )
          gl.drawElements(gl.TRIANGLES, this.strip.count, gl.UNSIGNED_INT, 0)
        }
      }
    }
    gl.bindVertexArray(null)
  }
}
