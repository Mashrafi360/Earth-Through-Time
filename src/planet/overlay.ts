// Lettering, pins and routes, drawn on a flat canvas above the planet.
import type { Frame, Planet } from './engine'
import type { Geometry, Place } from './geometry'
import { between, distance, wrap } from './camera'
import { css, rgb, type RGB } from './color'
import {
  apart,
  cuts,
  parts,
  way,
  within,
  type Part,
  type Point,
  type Room,
  type Way,
} from './spots'

export type Pin = {
  id: string
  at: [number, number]
  label?: string
  kind?: 'city' | 'capital' | 'stop' | 'event' | 'here'
  // The name shows on request only.
  quiet?: boolean
}
export type Layer = {
  names: boolean
  pins: Pin[]
  // Stops joined in reading order. A line is a sequence, not a travelled route.
  chain: [number, number][]
  chainTo: number
  lines: { points: [number, number][]; width?: number }[]
}
export const empty: Layer = {
  names: true,
  pins: [],
  chain: [],
  chainTo: 1,
  lines: [],
}
const FACE = '"Commissioner Variable", system-ui, sans-serif'
type Box = [number, number, number, number]
type Letter = { c: string; x: number; y: number; r: number; half: number }
// A place where a name fits. It can still slide along when a city needs the room.
type Spot = {
  id: string
  // From 0 to 1, how well the name sits here.
  ease: number
  // The name may run past the edge of its own land.
  outside?: boolean
  // It has to stand right next to that land.
  near?: boolean
  set: (shift: number) => { size: number; lines: Letter[][] }
}
const RAD = Math.PI / 180,
  SHIFTS = [0, 0.45, -0.45, 0.9, -0.9]
// A piece of an area, with the part of it that is in sight.
type Piece = {
  part: Part
  lon: number
  view: Room
  whole: Point
  size: number
}
type Strip = {
  part: Part
  lat: number
  seg: [number, number]
  road: Way
  score: number
}
// A name on two or three lines of about the same length.
const folded = new Map<string, string[] | undefined>()
function fold(text: string, n: number): string[] | undefined {
  const key = n + text
  if (folded.has(key)) return folded.get(key)
  const words = text.split(' '),
    longest = (t: string[]) => Math.max(...t.map((l) => l.length))
  let best: string[] | undefined = n === 1 ? [text] : undefined
  for (let i = 1; n > 1 && i <= words.length - n + 1; i++) {
    const rest = fold(words.slice(i).join(' '), n - 1)
    if (!rest) continue
    const t = [words.slice(0, i).join(' '), ...rest]
    if (!best || longest(t) < longest(best)) best = t
  }
  folded.set(key, best)
  return best
}
const folds = (text: string) =>
  [text.length > 7 && fold(text, 2), text.length > 20 && fold(text, 3)].filter(
    (t) => !!t,
  ) as string[][]

// Dark paint takes light lettering.
const dark = (c?: RGB | null) =>
  !!c && 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] < 0.42
