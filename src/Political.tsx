import { useLayoutEffect, useRef, useState } from 'react'
import type { Frame } from './camera'
import { wrap } from './camera'
import type { Snapshot, Territory } from './data/political'
import { nameOf, guides } from './data/names'

// Use the full source names in the list and on selection.
const shortLabels: Record<string, string> = {
  'Early Dynastic Period of Egypt': 'Early Egypt',
  'Old Kingdom of Egypt': 'Old Kingdom',
  'New Kingdom of Egypt': 'New Kingdom',
  'Twenty-first Dynasty of Egypt': 'Egypt',
  'Sumerian City-States': 'Sumer',
  'Indus Valley Civilization': 'Indus',
  'Minoan civilization': 'Minoan Crete',
  'Mycenaean Greece': 'Mycenae',
}
// Separate tinted survey areas from the golden relief without changing
// outline geometry or widening a territory's hit target.
const surveyPalette = [
  '#bf6a45',
  '#33827b',
  '#c49a43',
  '#859848',
  '#b56062',
  '#5386ae',
  '#96749b',
  '#967545',
]
const palette = [
  '#be7548',
  '#709585',
  '#bf9959',
  '#879758',
  '#b97768',
  '#6f8fa3',
  '#9480a0',
  '#b19f70',
]
import { outline } from './paths'
type Props = {
  compact?: boolean
  colors?: Map<string, string>
  opacity?: number
  occupiedMarkers: number[][]
  snapshot: Snapshot
  f: Frame
  w: number
  h: number
  selected?: Territory
  names: boolean
  onFailure: () => void
}
import { memo } from 'react'
function Political({
  compact,
  colors,
  opacity,
  snapshot,
  occupiedMarkers,
  f,
  w,
  h,
  selected,
  names,
  onFailure,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)
  useLayoutEffect(() => {
    if (failed) return
    try {
      const canvas = ref.current!,
        ctx = canvas.getContext('2d')
      if (!ctx) throw Error()
      const d = Math.min(2, window.devicePixelRatio)
      const width = compact ? w : w + Math.min(380, window.innerWidth - w)
      if (
        canvas.width !== Math.round(width * d) ||
        canvas.height !== Math.round(h * d)
      ) {
        canvas.width = Math.round(width * d)
        canvas.height = Math.round(h * d)
        canvas.style.width = width + 'px'
      }
      ctx.resetTransform()
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const early = snapshot.source === 'clio' || snapshot.source === 'awmc'
      const survey = snapshot.source === 'clio'
      const sx = f.width / 360,
        sy = f.height / 180
      const top = h / 2 + f.lat * sy,
        left = w / 2 - f.lon * sx
      let missing: CanvasPattern | undefined
      if (colors) {
        const hatch = document.createElement('canvas')
        hatch.width = hatch.height = 8
        const pen = hatch.getContext('2d')!
        pen.fillStyle = '#e6e2d5'
        pen.fillRect(0, 0, 8, 8)
        pen.strokeStyle = '#988e7b'
        pen.moveTo(0, 8)
        pen.lineTo(8, 0)
        pen.stroke()
        missing = ctx.createPattern(hatch, 'repeat')!
        missing.setTransform(new DOMMatrix().scale(1 / sx, 1 / sy))
      }
      ctx.lineJoin = 'round'
      for (const shift of [-f.width, 0, f.width]) {
        const x = left + shift
        if (x + 180 * sx < 0 || x - 180 * sx > width) continue
        ctx.setTransform(d * sx, 0, 0, -d * sy, d * x, d * top)
        for (const r of selected
          ? [...snapshot.rows, selected]
          : snapshot.rows) {
          const [lo, la, hi, ha] = r.bounds
          if (
            hi * sx + x < 0 ||
            lo * sx + x > width ||
            top - ha * sy > h ||
            top - la * sy < 0
          )
            continue
          const active = r === selected
          const shape = outline(r)
          const composite = [
            'Group of settlements',
            'Cultural extent',
          ].includes(r.external?.type ?? '')
          const inks = early ? surveyPalette : palette
          ctx.fillStyle = active
            ? '#f5c267bc'
            : inks[(r.gwcode * 13) % inks.length] +
              (composite ? 'c8' : early ? 'e6' : r.b_def ? 'ac' : '68')
          if (colors && missing) {
            ctx.globalAlpha = opacity ?? 0.85
            ctx.fillStyle = colors.get(r.external!.key) ?? missing
          }
          ctx.fill(shape, 'evenodd')
          ctx.globalAlpha = 1
          if (early) {
            // A pale keyline separates the broken ink from dark terrain.
            ctx.setLineDash([])
            ctx.strokeStyle = active ? '#fff9df' : '#fff1c9be'
            ctx.lineWidth = (active ? 4 : 2.3) / sx
            ctx.stroke(shape)
          }
          ctx.lineWidth =
            (active
              ? 1.55 + f.zoom * 0.12
              : early
                ? Math.min(1.45, 0.92 + 0.1 * f.zoom)
                : Math.min(1.08, 0.38 + 0.13 * f.zoom)) / sx
          ctx.strokeStyle = active ? '#55210d' : early ? '#332918' : '#403123df'
          ctx.setLineDash(
            active || r.b_def
              ? []
              : composite
                ? [1 / sx, 2 / sx]
                : [4 / sx, 2 / sx],
          )
          ctx.stroke(shape)
        }
      }
      ctx.setTransform(d, 0, 0, d, 0, 0)
      ctx.setLineDash([])
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const sparse =
        snapshot.source === 'clio' &&
        Number(snapshot.date) <= -1000 &&
        f.zoom >= 1.7
      const occupied: number[][] = []
      for (const r of [...snapshot.rows].sort((a, b) =>
        a === selected ? -1 : b === selected ? 1 : b.area - a.area,
      )) {
        const active = r === selected
        const size = Math.sqrt(r.area) * sx
        const leader =
          (active && early && size < 70) ||
          (!active &&
            (sparse || (survey && size < 30 && size >= 7 && f.zoom >= 2)))
        if (
          !active &&
          ((r.status !== 'independent' && !r.external && !guides[r.gwcode]) ||
            !names ||
            (!leader && size < (survey ? 30 : 32)))
        )
          continue
        const x = w / 2 + wrap(r.center[0] - f.lon) * sx,
          y =
            top -
            r.center[1] * sy +
            (leader ? (r.country_name === 'Elam' ? 23 : -21) : 0)
        ctx.font = active
          ? 'bold 15px Georgia'
          : snapshot.source === 'clio'
            ? compact
              ? 'bold 13px Georgia'
              : 'bold 14px Georgia'
            : '14px Georgia'
        const name = nameOf(r, parseInt(snapshot.date))
        const text =
          leader && !active
            ? (shortLabels[name] ?? name.replace(/ Dynasty$/, ''))
            : (active ? '◆ ' : '') +
              (snapshot.source === 'clio' && !active && f.zoom < 4
                ? name.replace(/ (Empire|Dynasty|Kingdom)$/, '')
                : name)
        const half = ctx.measureText(text).width / 2 + 5
        if (
          !active &&
          !sparse &&
          (leader ? half > 65 : half > size * (survey ? 1.12 : 0.86))
        )
          continue
        if (
          x < half ||
          x > w - half ||
          y < 12 ||
          y > h - 12 ||
          occupiedMarkers.some(
            ([a, b, c]) => Math.abs(x - a) < half + c && Math.abs(y - b) < 32,
          ) ||
          (!active &&
            ((!compact &&
              y < (window.innerWidth <= 1080 ? 133 : 82) &&
              Math.abs(x - w / 2) < 170 + half) ||
              (compact
                ? (y < 55 && x < 215 + half) || (y < 100 && x > w - 56 - half)
                : x < 74 + half && y < 282) ||
              occupied.some(
                ([a, b, c]) =>
                  Math.abs(x - a) < half + c && Math.abs(y - b) < 21,
              )))
        )
          continue
        occupied.push([x, y, half])
        if (leader) {
          const anchor = top - r.center[1] * sy
          ctx.beginPath()
          ctx.moveTo(x, anchor)
          ctx.lineTo(x, y)
          ctx.lineWidth = 2.6
          ctx.strokeStyle = '#fff2d9'
          ctx.stroke()
          ctx.lineWidth = 1.2
          ctx.strokeStyle = '#412c18'
          ctx.stroke()
          ctx.beginPath()
          ctx.arc(x, anchor, 2.6, 0, Math.PI * 2)
          ctx.fillStyle = active ? '#8c3413' : '#412c18'
          ctx.fill()
          ctx.strokeStyle = '#fff2d9'
          ctx.stroke()
        }
        ctx.strokeStyle = '#fff7df'
        ctx.lineWidth = early ? 3.8 : 3.2
        ctx.strokeText(text, x, y)
        ctx.fillStyle = active ? '#722a0d' : '#221e16'
        ctx.fillText(text, x, y)
      }
    } catch {
      setFailed(true)
      onFailure()
    }
  }, [
    colors,
    opacity,
    snapshot,
    f,
    w,
    h,
    selected,
    names,
    compact,
    failed,
    onFailure,
    occupiedMarkers,
  ])
  return failed ? (
    <div className="status" role="alert">
      Political map failed. Reload to retry.
    </div>
  ) : (
    <canvas aria-hidden ref={ref} className="political" />
  )
}

// A change to search or the sheet alone does not invalidate the canvas.
export default memo(
  Political,
  (a, b) =>
    a.compact === b.compact &&
    a.colors === b.colors &&
    a.opacity === b.opacity &&
    a.snapshot === b.snapshot &&
    a.selected === b.selected &&
    a.names === b.names &&
    a.w === b.w &&
    a.h === b.h &&
    a.f.lat === b.f.lat &&
    a.f.lon === b.f.lon &&
    a.f.width === b.f.width &&
    a.f.height === b.f.height &&
    a.f.zoom === b.f.zoom &&
    a.occupiedMarkers.length === b.occupiedMarkers.length &&
    a.occupiedMarkers.every((r, i) =>
      r.every((v, j) => v === b.occupiedMarkers[i][j]),
    ),
)
