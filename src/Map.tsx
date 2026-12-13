import { Collection } from './visual'
import { lazy, Suspense } from 'react'
import { Catalog } from './layers/Catalog'
const Theme = lazy(() => import('./layers/Layer'))
import { caption } from './library/extra'
import { ancient, clio, MODERN, regional, settlementYears } from './dates'
import type { City } from './library/records'
import { pick } from './paths'
import Political from './Political'
import type { AtlasState } from './useAtlas'
import type { Navigate } from './Timeline'
import { useLayoutEffect, useState, useRef } from 'react'
import type { PointerEvent, KeyboardEvent } from 'react'
import {
  Plus,
  Minus,
  Globe2,
  Layers,
  Maximize,
  Minimize,
  Info,
  X,
  PanelRightOpen,
} from 'lucide-react'
import { places, type Place } from './places'
import { project, home, move, clamp, wrap, type Camera } from './camera'
import { Compass } from './Compass'
type Marker = City & { id: string }
type Props = {
  theme: string
  switchTheme: (value: string) => void
  pause: () => void
  observations: Marker[]
  city?: Marker
  showCities: boolean
  toggleCities: () => void
  visit: (i: string, n: number) => void

  atlas: AtlasState
  go: Navigate
  onFailure: () => void
  revision: number
  selected?: Place
  onSelect: (place?: Place) => void
  open: boolean
  toggle: () => void
  source: () => void
  focus: boolean
  onFocus: () => void
}
export default function MapView({
  theme,
  switchTheme,
  pause,
  atlas,
  observations,
  city,
  showCities,
  toggleCities,
  visit,
  go,
  onFailure,
  revision,
  selected,
  onSelect,
  open,
  toggle,
  source,
  focus,
  onFocus,
}: Props) {
  const hit = useRef<((x: number, y: number) => void) | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [matches, setMatches] = useState('')
  const [last, setLast] = useState(revision)
  const [camera, setCamera] = useState<Camera>()
  if (last !== revision) {
    setLast(revision)
    setMatches('')
    if (!theme || city) setCamera(undefined)
  }
  const [fit, setFit] = useState(false)
  function reset() {
    setFit(true)
    setCamera(home)
    if (theme) return
    if (atlas.requested) go(atlas.requested)
    else onSelect()
  }
  const [opacity, shade] = useState(83)
  const [layers, setLayers] = useState(false)
  const [grid, setGrid] = useState(true)
  const [names, setNames] = useState(true)
  const [oceans, setOceans] = useState(true)
  const [overviewError, setOverviewError] = useState(false)
  const [status, setStatus] = useState('loading')
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const [drag, setDrag] = useState(false)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height }),
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])
  const { w, h } = size
  const base = project(home, w, h).base || 1
  const [labels, setLabels] = useState(true)
  const [hd, setHd] = useState(false)
  const origin = useRef<number[]>([])
  const labelTarget = useRef<Place | undefined>(undefined)

  const unitSelected = atlas.territory
  const box = unitSelected?.bounds
  const roman = ancient.includes(atlas.year ?? 0)
  const early = clio.includes(atlas.year ?? 0)
  const europe = regional.includes(atlas.year ?? 0)
  const fill = clamp((h * 1.7) / base, 1, 6)
  // Frame the dated observations. No boundary is inferred from their positions.
  const sites =
    settlementYears.includes(atlas.requested ?? 0) &&
    observations.length &&
    !early
  // Frame the Nile through the Indus together, leaving room for the open index.
  const rivers = (atlas.year ?? 0) <= -2500
  const initial = city
    ? { lon: city.point[0], lat: city.point[1], zoom: 6 }
    : unitSelected && box
      ? {
          lon: unitSelected.center[0],
          lat: unitSelected.center[1],
          zoom: clamp(
            Math.min(
              (w * 265) / (box[2] - box[0]),
              (h * 220) / (box[3] - box[1]),
            ) / base,
            1.35,
            6,
          ),
        }
      : selected
        ? {
            ...selected,
            zoom: clamp(
              Math.min(w * 300, h * 280) / base / selected.span,
              1.3,
              5,
            ),
          }
        : fit
          ? home
          : sites
            ? {
                lon:
                  observations.reduce((s, c) => s + c.point[0], 0) /
                  observations.length,
                lat:
                  observations.reduce((s, c) => s + c.point[1], 0) /
                  observations.length,
                zoom: 6,
              }
            : roman
              ? { lon: 17, lat: 39, zoom: Math.min(4, (w * 5) / base) }
              : early
                ? {
                    lon: rivers ? (w > 760 ? 59 : 49) : 52,
                    lat: rivers ? 30 : 28,
                    zoom: rivers
                      ? clamp((w * 5.25) / base, 1, 6)
                      : clamp(Math.max(w * 2, h * 1.7) / base, 1, 4),
                  }
                : europe
                  ? { lon: 9, lat: 48, zoom: Math.min(6, (w * 5) / base) }
                  : { ...home, zoom: fill, lat: 0, lon: fill > 1 ? 20 : 0 }
  const f = project(camera ?? initial, w, h)
  const plate = h - f.height > 230 && !unitSelected && !city
  const markers: (Marker & { x: number; y: number; half: number })[] = []
  for (const c of [...observations].sort((a, b) =>
    a === city ? -1 : b === city ? 1 : Number(b.capital) - Number(a.capital),
  )) {
    const x = w / 2 + (wrap(c.point[0] - f.lon) * f.width) / 360,
      y = h / 2 + ((f.lat - c.point[1]) * f.height) / 180
    const half = c.name.length * 4 + 14
    if (
      c !== city &&
      ((!c.capital && f.width < 1800 && c.source === 'ne') ||
        x < half ||
        x > w - half ||
        y < 65 ||
        y > h - 46 ||
        (window.innerWidth <= 1080 && y < 133) ||
        (x < 80 + half && y < 285) ||
        markers.some(
          (m) =>
            Math.abs(m.x - x) < m.half + half + 8 && Math.abs(m.y - y) < 58,
        ))
    )
      continue
    if (x > 0 && x < w && y > 0 && y < h) markers.push({ ...c, x, y, half })
  }
  const scale = (s: number) => setCamera(move(f, 0, 0, s))
  const key = (e: KeyboardEvent) => {
    const step: Record<string, number[]> = {
      ArrowLeft: [65, 0],
      ArrowRight: [-65, 0],
      ArrowUp: [0, 65],
      ArrowDown: [0, -65],
    }
    if (step[e.key]) setCamera(move(f, step[e.key][0], step[e.key][1]))
    else if (['+', '='].includes(e.key)) scale(1.35)
    else if (e.key === '-') scale(1 / 1.35)
    else if (e.key === 'Home') {
      reset()
    } else return
    e.preventDefault()
  }
  function pan(e: PointerEvent) {
    const pts = pointers.current
    const old = pts.get(e.pointerId)
    if (!old) return
    const other = Array.from(pts.entries()).find(
      ([id]) => id !== e.pointerId,
    )?.[1]
    const x = e.clientX,
      y = e.clientY
    const rect = ref.current!.getBoundingClientRect()
    if (other) {
      const ratio =
        Math.hypot(x - other.x, y - other.y) /
        Math.max(1, Math.hypot(old.x - other.x, old.y - other.y))
      setCamera(
        move(
          f,
          0,
          0,
          ratio,
          other.x - rect.x - w / 2,
          other.y - rect.y - h / 2,
        ),
      )
    } else setCamera(move(f, x - old.x, y - old.y))
    pts.set(e.pointerId, { x, y })
  }
  function end(e: PointerEvent) {
    if (
      e.type === 'pointerup' &&
      pointers.current.size === 1 &&
      Math.hypot(e.clientX - origin.current[0], e.clientY - origin.current[1]) <
        5
    ) {
      if (theme) {
        const r = e.currentTarget.getBoundingClientRect()
        hit.current?.(e.clientX - r.left, e.clientY - r.top)
      } else if (labelTarget.current) onSelect(labelTarget.current)
      else if (atlas.snapshot) {
        const rect = e.currentTarget.getBoundingClientRect()
        const hits = pick(
          atlas.snapshot,
          wrap(f.lon + ((e.clientX - rect.x - w / 2) * 360) / f.width),
          f.lat - ((e.clientY - rect.y - h / 2) * 180) / f.height,
        )
        if (hits.length === 1) {
          setMatches('')
          go(atlas.requested, hits[0].gwcode)
        } else
          setMatches(
            hits.length
              ? 'Multiple records here. Choose in index: ' +
                  hits.map((r) => r.country_name).join(', ')
              : 'No mapped record here.',
          )
      }
    }
    pointers.current.delete(e.pointerId)
    if (!pointers.current.size) setDrag(false)
  }
  const unit = f.width / 12
  return (
    <>
      {theme && w > 0 && (
        <Suspense fallback={<div className="status">Opening layer…</div>}>
          <Theme
            key={theme + '-' + atlas.requested}
            id={theme}
            cities={showCities}
            opacity={opacity}
            shade={shade}
            markers={markers.map((m) => [m.x, m.y + 10, m.half])}
            set={switchTheme}
            host={ref}
            hit={hit}
            w={w}
            h={h}
            f={f}
            requested={atlas.requested}
            go={go}
            names={labels}
            menu={layers}
            pause={pause}
            zoom={(v) =>
              setCamera({
                lon: v.p[0],
                lat: v.p[1],
                zoom: Math.max(f.zoom, 3.2),
              })
            }
          />
        </Suspense>
      )}
      <div
        data-fitted={plate}
        data-selected={!!unitSelected || !!city}
        className={'viewport ' + (open ? 'narrow' : '')}
        ref={ref}
        role="region"
        aria-label="Atlas map on modern relief. Arrow keys pan, plus and minus zoom, Home resets. Use the geographic index for places."
        tabIndex={0}
        onKeyDown={key}
        onPointerDown={(e) => {
          if (
            e.button !== 0 ||
            (e.target as HTMLElement).closest('.immerse,.marker')
          )
            return
          labelTarget.current = places.find(
            (p) =>
              p.name ===
              (e.target as HTMLElement).closest('.label')?.textContent,
          )
          origin.current = pointers.current.size ? [] : [e.clientX, e.clientY]
          e.currentTarget.setPointerCapture(e.pointerId)
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
          setDrag(true)
        }}
        onPointerMove={pan}
        onPointerUp={end}
        onPointerCancel={end}
        onWheel={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          setCamera(
            move(
              f,
              0,
              0,
              Math.exp(-clamp(e.deltaY, -180, 180) * 0.002),
              e.clientX - rect.x - w / 2,
              e.clientY - rect.y - h / 2,
            ),
          )
        }}
      >
        {plate && (
          <>
            <div
              className="plate"
              style={{ bottom: h / 2 + f.height / 2 + 16 }}
            >
              {theme
                ? 'Modern relief'
                : atlas.snapshot
                  ? caption(atlas.year!)
                  : 'Physical world map'}
            </div>
            <div className="caption" style={{ top: h / 2 + f.height / 2 + 12 }}>
              {atlas.snapshot
                ? 'Modern relief · Unshaded land has no record'
                : 'Natural Earth · Modern relief'}
              <br />
              <button className="immerse" onClick={() => scale(h / f.height)}>
                Zoom to fill
              </button>
            </div>
          </>
        )}
        {w > 0 && !(overviewError && status === 'error') && (
          <div
            className={'sheet ' + (drag ? 'drag' : '')}
            style={{
              width: f.width,
              height: f.height,
              left: w / 2 - ((180 + f.lon) * f.width) / 360,
              top: h / 2 - ((90 - f.lat) * f.height) / 180,
            }}
          >
            <div
              className="tiles"
              style={{
                backgroundImage:
                  'url(/' +
                  (status === 'ready'
                    ? hd
                      ? 'relief-hd'
                      : 'earth'
                    : 'overview') +
                  '.webp)',
              }}
            />
            {grid && (
              <div
                className="grid"
                style={{ backgroundSize: unit + 'px ' + f.height / 6 + 'px' }}
              />
            )}
            {places.map((p) => {
              if (
                (atlas.snapshot && f.width < 750) ||
                (p.ocean ? !oceans : !names || atlas.snapshot || theme)
              )
                return null
              const delta = wrap(p.lon - f.lon)
              const x = w / 2 + (delta * f.width) / 360
              const y = h / 2 + ((f.lat - p.lat) * f.height) / 180
              if (w < 900 && y < 130 && Math.abs(x - w / 2) < 160) return null
              const margin = clamp(f.width / 83, 13, 22) * (p.ocean ? 2.6 : 4.3)
              if (
                markers.some(
                  (m) =>
                    Math.abs(x - m.x) < margin + m.half &&
                    Math.abs(y - m.y) < 48,
                ) ||
                x < margin ||
                x > w - margin ||
                y < 28 ||
                y > h - 24 ||
                (x < margin + 68 && y < 275) ||
                (y < 77 && Math.abs(x - w / 2) < margin + 98)
              )
                return null
              return (
                <button
                  key={p.name}
                  tabIndex={-1}
                  className={
                    'label ' +
                    (p.ocean ? 'water ' : '') +
                    (p === selected ? 'chosen' : '')
                  }
                  style={{
                    left: (180 + delta + f.lon) / 3.6 + '%',
                    top: (90 - p.lat) / 1.8 + '%',
                    fontSize: clamp(f.width / 83, 13, 22),
                  }}
                  onClick={(e) => {
                    if (!e.detail) onSelect(p)
                  }}
                >
                  {p.name}
                </button>
              )
            })}
          </div>
        )}
        {atlas.snapshot && w > 0 && (
          <Political
            f={f}
            w={w}
            h={h}
            snapshot={atlas.snapshot}
            selected={unitSelected}
            occupiedMarkers={markers.map((m) => [m.x, m.y + 10, m.half])}
            names={labels}
            onFailure={onFailure}
          />
        )}
        {markers.map((m) => (
          <button
            aria-label={m.name + (m.capital ? ' · Capital' : ' · Settlement')}
            key={m.id}
            className={'marker ' + (m.id === city?.id ? 'picked' : '')}
            style={{ left: m.x, top: m.y }}
            onClick={() => visit(m.id, m.year)}
          >
            <b>{m.capital ? '★' : '●'}</b>
            <span>{m.name}</span>
          </button>
        ))}
      </div>
      {plate &&
        fit &&
        h - f.height > 395 &&
        !theme &&
        !focus &&
        !open &&
        !selected && (
          <div className="worldShelf" style={{ top: (h + f.height) / 2 + 82 }}>
            <Collection mode="shelf" />
          </div>
        )}
      {f.width > 2300 && !hd && (
        <img
          className="preload"
          alt=""
          src="/relief-hd.webp"
          onLoad={() => setHd(true)}
        />
      )}
      {matches && atlas.snapshot && (
        <button className="status" onClick={() => setMatches('')}>
          {matches} ×
        </button>
      )}
      <img
        className="preload"
        alt=""
        src="/overview.webp"
        onError={() => setOverviewError(true)}
      />
      <img
        className="preload"
        alt=""
        src="/earth.webp"
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('error')}
      />
      {status !== 'ready' && (
        <span role="status" className="status">
          {status === 'loading'
            ? 'Loading relief…'
            : overviewError
              ? 'Map unavailable. Reload to retry.'
              : 'Detailed relief unavailable. Showing overview.'}
        </span>
      )}
      <div className="tools">
        <div>
          <button
            title="Zoom in"
            disabled={f.zoom >= 6}
            onClick={() => scale(1.35)}
          >
            <Plus />
          </button>
          <button
            title="Zoom out"
            disabled={f.zoom <= 1}
            onClick={() => scale(1 / 1.35)}
          >
            <Minus />
          </button>
          <button title="Reset world view" onClick={reset}>
            <Globe2 />
          </button>
        </div>
        <div>
          <button
            title="Map layers"
            aria-expanded={layers}
            onClick={() => setLayers(!layers)}
          >
            <Layers />
          </button>
          <button
            title={focus ? 'Exit focus mode' : 'Focus mode'}
            onClick={onFocus}
          >
            {focus ? <Minimize /> : <Maximize />}
          </button>
        </div>
        {layers && (
          <section
            className="layers"
            onKeyDown={(e) => {
              if (e.key === 'Escape') setLayers(false)
            }}
          >
            <button title="Close layers" onClick={() => setLayers(false)}>
              <X />
            </button>
            <h2>Map layers</h2>
            <Catalog
              active={theme}
              choose={(v) => {
                setCamera(camera ?? initial)
                if (v === 'SP.URB.GROW' && !showCities) toggleCities()
                switchTheme(v)
                setLayers(false)
              }}
            />
            {!theme && (
              <>
                <label>
                  <input
                    type="checkbox"
                    checked={atlas.year === MODERN}
                    onChange={() => {
                      go(atlas.year === MODERN ? undefined : MODERN)
                      setLayers(false)
                    }}
                  />
                  Modern borders
                </label>
              </>
            )}
            <label>
              <input
                type="checkbox"
                checked={showCities}
                onChange={toggleCities}
              />
              Cities & capitals
            </label>
            {showCities && <span>★ Capital · ● Settlement</span>}
            {fill > 1 && !plate && (
              <button
                className="link"
                onClick={() => {
                  setCamera({ ...home, zoom: fill })
                  setLayers(false)
                }}
              >
                Zoom to fill
              </button>
            )}
            {theme || atlas.snapshot ? (
              !['events', 'ports', 'plants', 'roads', 'railroads'].includes(
                theme,
              ) && (
                <label>
                  <input
                    type="checkbox"
                    checked={labels}
                    onChange={() => setLabels(!labels)}
                  />
                  Territory names
                </label>
              )
            ) : (
              <label>
                <input
                  type="checkbox"
                  checked={names}
                  onChange={() => setNames(!names)}
                />
                Continents
              </label>
            )}
            <label>
              <input
                type="checkbox"
                checked={oceans}
                onChange={() => setOceans(!oceans)}
              />
              Oceans
            </label>
            <label>
              <input
                type="checkbox"
                checked={grid}
                onChange={() => setGrid(!grid)}
              />
              Coordinate grid
            </label>
            {!theme && (
              <button className="link" onClick={source}>
                Map source & legend
              </button>
            )}
          </section>
        )}
      </div>
      <Compass />
      {!theme && (
        <>
          {!atlas.requested || atlas.year === MODERN ? (
            <button
              className="switchMap"
              onClick={() => go(atlas.requested ? undefined : MODERN)}
            >
              {atlas.requested ? 'Physical map' : 'Political map'}
            </button>
          ) : null}
          <button className="reference" aria-live="polite" onClick={source}>
            <span />
            {atlas.snapshot ? caption(atlas.year!) : 'Modern reference map'}
            <Info size={15} />
          </button>
          {!open && (
            <button
              className="reopen"
              title="Open geographic index"
              onClick={toggle}
            >
              <PanelRightOpen />
            </button>
          )}
        </>
      )}
    </>
  )
}
