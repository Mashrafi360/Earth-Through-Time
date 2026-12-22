// Lettering, pins and routes, drawn on a flat canvas above the planet.
import type { Frame, Planet } from './engine'
import type { Place } from './geometry'
import { between, distance, wrap } from './camera'
import { css, rgb, type RGB } from './color'

export type Pin = {
  id: string
  at: [number, number]
  label?: string
  kind?: 'city' | 'capital' | 'stop' | 'here'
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

// Dark paint takes light lettering.
const dark = (c?: RGB | null) =>
  !!c && 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] < 0.42
export class Overlay {
  layer: Layer = { ...empty }
  name: (p: Place, year: number) => string = (p) => p.country_name
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private planet: Planet
  private ratio = 1
  private widths = new Map<string, number[]>()
  private alpha = new Map<string, number>()
  private seats = new Map<string, number>()
  private stop: () => void
  private last?: Frame
  constructor(canvas: HTMLCanvasElement, planet: Planet) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.planet = planet
    this.stop = planet.on((f) => this.draw(f))
    void document.fonts?.ready.then(() => {
      this.widths.clear()
      this.redraw()
    })
  }
  set(layer: Partial<Layer>) {
    this.layer = { ...this.layer, ...layer }
    this.planet.wake()
  }
  destroy() {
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
        this.paint({ ...f, side })
        ctx.restore()
      })
    } else this.paint(f)
  }
  private paint(f: Frame) {
    const boxes: Box[] = []
    this.lines(f)
    this.chain(f)
    this.pins(f, boxes)
    if (this.layer.names) this.names(f, boxes)
  }
  private free(boxes: Box[], b: Box) {
    return boxes.every(
      (o) => b[0] > o[2] || b[2] < o[0] || b[1] > o[3] || b[3] < o[1],
    )
  }
  private names(f: Frame, boxes: Box[]) {
    const g = f.side.geometry
    if (!g) return
    const age = f.side.age,
      seen = new Set<string>()
    for (const p of g.places.toSorted((a, b) => b.area - a.area)) {
      const text = this.name(p, f.side.year),
        key = f.side.year + '/' + p.gwcode,
        way = this.way(f, p)
      if (!way) {
        this.alpha.delete(key)
        continue
      }
      const span = way.long,
        mid = way.at(span / 2)
      if (
        mid.x < -60 ||
        mid.x > f.stage.w + 60 ||
        mid.y < -20 ||
        mid.y > f.stage.h + 20
      )
        continue
      const letters = [...text],
        widths = this.measure(text),
        natural = widths.reduce((n, v) => n + v, 0),
        size = Math.min(
          21,
          Math.max(10.5, (span * 0.8) / (natural + letters.length * 0.12)),
        )
      if (
        size * natural > span * 1.02 ||
        span < 26 ||
        seen.has(text + Math.round(mid.x / 90))
      ) {
        this.alpha.delete(key)
        continue
      }
      const track = Math.min(
          size * 0.75,
          Math.max(
            0,
            (span * 0.72 - size * natural) / Math.max(1, letters.length - 1),
          ),
        ),
        total = size * natural + track * (letters.length - 1)
      // A name keeps its seat while it can, and slides along when a city needs
      // the room.
      const slack = Math.max(0, span - total) / 2,
        seat = this.seats.get(key) ?? 0
      let set: Letter[] | undefined
      for (const shift of [seat, 0, 0.45, -0.45, 0.9, -0.9]) {
        const row = this.row(
            way,
            letters,
            widths,
            size,
            track,
            slack * (1 + shift),
          ),
          taken = this.around(row, size)
        if (!taken.every((b) => this.free(boxes, b))) continue
        boxes.push(...taken)
        this.seats.set(key, shift)
        set = row
        break
      }
      if (!set) {
        this.alpha.delete(key)
        continue
      }
      seen.add(text + Math.round(mid.x / 90))
      const old = this.alpha.get(key) ?? 0,
        now = Math.min(1, old + 0.12)
      this.alpha.set(key, now)
      if (now < 1) this.planet.wake()
      this.letter(
        set,
        size,
        dark(f.ink?.get(p.gwcode))
          ? [age.land, age.line]
          : [age.line, age.land],
        now,
      )
    }
    if (this.alpha.size > 900) this.alpha.clear()
    if (this.seats.size > 900) this.seats.clear()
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
  // The stretch of a place where its name can be read. It leaves out ground that
  // turns away at the edge of the globe or runs too steeply near a pole.
  private way(f: Frame, p: Place) {
    const [w, e] = p.run,
      lat = p.center[1],
      n = Math.min(60, Math.max(4, Math.ceil((e - w) / 3))),
      spots = Array.from({ length: n + 1 }, (_, i) =>
        f.project(w + ((e - w) * i) / n, lat),
      ),
      gap = (i: number) =>
        Math.hypot(spots[i + 1].x - spots[i].x, spots[i + 1].y - spots[i].y),
      // Anything above 1 reads well.
      clear = spots.map((s, i) => {
        const a = Math.max(0, i - 1),
          b = Math.min(n, i + 1)
        if (!s.front) return 0
        // The flat map is cut at its edges.
        for (let k = a; k < b; k++) if (gap(k) > f.stage.w * 0.4) return 0
        const x = spots[b].x - spots[a].x,
          y = spots[b].y - spots[a].y
        return Math.min(s.face / 0.34, x / (Math.hypot(x, y) || 1) / 0.3)
      })
    let best: [number, number] | undefined,
      long = 0
    for (let i = 0; i <= n; i++) {
      if (clear[i] < 1) continue
      const from = i
      let sum = 0
      while (i < n && clear[i + 1] >= 1) sum += gap(i++)
      if (sum > long) {
        long = sum
        best = [from, i]
      }
    }
    if (!best) return
    const [from, to] = best,
      line: { x: number; y: number }[] = spots.slice(from, to + 1),
      // Reach part of the way to the next point, so names glide as it turns.
      reach = (i: number, k: number) => {
        const t = (clear[i] - 1) / (clear[i] - clear[k])
        return {
          x: spots[i].x + (spots[k].x - spots[i].x) * t,
          y: spots[i].y + (spots[k].y - spots[i].y) * t,
        }
      }
    if (from > 0 && spots[from - 1].front) line.unshift(reach(from, from - 1))
    if (to < n && spots[to + 1].front) line.push(reach(to, to + 1))
    const sums = [0]
    for (let i = 1; i < line.length; i++)
      sums.push(
        sums[i - 1] +
          Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y),
      )
    return {
      long: sums.at(-1)!,
      at: (d: number) => {
        let i = 1
        while (i < line.length - 1 && sums[i] < d) i++
        const a = line[i - 1],
          b = line[i],
          t = (d - sums[i - 1]) / (sums[i] - sums[i - 1] || 1)
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
      },
    }
  }
  private letter(
    set: Letter[],
    size: number,
    [ink, halo]: string[],
    alpha: number,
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
          ctx.strokeStyle = css(rgb(halo), 0.5 * alpha)
          ctx.lineWidth = 2.6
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
    const labelled = this.layer.pins.length < 40 || f.view.zoom > 2.2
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
        : p.kind === 'stop'
          ? 4.5
          : p.kind === 'capital'
            ? 3.4
            : 2.4
      return out ? [] : [{ ...p, s, big, r }]
    })
    for (const { s, big, r } of shown) {
      ctx.beginPath()
      ctx.arc(s.x, s.y, r + 1.8, 0, 7)
      ctx.fillStyle = css(rgb(age.land))
      ctx.fill()
      ctx.beginPath()
      ctx.arc(s.x, s.y, r, 0, 7)
      ctx.fillStyle = css(rgb(big ? age.mark : age.line))
      ctx.fill()
      if (big) {
        ctx.beginPath()
        ctx.arc(s.x, s.y, 13, 0, 7)
        ctx.strokeStyle = css(rgb(age.mark))
        ctx.lineWidth = 2
        ctx.stroke()
      }
    }
    if (!labelled) return
    // Every dot is taken before a word is set, so none lands on a word.
    for (const { s, r } of shown)
      boxes.push([s.x - r - 1, s.y - r - 1, s.x + r + 1, s.y + r + 1])
    for (const { s, big, r, label } of shown) {
      if (!label) continue
      const size = big ? 15 : 12
      ctx.font = `${big ? 700 : 560} ${size}px ${FACE}`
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
        inside = ([x]: [number, number]) => x > 4 && x + wide < f.stage.w - 4,
        spot =
          spots.find((o) => inside(o) && this.free(boxes, box(o))) ??
          (big ? (spots.find(inside) ?? spots[0]) : undefined)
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
        reach = Math.min(1, Math.max(0, chainTo - i))
      const trace = (end: number) => {
        ctx.beginPath()
        let pen = false
        for (let k = 0; k <= steps * end; k++) {
          const t = k / steps,
            [lon, lat] = between(from, to, t),
            s = f.project(lon, lat, lift * 4 * t * (1 - t))
          if (!s.front) pen = false
          else {
            if (pen) ctx.lineTo(s.x, s.y)
            else ctx.moveTo(s.x, s.y)
            pen = true
          }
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
