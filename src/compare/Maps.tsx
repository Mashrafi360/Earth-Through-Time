import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from 'react'
import {
  Minus,
  Plus,
  Link2,
  Unlink,
  ArrowLeftRight,
  Columns2,
  SplitSquareHorizontal,
} from 'lucide-react'
import { MODERN, parseYear, resolve, timeline } from '../dates'
import { camera, encode, label, type Change, type Options } from './model'
import { move, project, wrap, type Camera } from '../camera'
import { pick } from '../paths'
import { nameOf } from '../data/names'
import { loadMap } from '../useAtlas'
import { caption } from '../library/extra'
import { mapped, url } from '../library/records'
import Political from '../Political'
import { Attribution } from '../HistoryPanel'
import { ExtraSources } from '../library/Panels'
import { getLayer, observation, palette, type Layer } from '../layers/data'
import { number } from '../studies/model'
import { shared, usePack } from './load'
const dates = [...timeline, MODERN]
const modes = [
  'political',
  'relief',
  'SP.POP.TOTL',
  'SP.URB.TOTL.IN.ZS',
  'SP.DYN.LE00.IN',
  'NY.GDP.PCAP.KD',
  'IT.NET.USER.ZS',
  'density',
  'MPD.PC',
  'HIST.POP',
]
const titles = [
  'Political boundaries',
  'Physical relief',
  'Population',
  'Urban share',
  'Life expectancy',
  'GDP per person',
  'Internet use',
  'Population density',
  'Maddison · GDP per person',
  'Population · historical estimates',
]
export function Year({
  value,
  set,
  side,
  stats = false,
}: {
  value: number
  set: (y: number) => void
  side: string
  stats?: boolean
}) {
  const [bad, error] = useState(false)
  function submit(input: HTMLInputElement) {
    const y =
      !stats && /^modern$/i.test(input.value) ? MODERN : parseYear(input.value)
    error(!y)
    if (y) {
      input.value = label(y)
      if (y !== value) set(y)
    }
  }
  return (
    <div className="cpYear">
      <input
        key={value}
        aria-label={side + ' year'}
        list={'years' + side}
        onFocus={(e) => e.target.select()}
        defaultValue={label(value)}
        onBlur={(e) => submit(e.currentTarget)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
        }}
        onChange={(e) => {
          if (
            e.currentTarget.value.endsWith(' CE') ||
            e.currentTarget.value === 'Modern'
          )
            submit(e.currentTarget)
        }}
      />
      <datalist id={'years' + side}>
        {(stats
          ? [1960, 1980, 2000, 2010, 2019, 2020, 2022, 2023, 2024]
          : dates
        ).map((y) => (
          <option key={y} value={label(y)} />
        ))}
      </datalist>
      {bad && <span role="alert">Enter a valid year with BCE or CE.</span>}
    </div>
  )
}
const blank: Layer = {
  features: [],
  source: '',
  credit: '',
  note: '',
  unit: '',
  caption: '',
}
const signal = new AbortController().signal
async function sheet(layer: string, y: number): Promise<Layer> {
  if (layer === 'political')
    return {
      ...blank,
      snapshot: await shared('map' + y, () => loadMap(y, signal)),
      caption: caption(y),
    }
  await shared('map' + MODERN, () => loadMap(MODERN, signal))
  return getLayer(layer, y, signal)
}
type Props = {
  year: number
  cam: Camera
  update: (c: Camera, commit: boolean) => void
  layer?: string
  side?: string
  pin?: number[]
  code?: number
  onPick?: (id: number, c?: Camera) => void
}
export function Pane({
  year,
  cam,
  update,
  layer = 'political',
  side = 'Map',
  pin,
  code,
  onPick,
}: Props) {
  const political = layer === 'political'
  const date = political
    ? resolve(year)
    : layer === 'relief'
      ? undefined
      : observation(layer, year)
  const { data, error, retry } = usePack(date ? layer + date : '', () =>
    sheet(layer, date!),
  )
  const snapshot = data?.snapshot
  const ref = useRef<HTMLDivElement>(null)
  const [{ w, h }, size] = useState({ w: 0, h: 0 })
  const [selected, select] = useState<{ key: string; id: number }>(),
    [failed, fail] = useState(false)
  const key = layer + year
  const chosen = snapshot?.rows.find(
    (r) => r.gwcode === (!onPick && selected?.key === key ? selected.id : code),
  )
  function choose(id: number, c?: Camera) {
    if (onPick) onPick(id, c)
    else {
      select({ key, id })
      if (c) change(c)
    }
  }
  const profile = chosen && political ? mapped(date!, chosen.gwcode) : undefined
  const colors = useMemo(() => {
    if (!data?.cuts) return
    const map = new Map<string, string>()
    for (const r of data.features)
      if (r.value !== undefined)
        map.set(r.id, palette[data.cuts.filter((x) => r.value! >= x).length])
    return map
  }, [data])
  const f = project(cam, w, h)
  const start = useRef<number[]>([])
  const latest = useRef(cam)
  const fingers = useRef(new Map<number, [number, number]>())
  const pinching = useRef(false)
  function change(c: Camera, commit = true) {
    latest.current = c
    update(c, commit)
  }
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([e]) =>
      size({
        w: Math.round(e.contentRect.width),
        h: Math.round(e.contentRect.height),
      }),
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])
  function end(e: PointerEvent<HTMLDivElement>) {
    fingers.current.delete(e.pointerId)
    if (pinching.current) {
      if (!fingers.current.size) {
        change(latest.current)
        start.current = []
        pinching.current = false
      }
      return
    }
    if (!start.current.length) return
    if (
      Math.hypot(e.clientX - start.current[0], e.clientY - start.current[1]) <
        5 &&
      snapshot &&
      e.type === 'pointerup'
    ) {
      const rect = e.currentTarget.getBoundingClientRect()
      const hits = pick(
        snapshot,
        wrap(f.lon + (360 * (e.clientX - rect.left - w / 2)) / f.width),
        f.lat - (180 * (e.clientY - rect.top - h / 2)) / f.height,
      )
      choose(hits[0]?.gwcode ?? -1)
    } else change(latest.current)
    start.current = []
  }
  const note =
    layer === 'relief'
      ? 'Modern physical reference'
      : !date
        ? 'No political record · modern relief'
        : error || failed
          ? 'Map unavailable'
          : !data
            ? 'Loading…'
            : !snapshot
              ? 'No observations · ' + label(date)
              : political
                ? data.caption
                : label(date) + ' · modern areas'
  const value =
    chosen && data?.features.find((a) => a.id === chosen.external?.key)?.value
  return (
    <div className="cpPane">
      <div
        className="cpWindow"
        role="region"
        tabIndex={0}
        aria-label={side + ' map · arrows to pan, plus and minus to zoom'}
        ref={ref}
        onKeyDown={(e) => {
          const actions: Record<string, number[]> = {
            ArrowLeft: [40, 0],
            ArrowRight: [-40, 0],
            ArrowUp: [0, 40],
            ArrowDown: [0, -40],
            '+': [0, 0, 1.3],
            '-': [0, 0, 1 / 1.3],
          }
          if (Object.hasOwn(actions, e.key)) {
            e.preventDefault()
            const [x, y, z] = actions[e.key]
            change(move(f, x, y, z))
          }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          fingers.current.set(e.pointerId, [e.clientX, e.clientY])
          if (fingers.current.size > 1) {
            pinching.current = true
            return
          }
          start.current = [e.clientX, e.clientY, e.clientX, e.clientY]
          latest.current = cam
        }}
        onPointerMove={(e) => {
          const pts = fingers.current
          const v = pts.get(e.pointerId)
          if (!v) return
          pts.set(e.pointerId, [e.clientX, e.clientY])
          if (pinching.current) {
            const other = [...pts].find(([k]) => k !== e.pointerId)?.[1]
            if (other) {
              const dist = (x: number, y: number) =>
                Math.max(1, Math.hypot(x - other[0], y - other[1]))
              change(
                move(
                  project(latest.current, w, h),
                  0,
                  0,
                  dist(e.clientX, e.clientY) / dist(...v),
                ),
                false,
              )
            }
            return
          }
          const a = start.current
          if (!a.length || !e.isPrimary) return
          change(
            move(
              project(latest.current, w, h),
              e.clientX - a[2],
              e.clientY - a[3],
            ),
            false,
          )
          a[2] = e.clientX
          a[3] = e.clientY
        }}
        onPointerUp={end}
        onPointerCancel={end}
      >
        {w > 0 && (
          <>
            <div
              className="cpRelief"
              style={{
                backgroundSize: f.width + 'px ' + f.height + 'px',
                backgroundPosition:
                  w / 2 -
                  f.width * (0.5 + f.lon / 360) +
                  'px ' +
                  (h / 2 - f.height * (0.5 - f.lat / 180)) +
                  'px',
              }}
            />
            {snapshot && (
              <Political
                compact
                colors={colors}
                occupiedMarkers={[]}
                snapshot={snapshot}
                selected={chosen}
                f={f}
                w={w}
                h={h}
                names={f.zoom > 1.7}
                onFailure={() => fail(true)}
              />
            )}
            {pin && (
              <span
                className="cpPin"
                style={{
                  left: w / 2 + (wrap(pin[0] - f.lon) * f.width) / 360,
                  top: h / 2 + ((f.lat - pin[1]) * f.height) / 180,
                }}
              />
            )}
          </>
        )}
      </div>
      <div className="cpZoom">
        <button
          title={side + ' zoom in'}
          disabled={cam.zoom >= 6}
          onClick={() => change(move(f, 0, 0, 1.35))}
        >
          <Plus />
        </button>
        <button
          title={side + ' zoom out'}
          disabled={cam.zoom <= 1}
          onClick={() => change(move(f, 0, 0, 1 / 1.35))}
        >
          <Minus />
        </button>
      </div>
      <div className="cpStamp" role="status">
        {note}
        {chosen && <span className="cpChosen"> · {nameOf(chosen, date!)}</span>}
        {error && <button onClick={retry}>Retry</button>}
      </div>
      {snapshot && (
        <div className="cpPick">
          <select
            aria-label={side + ' territory'}
            value={chosen?.gwcode ?? ''}
            onChange={(e) => {
              const r = snapshot.rows.find((r) => r.gwcode === +e.target.value)
              choose(
                r?.gwcode ?? -1,
                r ? { lon: r.center[0], lat: r.center[1], zoom: 5 } : undefined,
              )
            }}
          >
            <option value="">Find a territory…</option>
            {snapshot.rows.map((r) => (
              <option key={r.gwcode} value={r.gwcode}>
                {nameOf(r, date!)}
              </option>
            ))}
          </select>
          {profile && <a href={url(profile.id)}>Profile →</a>}
          {chosen && (!chosen.b_def || !political) && (
            <span>
              {!chosen.b_def ? 'Flagged border · ' : ''}
              {!political &&
                (value === undefined
                  ? 'No data'
                  : number(value) + ' ' + data?.unit)}
            </span>
          )}
        </div>
      )}
      {data?.cuts && (
        <details>
          <summary>{data.unit} · legend and source</summary>
          <div className="cpScale">
            {palette.map((color, i) => (
              <span key={color}>
                <i style={{ background: color }} />
                {i
                  ? '≥ ' + number(data.cuts![i - 1])
                  : '< ' + number(data.cuts![0])}
              </span>
            ))}
          </div>
          Hatching indicates missing data.{' '}
          <a href={data.source}>{data.credit}</a>
          <p>{data.note}</p>
        </details>
      )}
    </div>
  )
}
export function MapNotes() {
  return (
    <details>
      <summary>
        Modern terrain · CShapes © ETH Zurich CC BY-NC-SA 4.0 · Natural Earth ·
        coverage and credits
      </summary>
      <p>
        Enter BCE or CE years. The label inside each map gives the actual
        record. Political maps use the nearest January snapshot within
        1886–2019, earlier on ties. Before 1886 only listed Cliopatria, Roman
        and European dates are available. Modern uses Natural Earth 5.1.1,
        released May 2022. Unfilled regions lack coverage. Dashed outlines flag
        uncertainty. Tap selects a source record, use the list for overlapping
        claims.
      </p>
      <Attribution />
      <ExtraSources modern={false} clio />
      <ExtraSources modern={false} roman />
      <ExtraSources modern />
      <ExtraSources modern={false} />
    </details>
  )
}
export function Maps({
  o,
  set,
  x,
  y,
}: {
  o: Options
  set: Change
  x: number
  y: number
}) {
  const linked = o.link !== 'off',
    swipe = o.view === 'swipe' && linked
  const [drag, paint] = useState<Options>({})
  const layer = modes.includes(o.layer) ? o.layer : 'political'
  const [draft, slide] = useState<number>()
  const divider = draft ?? Math.min(95, Math.max(5, Number(o.split) || 50))
  function commitSplit(value: string) {
    slide(undefined)
    set({ split: value }, true)
  }
  const left = camera(drag.c || o.c),
    right = linked ? left : camera(drag.d || o.d || o.c)
  const sides = [x, y].map((yr, i) => {
    const k = i && !linked ? 'd' : 'c'
    const field = i ? 'right' : 'left'
    return (
      <Pane
        code={Number(o[field] || -1)}
        onPick={(id, c) => {
          paint({})
          set({ [field]: String(id), ...(c ? { [k]: encode(c) } : {}) })
        }}
        key={i}
        side={i ? 'Right' : 'Left'}
        year={yr}
        layer={layer}
        cam={i ? right : left}
        update={(c, commit) => {
          if (commit) {
            paint({})
            set({ [k]: encode(c) }, true)
          } else paint({ [k]: encode(c) })
        }}
      />
    )
  })
  return (
    <>
      <div className="cpControls">
        <select
          aria-label="Comparison layer"
          value={layer}
          onChange={(e) => set({ layer: e.target.value, left: '', right: '' })}
        >
          {modes.map((m, i) => (
            <option key={m} value={m}>
              {titles[i]}
            </option>
          ))}
        </select>
        <button
          aria-pressed={linked}
          onClick={() =>
            set({ link: linked ? 'off' : 'on', d: encode(left), view: '' })
          }
        >
          {linked ? <Link2 /> : <Unlink />}
          {linked ? 'Linked' : 'Independent'}
        </button>
        <button
          aria-pressed={swipe}
          onClick={() => set({ link: 'on', view: swipe ? '' : 'swipe' })}
        >
          {swipe ? <Columns2 /> : <SplitSquareHorizontal />}
          {swipe ? 'Side by side' : 'Swipe'}
        </button>
      </div>
      <div className="cpDates">
        <Year
          side="Left"
          value={x}
          set={(n) => set({ x: String(n), left: '' })}
        />
        <button
          title="Swap sides"
          onClick={() =>
            set({
              x: String(y),
              y: String(x),
              left: o.right || '',
              right: o.left || '',
              c: encode(right),
              d: encode(left),
            })
          }
        >
          <ArrowLeftRight />
        </button>
        <Year
          side="Right"
          value={y}
          set={(n) => set({ y: String(n), right: '' })}
        />
      </div>
      {((o.x && +o.x !== x) || (o.y && +o.y !== y)) && (
        <p role="alert">
          Invalid year in link. Showing the default date above.
        </p>
      )}
      {swipe ? (
        <>
          <div
            className="cpSwipe"
            style={{ '--split': divider + '%' } as React.CSSProperties}
          >
            {sides}
            <input
              aria-label="Map divider"
              type="range"
              min="5"
              max="95"
              value={divider}
              onChange={(e) => slide(+e.target.value)}
              onBlur={() => slide(undefined)}
              onPointerCancel={() => slide(undefined)}
              onPointerUp={(e) => commitSplit(e.currentTarget.value)}
              onKeyUp={(e) => commitSplit(e.currentTarget.value)}
            />
          </div>
          <p>
            Drag the divider. Pan either exposed map. Use side by side for
            territory lists and detailed legends.
          </p>
        </>
      ) : (
        <div className="cpTwo">{sides}</div>
      )}
      {swipe && modes.indexOf(layer) > 1 && (
        <p>
          Modern areas ·{' '}
          {layer === 'density'
            ? 'OWID density · CC BY-NC-SA 3.0 IGO and other terms'
            : ['MPD.PC', 'HIST.POP'].includes(layer)
              ? 'Reconstruction via OWID · CC BY 4.0'
              : 'World Bank · WDI · CC BY 4.0'}{' '}
          · hatching indicates missing data
        </p>
      )}
      <MapNotes />
    </>
  )
}
