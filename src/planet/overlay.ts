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
        [w, e] = p.run,
        lat = p.center[1]
      const a = f.project(w, lat),
        b = f.project(e, lat),
        mid = f.project((w + e) / 2, lat)
      if (!mid.front) continue
      if (
        mid.x < -60 ||
        mid.x > f.stage.w + 60 ||
        mid.y < -20 ||
        mid.y > f.stage.h + 20
      )
        continue
      // Width along the parallel, using only the side facing us.
      const span =
        a.front && b.front
          ? Math.hypot(b.x - a.x, b.y - a.y)
          : 2 *
            Math.max(
              a.front ? Math.hypot(mid.x - a.x, mid.y - a.y) : 0,
              b.front ? Math.hypot(b.x - mid.x, b.y - mid.y) : 0,
            )
      const letters = [...text],
        widths = this.measure(text),
        natural = widths.reduce((n, v) => n + v, 0),
        size = Math.min(
          21,
          Math.max(10.5, (span * 0.8) / (natural + letters.length * 0.12)),
        )
      const key = f.side.year + '/' + p.gwcode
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
        total = size * natural + track * (letters.length - 1),
        box: Box = [
          mid.x - total / 2 - 3,
          mid.y - size * 0.62,
          mid.x + total / 2 + 3,
          mid.y + size * 0.62,
        ]
      if (!this.free(boxes, box)) continue
      boxes.push(box)
      seen.add(text + Math.round(mid.x / 90))
      const old = this.alpha.get(key) ?? 0,
        now = Math.min(1, old + 0.12)
      this.alpha.set(key, now)
      if (now < 1) this.planet.wake()
      this.arc(
        f,
        letters,
        widths,
        size,
        track,
        total,
        [(w + e) / 2, lat],
        dark(f.ink?.get(p.gwcode))
          ? [age.land, age.line]
          : [age.line, age.land],
        now,
      )
    }
    if (this.alpha.size > 900) this.alpha.clear()
  }
  // Set each letter on its own spot of the parallel, so words wrap the globe.
  private arc(
    f: Frame,
    letters: string[],
    widths: number[],
    size: number,
    track: number,
    total: number,
    [lon, lat]: number[],
    [ink, halo]: string[],
    alpha: number,
  ) {
    const { ctx } = this,
      unit = f.project(lon + 0.5, lat),
      back = f.project(lon - 0.5, lat),
      per = Math.hypot(unit.x - back.x, unit.y - back.y) || 1
    ctx.font = `640 ${size.toFixed(1)}px ${FACE}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    let at = -total / 2
    const set = letters.map((c, i) => {
      const w = widths[i] * size,
        d = (at + w / 2) / per
      at += w + track
      const s = f.project(lon + d, lat),
        t = f.project(lon + d + 0.3, lat)
      return { c, s, r: Math.atan2(t.y - s.y, t.x - s.x) }
    })
    for (const stroke of [true, false])
      for (const { c, s, r } of set) {
        if (!s.front) continue
        ctx.setTransform(
          this.ratio,
          0,
          0,
          this.ratio,
          s.x * this.ratio,
          s.y * this.ratio,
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
    for (const p of this.layer.pins) {
      const s = f.project(...p.at)
      if (
        !s.front ||
        s.x < -20 ||
        s.y < -20 ||
        s.x > f.stage.w + 20 ||
        s.y > f.stage.h + 20
      )
        continue
      const big = p.kind === 'here',
        r = big ? 6 : p.kind === 'stop' ? 4.5 : p.kind === 'capital' ? 3.4 : 2.4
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
      if (!p.label || !labelled) continue
      const size = big ? 15 : 12
      ctx.font = `${big ? 700 : 560} ${size}px ${FACE}`
      const wide = ctx.measureText(p.label).width,
        left = s.x + wide + 24 > f.stage.w,
        x = left ? s.x - r - 8 - wide : s.x + r + (big ? 12 : 5),
        box: Box = [x - 2, s.y - size * 0.7, x + wide + 2, s.y + size * 0.7]
      if (!this.free(boxes, box) && !big) continue
      boxes.push(box)
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = css(rgb(age.land), 0.85)
      ctx.lineWidth = 3.4
      ctx.strokeText(p.label, x, s.y)
      ctx.fillStyle = css(rgb(age.line))
      ctx.fillText(p.label, x, s.y)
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