// What it takes to letter a name: its letters, size, ink and halo, and how
// much of it shows.
type Word = [Letter[], number, string[], number, boolean | undefined]
export class Overlay {
  layer: Layer = { ...empty }
  name: (p: Place, year: number) => string = (p) => p.country_name
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private planet: Planet
  private ratio = 1
  private widths = new Map<string, number[]>()
  private alpha = new Map<string, number>()
  // Names as they were drawn last, and those of the map before on their way out.
  private words = new Map<string, Word>()
  private leaving: Word[] = []
  private year?: number
  private steady = false
  private seats = new Map<string, { id: string; shift: number }>()
  private answers = new Map<string, { ok: boolean; until: number }>()
  // What stands over the map: bars along its edges, and loose buttons.
  cover: () => { room: Room; loose: Box[] } = () => ({
    room: [0, 0, this.last!.stage.w, this.last!.stage.h],
    loose: [],
  })
  private covers: { room: Room; loose: Box[] } = {
    room: [0, 0, 0, 0],
    loose: [],
  }
  private again = 0
  private looked = -1e4
  private wide = 0
  private stop: () => void
  private last?: Frame
  constructor(canvas: HTMLCanvasElement, planet: Planet) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.planet = planet
    this.stop = planet.on((f) => this.draw(f))
    document.fonts?.addEventListener('loadingdone', this.letters)
  }
  // Names drawn before the letters came have another width.
  private letters = () => {
    this.widths.clear()
    this.redraw()
  }
  set(layer: Partial<Layer>) {
    this.layer = { ...this.layer, ...layer }
    this.planet.wake()
  }
  destroy() {
    clearTimeout(this.again)
    document.fonts?.removeEventListener('loadingdone', this.letters)
    this.stop()
  }
  redraw() {
    if (this.last) this.draw(this.last)
  }
  // Screen position of the pin under the pointer.
  pin(x: number, y: number, reach = 16) {
    const f = this.last
    if (!f) return
    let best: Pin | undefined,
      near = reach
    for (const p of this.layer.pins) {
      const s = f.project(...p.at)
      const d = Math.hypot(s.x - x, s.y - y)
      if (s.front && d < near) {
        near = d
        best = p
      }
    }
    return best
  }
  private measure(text: string) {
    let w = this.widths.get(text)
    if (!w) {
      this.ctx.font = `640 100px ${FACE}`
      w = [...text].map((c) => this.ctx.measureText(c).width / 100)
      this.widths.set(text, w)
    }
    return w
  }
  private draw(f: Frame) {
    this.steady = this.last?.view === f.view
    this.last = f
    const { ctx, canvas } = this,
      { w, h } = f.stage,
      ratio = Math.min(devicePixelRatio || 1, 2)
    if (
      canvas.width !== Math.round(w * ratio) ||
      canvas.height !== Math.round(h * ratio)
    ) {
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
      this.ratio = ratio
    }
    ctx.setTransform(this.ratio, 0, 0, this.ratio, 0, 0)
    ctx.clearRect(0, 0, w, h)
    if (f.split >= 0) {
      // Letter each half from its own survey, cut at the divider.
      f.sides.forEach((side, i) => {
        ctx.save()
        ctx.beginPath()
        ctx.rect(i ? f.split : 0, 0, i ? w - f.split : f.split, h)
        ctx.clip()
        this.paint({ ...f, side }, i ? [f.split + 4, w] : [0, f.split - 4])
        ctx.restore()
      })
    } else this.paint(f, [0, w])
  }
  private paint(f: Frame, side: [number, number]) {
    const boxes: Box[] = []
    this.lines(f)
    this.chain(f)
    const shown = this.pins(f, boxes)
    this.room(f)
    boxes.push(...this.covers.loose)
    this.title(
      f,
      boxes,
      shown.filter((p) => p.kind !== 'event'),
    )
    if (this.layer.names) this.names(f, boxes, side)
    else this.leaving = []
    // Events take the room that the names of places leave.
    this.title(
      f,
      boxes,
      shown.filter((p) => p.kind === 'event'),
    )
  }
  private free(boxes: Box[], b: Box) {
    return boxes.every(
      (o) => b[0] > o[2] || b[2] < o[0] || b[1] > o[3] || b[3] < o[1],
    )
  }
  // The page without the bars and panels that stand over it.
  private room(f: Frame): Room {
    const now = performance.now()
    if (now - this.looked > 200 || this.wide !== f.stage.w) {
      this.looked = now
      this.wide = f.stage.w
      this.covers = this.cover()
    }
    const [l, t, r, b] = this.covers.room
    return [l + 6, t + 12, r - 6, b - 12]
  }
  // A line of lettering starts or ends where a button stands in the way.
  private clear(room: Room, y: number): Room {
    let [l, , r] = room
    const middle = (l + r) / 2
    for (const [x0, y0, x1, y1] of this.covers.loose) {
      if (y < y0 - 10 || y > y1 + 10) continue
      if (x0 > middle) r = Math.min(r, x0 - 4)
      else if (x1 < middle) l = Math.max(l, x1 + 4)
    }
    return [l, room[1], r, room[3]]
  }
  private names(f: Frame, boxes: Box[], [from, to]: [number, number]) {
    const g = f.side.geometry
    if (!g) return
    const all = this.room(f),
      room: Room = [
        Math.max(all[0], from),
        all[1],
        Math.min(all[2], to),
        all[3],
      ],
      { zoom } = f.view,
      a = f.project(f.view.lon, f.view.lat - 0.25),
      b = f.project(f.view.lon, f.view.lat + 0.25),
      // Pixels to a degree, and lines of latitude about 36 pixels apart.
      scale = apart(a, b) * 2,
      step = 2 ** Math.round(Math.log2(36 / scale)),
      far = Math.min(room[2] - room[0], room[3] - room[1]) * 0.45,
      said = new Map<string, Point[]>(),
      live = new Set<string>(),
      // A name that stands on the next map as well stays where it is. Two maps
      // side by side keep theirs apart.
      own = (f.split >= 0 ? f.side.year : '') + '/'
    for (const p of g.places.toSorted((x, y) => y.area - x.area)) {
      const text = this.name(p, f.side.year),
        others = said.get(text) ?? [],
        mine: Point[] = [],
        key = own + p.gwcode + '/' + text
      let list: Piece[] | undefined
      const pieces = () => (list ??= this.sight(f, g, p, room, scale))
      const put = (spots: Spot[]) => {
        const k = key + '/' + mine.length,
          seat = this.seats.get(k)
        // The last seat first, so names hold still, unless another is far better.
        if (seat) {
          const i = spots.findIndex((s) => s.id === seat.id)
          if (i > 0 && spots[i].ease > spots[0].ease - 0.35)
            spots.unshift(...spots.splice(i, 1))
        }
        for (const s of spots)
          for (const shift of s.outside
            ? [0]
            : seat?.id === s.id
              ? [seat.shift, ...SHIFTS]
              : SHIFTS) {
            const { size, lines } = s.set(shift),
              taken = lines.flatMap((l) => this.around(l, size))
            if (!taken.every((o) => this.free(boxes, o))) continue
            if (s.outside && !this.allowed(p, k + s.id, lines, taken, s.near))
              continue
            const mid = lines[0][lines[0].length >> 1]
            if (others.some((o) => apart(o, mid) < 90)) return false
            if (mine.some((o) => apart(o, mid) < far)) continue
            boxes.push(...taken)
            this.seats.set(k, { id: s.id, shift })
            mine.push(mid)
            live.add(k)
            const old =
                seat && seat.id !== s.id ? 0.2 : (this.alpha.get(k) ?? 0),
              now = Math.min(1, old + 0.12)
            this.alpha.set(k, now)
            if (now < 1) this.planet.wake()
            const ink = dark(f.ink?.get(p.gwcode))
            const word: Word = [
              lines.flat(),
              size,
              ink
                ? [f.side.age.land, f.side.age.line]
                : [f.side.age.line, f.side.age.land],
              now,
              s.outside,
            ]
            this.letter(...word)
            this.words.set(k, word)
            return true
          }
        return false
      }
      const main = way(
          f,
          p.run,
          p.center[1],
          this.clear(room, f.project(...p.center).y),
        ),
        first = main && this.line(text, main, 'main')
      if (zoom < 1.5) {
        if (first) put([first])
      } else if (!(first && first.ease >= 0.95 && put([first]))) {
        // Closer in, the usual line can be out of sight or too short here.
        for (const piece of pieces().slice(0, 2)) {
          const strips = this.strips(f, g, piece, room, step),
            rows = this.rows(strips, text)
          if (first)
            rows.splice(rows[0]?.ease > first.ease + 0.15 ? 1 : 0, 0, first)
          if (
            put(rows) ||
            put(this.stack(f, g, strips, room, text)) ||
            (zoom > 1.7 && put(this.beside(piece, strips, room, text)))
          )
            break
        }
      }
      // A second piece far from the first name gets the name again.
      if (zoom >= 1.5 && mine.length)
        for (const piece of pieces().slice(0, 4)) {
          const [x0, y0, x1, y1] = piece.view
          if (
            x1 - x0 < 60 ||
            mine.some(
              (m) =>
                within(piece.view, m) ||
                apart(m, { x: (x0 + x1) / 2, y: (y0 + y1) / 2 }) < far,
            )
          )
            continue
          put(
            this.rows(this.strips(f, g, piece, room, step), text).filter(
              (r) => r.ease > 0.5,
            ),
          )
        }
      if (mine.length) said.set(text, [...others, ...mine])
    }
    const next = f.split < 0 && this.year !== f.side.year
    for (const k of this.alpha.keys())
      if (k.startsWith(own) && !live.has(k)) {
        // Names of the map before fade with it.
        const word = this.words.get(k)
        if (next && word) this.leaving.push(word)
        this.alpha.delete(k)
        this.words.delete(k)
      }
    this.year = f.side.year
    this.leaving = this.leaving.filter((word) => {
      word[3] -= 0.12
      // On a turning globe they would hang in the air.
      if (word[3] <= 0 || !this.steady) return false
      this.letter(...word)
      this.planet.wake()
      return true
    })
    if (this.seats.size > 900) this.seats.clear()
    if (this.answers.size > 900) this.answers.clear()
  }
  // The pieces of an area that are in sight, the largest first.
  private sight(f: Frame, g: Geometry, p: Place, room: Room, scale: number) {
    return parts(g, p)
      .flatMap((part): Piece[] => {
        const [w, s, e, n] = part.box
        if ((e - w) * scale * Math.cos(((s + n) / 2) * RAD) < 8) return []
        const m = (w + e) / 2,
          lon = Math.min(e, Math.max(w, m + wrap(f.view.lon - m))),
          lat = Math.min(n, Math.max(s, f.view.lat)),
          view: Room = [Infinity, Infinity, -Infinity, -Infinity]
        for (const x of [w, lon, e])
          for (const y of [s, lat, n]) {
            const q = f.project(x, y)
            if (!q.front) {
              // It runs on around the globe, so it reaches the edge of the page.
              if (x < lon) view[0] = room[0]
              if (x > lon) view[2] = room[2]
              if (y < lat) view[3] = room[3]
              if (y > lat) view[1] = room[1]
              continue
            }
            view[0] = Math.min(view[0], q.x)
            view[1] = Math.min(view[1], q.y)
            view[2] = Math.max(view[2], q.x)
            view[3] = Math.max(view[3], q.y)
          }
        const whole = {
          x: (view[0] + view[2]) / 2,
          y: (view[1] + view[3]) / 2,
        }
        view[0] = Math.max(view[0], room[0])
        view[1] = Math.max(view[1], room[1])
        view[2] = Math.min(view[2], room[2])
        view[3] = Math.min(view[3], room[3])
        const size = (view[2] - view[0]) * (view[3] - view[1])
        return view[2] - view[0] < 8 || view[3] - view[1] < 6
          ? []
          : [{ part, lon, view, whole, size }]
      })
      .sort((x, y) => y.size - x.size)
  }
  // Lines of latitude across a piece, the best ones first: long, and near the
  // middle of the land in sight.
  private strips(
    f: Frame,
    g: Geometry,
    { part, lon, view }: Piece,
    room: Room,
    step: number,
  ) {
    if (view[3] - view[1] < 160) step /= 2
    const [, s, , n] = part.box,
      lats = [(s + n) / 2],
      out: (Strip & { y: number })[] = []
    for (let y = Math.ceil(s / step) * step; y < n; y += step) lats.push(y)
    let sum = 0,
      all = 0,
      longest = 1
    for (const lat of lats) {
      const { y, front } = f.project(lon, lat)
      if (!front || y < room[1] - 40 || y > room[3] + 40) continue
      for (const seg of cuts(g, part, lat)) {
        const road = way(f, seg, lat, this.clear(room, y))
        if (!road || road.long < 20) continue
        const at = road.at(road.long / 2).y
        out.push({ part, lat, seg, road, y: at, score: 0 })
        sum += at * road.long
        all += road.long
        longest = Math.max(longest, road.long)
      }
    }
    const middle = sum / all,
      half = Math.max(30, ...out.map(({ y }) => Math.abs(y - middle)))
    for (const o of out)
      o.score = o.road.long / longest - (0.6 * Math.abs(o.y - middle)) / half
    return out.sort((a, b) => b.score - a.score).slice(0, 8) as Strip[]
  }
  private rows(strips: Strip[], text: string) {
    return strips
      .flatMap(({ lat, seg, road, score }) => {
        const spot = this.line(text, road, lat + '/' + seg[0])
        return spot ? [{ ...spot, score: spot.ease + score }] : []
      })
      .sort((a, b) => b.score - a.score) as Spot[]
  }
  // A longer name on two lines, or three.
  private stack(
    f: Frame,
    g: Geometry,
    strips: Strip[],
    room: Room,
    text: string,
  ): Spot[] {
    return folds(text).flatMap((words) => {
      const n = words.length,
        widths = words.map((t) => this.measure(t)),
        natural = widths.map((w) => w.reduce((n, v) => n + v, 0)),
        broad = Math.max(...natural)
      return strips.slice(0, 5).flatMap(({ part, lat, seg, road }): Spot[] => {
        const open = this.clear(room, road.at(road.long / 2).y),
          // The ground leans away near the edge of the globe.
          m = Math.min(seg[1], Math.max(seg[0], f.view.lon)),
          scale = apart(f.project(m, lat - 0.25), f.project(m, lat + 0.25)) * 2
        for (const size of [16, 13, 10.5]) {
          const roads = words.map((_, k) => {
            const y = lat + (((n - 1) / 2 - k) * size * 1.16) / scale,
              over = (c: [number, number]) =>
                Math.min(c[1], seg[1]) - Math.max(c[0], seg[0]),
              best = cuts(g, part, y, false).toSorted(
                (a, b) => over(b) - over(a),
              )[0]
            return best && over(best) > 0 ? way(f, best, y, open) : undefined
          })
          if (!roads.every((r) => !!r)) continue
          const ends = roads.map((r) => [r.at(0).x, r.at(r.long).x]),
            left = Math.max(...ends.map((e) => e[0])),
            right = Math.min(...ends.map((e) => e[1])),
            slack = right - left - broad * size
          if (slack < 0) continue
          return [
            {
              id: n + '/' + lat + '/' + seg[0],
              ease: 0.4,
              set: (shift) => ({
                size,
                lines: roads.map((r, i) => {
                  const x = (left + right) / 2 + (slack / 2) * shift,
                    [a, b] = ends[i],
                    along = ((x - a) / (b - a || 1)) * r.long
                  return this.row(
                    r,
                    [...words[i]],
                    widths[i],
                    size,
                    0,
                    along - (natural[i] * size) / 2,
                  )
                }),
              }),
            },
          ]
        }
        return []
      })
    })
  }
  // A small area cannot hold its name, so the name sits over it or next to it.
  private beside(
    { view, whole }: Piece,
    strips: Strip[],
    room: Room,
    text: string,
  ): Spot[] {
    const lines = (text.length > 13 && folds(text).at(-1)) || [text],
      size = 11,
      high = size * 1.16,
      tall = (lines.length * high) / 2,
      widths = lines.map((t) => this.measure(t)),
      wide = widths.map((w) => w.reduce((n, v) => n + v, 0) * size),
      broad = Math.max(...wide) / 2,
      [w, h] = [(view[2] - view[0]) / 2, (view[3] - view[1]) / 2],
      seats: Point[] = strips.slice(0, 3).map(({ road }) => {
        const m = road.at(road.long / 2)
        // Pushed in from the edge of the page.
        return {
          x: Math.min(room[2] - broad, Math.max(room[0] + broad, m.x)),
          y: Math.min(room[3] - tall, Math.max(room[1] + tall, m.y)),
        }
      })
    if (w < broad * 0.3) return []
    // Around a small piece that is in sight from end to end.
    if (w < 60 && h < 40 && within(room, whole)) {
      const { x, y } = whole
      seats.push(
        whole,
        { x, y: y + h + tall },
        { x, y: y - h - tall },
        { x: x + w + broad + 4, y },
        { x: x - w - broad - 4, y },
      )
    }
    return seats
      .filter(
        ({ x, y }) =>
          within(room, { x: x - broad, y }) &&
          within(room, { x: x + broad, y }),
      )
      .map(({ x, y }, i) => ({
        id: 'by/' + i,
        ease: 0.3,
        outside: true,
        near: w > 14 || h > 14,
        set: () => ({
          size,
          lines: lines.map((t, k) => {
            let at = x - wide[k] / 2
            return [...t].map((c, n) => {
              const half = (widths[k][n] * size) / 2
              at += half * 2
              return {
                c,
                half,
                x: at - half,
                y: y + (k - (lines.length - 1) / 2) * high,
                r: 0,
              }
            })
          }),
        }),
      }))
  }
  // A name may stand over its own land or none, never over the land of another.
  private allowed(
    p: Place,
    key: string,
    lines: Letter[][],
    taken: Box[],
    near?: boolean,
  ) {
    // The last answer holds for a moment, so a moving map stays quick. One more
    // look follows when it has come to rest.
    const now = performance.now(),
      last = this.answers.get(key)
    if (last && last.until > now) {
      this.again ||= window.setTimeout(() => {
        this.again = 0
        this.planet.wake()
      }, 260)
      return last.ok
    }
    const ok =
      lines.flat().every(({ x, y }, i) => {
        const under = i % 2 ? undefined : this.planet.pick(x, y)
        return !under || under.gwcode === p.gwcode
      }) &&
      (!near || this.touches(p, taken))
    this.answers.set(key, { ok, until: now + 120 + Math.random() * 120 })
    return ok
  }
  // Whether a name stands right beside its own land, and not closer to another.
  private touches(p: Place, boxes: Box[]) {
    const x0 = Math.min(...boxes.map((b) => b[0])) - 6,
      y0 = Math.min(...boxes.map((b) => b[1])) - 6,
      x1 = Math.max(...boxes.map((b) => b[2])) + 6,
      y1 = Math.max(...boxes.map((b) => b[3])) + 6
    let own = 0,
      other = 0
    for (const x of [0, 0.25, 0.5, 0.75, 1])
      for (const y of [0.5, 0, 1]) {
        const q = this.planet.pick(x0 + (x1 - x0) * x, y0 + (y1 - y0) * y)
        if (q?.gwcode === p.gwcode) own++
        else if (q) other++
      }
    return own > 0 && own >= other
  }
  // One line of lettering, if the way is long enough for it.
  private line(text: string, road: Way, id: string): Spot | undefined {
    const letters = [...text],
      widths = this.measure(text),
      natural = widths.reduce((n, v) => n + v, 0),
      span = road.long,
      size = Math.min(
        21,
        Math.max(10.5, (span * 0.8) / (natural + letters.length * 0.12)),
      )
    if (size * natural > span * 1.02 || span < 26) return
    const track = Math.min(
        size * 0.75,
        Math.max(
          0,
          (span * 0.72 - size * natural) / Math.max(1, letters.length - 1),
        ),
      ),
      slack =
        Math.max(0, span - size * natural - track * (letters.length - 1)) / 2
    return {
      id,
      ease: Math.min(1, span / (natural * 19)),
      set: (shift) => ({
        size,
        lines: [
          this.row(road, letters, widths, size, track, slack * (1 + shift)),
        ],
      }),
    }
  }
  // Each letter gets its own spot, so words follow the land.
  private row(
    way: { at: (d: number) => { x: number; y: number } },
    letters: string[],
    widths: number[],
    size: number,
    track: number,
    along: number,
  ): Letter[] {
    return letters.map((c, k) => {
      const half = (widths[k] * size) / 2,
        d = along + half,
        a = way.at(d - half),
        b = way.at(d + half)
      along += 2 * half + track
      return { c, half, ...way.at(d), r: Math.atan2(b.y - a.y, b.x - a.x) }
    })
  }
  // A few boxes hug a curved word better than one.
  private around(row: Letter[], size: number) {
    const boxes: Box[] = []
    for (let k = 0; k < row.length; k += 4) {
      const box: Box = [Infinity, Infinity, -Infinity, -Infinity]
      for (const { x, y, r, half } of row.slice(k, k + 4)) {
        const cos = Math.abs(Math.cos(r)),
          sin = Math.abs(Math.sin(r)),
          hx = cos * half + sin * size * 0.6 + 2,
          hy = sin * half + cos * size * 0.6 + 1
        box[0] = Math.min(box[0], x - hx)
        box[1] = Math.min(box[1], y - hy)
        box[2] = Math.max(box[2], x + hx)
        box[3] = Math.max(box[3], y + hy)
      }
      boxes.push(box)
    }
    return boxes
  }
  private letter(
    set: Letter[],
    size: number,
    [ink, halo]: string[],
    alpha: number,
    strong = false,
  ) {
    const { ctx } = this
    ctx.font = `640 ${size.toFixed(1)}px ${FACE}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    for (const stroke of [true, false])
      for (const { c, x, y, r } of set) {
        ctx.setTransform(
          this.ratio,
          0,
          0,
          this.ratio,
          x * this.ratio,
          y * this.ratio,
        )
        ctx.rotate(r)
        if (stroke) {
          ctx.strokeStyle = css(rgb(halo), (strong ? 0.86 : 0.5) * alpha)
          ctx.lineWidth = strong ? 3.4 : 2.6
          ctx.strokeText(c, 0, 0)
        } else {
          ctx.fillStyle = css(rgb(ink), 0.94 * alpha)
          ctx.fillText(c, 0, 0)
        }
      }
    ctx.setTransform(this.ratio, 0, 0, this.ratio, 0, 0)
  }
  private pins(f: Frame, boxes: Box[]) {
    const { ctx } = this,
      age = f.side.age
    const shown = this.layer.pins.flatMap((p) => {
      const s = f.project(...p.at),
        out =
          !s.front ||
          s.x < -20 ||
          s.y < -20 ||
          s.x > f.stage.w + 20 ||
          s.y > f.stage.h + 20,
        big = p.kind === 'here'
      const r = big
        ? 6
        : p.kind === 'stop' || p.kind === 'event'
          ? 4.5
          : p.kind === 'capital'
            ? 3.4
            : 2.4
      return out ? [] : [{ ...p, s, big, r }]
    })
    for (const { s, big, r, kind } of shown) {
      ctx.beginPath()
      ctx.arc(s.x, s.y, r + 1.8, 0, 7)
      ctx.fillStyle = css(rgb(age.land))
      ctx.fill()
      ctx.beginPath()
      ctx.arc(s.x, s.y, r, 0, 7)
      ctx.fillStyle = css(rgb(big || kind === 'event' ? age.mark : age.line))
      ctx.fill()
      if (big) {
        ctx.beginPath()
        ctx.arc(s.x, s.y, 13, 0, 7)
        ctx.strokeStyle = css(rgb(age.mark))
        ctx.lineWidth = 2
        ctx.stroke()
      }
    }
    // Every dot is taken before a word is set, so none lands on a word.
    if (this.labelled(f))
      for (const { s, r } of shown)
        boxes.push([s.x - r - 1, s.y - r - 1, s.x + r + 1, s.y + r + 1])
    return shown
  }
  private labelled(f: Frame) {
    return this.layer.pins.length < 40 || f.view.zoom > 2.2
  }
  private title(
    f: Frame,
    boxes: Box[],
    shown: (Pin & { s: { x: number; y: number }; big: boolean; r: number })[],
  ) {
    if (!this.labelled(f)) return
    const { ctx } = this,
      age = f.side.age,
      [left, top, right, bottom] = this.room(f)
    for (const { s, big, r, label, kind, quiet } of shown) {
      if (!label || quiet) continue
      const size = big ? 15 : kind === 'event' ? 13 : 12
      ctx.font = `${big ? 700 : kind === 'event' ? 660 : 560} ${size}px ${FACE}`
      const wide = ctx.measureText(label).width,
        side = r + (big ? 12 : 5),
        drop = side + size * 0.55,
        spots: [number, number][] = [
          [s.x + side, s.y],
          [s.x - side - wide, s.y],
          [s.x - wide / 2, s.y - drop],
          [s.x - wide / 2, s.y + drop],
        ]
      const box = ([x, y]: [number, number]): Box => [
          x - 2,
          y - size * 0.6,
          x + wide + 2,
          y + size * 0.6,
        ],
        // Never under a bar or a panel that stands over the map.
        inside = ([x, y]: [number, number]) =>
          x > left &&
          x + wide < right &&
          y - size * 0.6 > top - 10 &&
          y + size * 0.6 < bottom + 10,
        // The place someone chose is named even across another name, but not
        // across the words of the page.
        spot =
          spots.find((o) => inside(o) && this.free(boxes, box(o))) ??
          (big
            ? spots.find(
                (o) => inside(o) && this.free(this.covers.loose, box(o)),
              )
            : undefined)
      if (!spot) continue
      const [x, y] = spot
      boxes.push(box(spot))
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = css(rgb(age.land), 0.85)
      ctx.lineWidth = 3.4
      ctx.strokeText(label, x, y)
      ctx.fillStyle = css(rgb(age.line))
      ctx.fillText(label, x, y)
    }
  }
  private chain(f: Frame) {
    const { ctx } = this,
      { chain, chainTo } = this.layer,
      age = f.side.age
    if (chain.length < 2) return
    ctx.lineCap = 'round'
    chain.slice(1).forEach((to, i) => {
      const from = chain[i],
        d = distance(from, to),
        steps = Math.max(8, Math.ceil(d * 40)),
        lift = Math.min(0.22, d * 0.16),
        reach = Math.min(1, Math.max(0, chainTo - i)),
        // The line comes down to the ground towards the edge of the globe.
        // So it goes behind the globe and never ends in the air beside it.
        point = (t: number) => {
          const at = between(from, to, t),
            ground = f.project(...at),
            arc = lift * 4 * t * (1 - t),
            most = ground.face ** 2 / 2
          return ground.front
            ? f.project(...at, (arc * most) / (arc + most))
            : ground
        },
        // Exactly where the line goes behind the globe or comes back.
        edge = (seen: number, gone: number) => {
          for (let n = 0; n < 7; n++) {
            const t = (seen + gone) / 2
            if (point(t).front) seen = t
            else gone = t
          }
          return point(seen)
        }
      const trace = (end: number) => {
        ctx.beginPath()
        let pen = false,
          was = 0
        for (let k = 0; k <= Math.ceil(steps * end); k++) {
          const t = Math.min(end, k / steps),
            s = point(t)
          if (s.front !== pen && k) {
            const e = s.front ? edge(t, was) : edge(was, t)
            if (pen) ctx.lineTo(e.x, e.y)
            else ctx.moveTo(e.x, e.y)
          } else if (s.front && !k) ctx.moveTo(s.x, s.y)
          if (s.front) ctx.lineTo(s.x, s.y)
          pen = s.front
          was = t
        }
      }
      trace(1)
      ctx.setLineDash([1, 7])
      ctx.strokeStyle = css(rgb(age.land), 0.9)
      ctx.lineWidth = 2.4
      ctx.stroke()
      ctx.setLineDash([])
      if (reach > 0) {
        trace(reach)
        ctx.strokeStyle = css(rgb(age.land), 0.95)
        ctx.lineWidth = 6
        ctx.stroke()
        ctx.strokeStyle = css(rgb(age.mark))
        ctx.lineWidth = 3
        ctx.stroke()
      }
    })
  }
  private lines(f: Frame) {
    const { ctx } = this
    if (!this.layer.lines.length) return
    ctx.strokeStyle = css(rgb(f.side.age.mark), 0.9)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.lineWidth = Math.min(2.4, 0.7 + f.view.zoom * 0.28)
    ctx.beginPath()
    for (const l of this.layer.lines) {
      if (
        Math.abs(wrap(l.points[0][0] - f.view.lon)) > 100 &&
        f.view.flat < 0.5
      )
        continue
      let pen = false
      for (const p of l.points) {
        const s = f.project(p[0], p[1])
        if (!s.front) pen = false
        else {
          if (pen) ctx.lineTo(s.x, s.y)
          else ctx.moveTo(s.x, s.y)
          pen = true
        }
      }
    }
    ctx.stroke()
  }
}
