import {
  useEffect,
  useImperativeHandle,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
import { X, ChevronDown, ChevronUp, ListFilter, Info } from 'lucide-react'
import {
  dates,
  observation,
  getLayer,
  titles,
  options,
  palette,
  type Feature,
  type Layer,
} from './data'
import { draw, hitArea, type Hit } from './draw'
import '../studies/study.css'
import { Collection } from '../visual'
import Political from '../Political'
import { format, MODERN } from '../dates'
import { number, path, subject } from '../studies/model'
import { Chart } from '../studies/Chart'
import { url } from '../library/records'
import { kindOf } from '../studies/evidence'
import type { Frame } from '../camera'
type Props = {
  id: string
  set: (id: string) => void
  requested?: number
  go: (n?: number) => void
  f: Frame
  w: number
  h: number
  host: RefObject<HTMLDivElement | null>
  hit: RefObject<((x: number, y: number) => void) | null>
  zoom: (v: Pick<Feature, 'p'>) => void
  pause: () => void
  names: boolean
  menu: boolean
  markers: number[][]
  opacity: number
  shade: (v: number) => void
  cities: boolean
}
export default function Thematic(p: Props) {
  const [data, put] = useState<Layer | null>(),
    [retry, again] = useState(0)
  const year = observation(p.id, p.requested)
  const pause = useRef(p.pause)
  useEffect(() => {
    pause.current = p.pause
  })
  useEffect(() => {
    const a = new AbortController()
    getLayer(p.id, year, a.signal)
      .then((d) => {
        if (!a.signal.aborted) put(d)
      })
      .catch(() => {
        if (!a.signal.aborted) {
          put(null)
          pause.current()
        }
      })
    return () => a.abort()
  }, [p.id, year, retry])
  return data ? (
    <Ready {...p} data={data} />
  ) : (
    <div className="themeBadge" role="status">
      {data === null ? (
        <button
          onClick={() => {
            put(undefined)
            again(retry + 1)
          }}
        >
          Layer unavailable · Retry
        </button>
      ) : (
        'Opening ' + titles[p.id] + '…'
      )}
    </div>
  )
}
const compact = (v: number) =>
  v.toLocaleString('en-US', {
    notation: 'compact',
    maximumSignificantDigits: 3,
  })
function Ready({
  data,
  id,
  set,
  requested,
  go,
  f,
  w,
  h,
  hit,
  host,
  zoom,
  pause,
  names,
  menu,
  markers,
  opacity,
  shade,
  cities,
}: Props & { data: Layer }) {
  const [chosen, select] = useState<Feature>(),
    [group, cluster] = useState<Feature[]>(),
    [list, browse] = useState(false),
    [q, search] = useState(''),
    [mini, fold] = useState(false),
    [key, legend] = useState(true)
  const [tooltip, hover] = useState<{ x: number; y: number; label: string }>()
  const canvas = useRef<HTMLCanvasElement>(null)
  const { features, metric, year, cuts, snapshot } = data
  const colors = useMemo(() => {
    const colors = new Map<string, string>()
    if (cuts)
      for (const v of features)
        if (v.value !== undefined)
          colors.set(v.id, palette[cuts.filter((c) => v.value! >= c).length])
    return colors
  }, [cuts, features])
  const hasData = snapshot ? colors.size : features.length
  const roman = id === 'ancientRoads' || id === 'waterways'
  const evidence = snapshot
    ? ['density', 'HIST.POP', 'MPD.PC'].includes(id)
      ? 'Reconstruction'
      : kindOf(id)
    : id === 'events'
      ? 'Approximate city'
      : id === 'plants'
        ? 'Reported output'
        : 'Generalized'
  const date = year
    ? format(year)
    : id === 'events'
      ? 'Present'
      : 'Modern edition'
  function value(v: Feature) {
    return v.value === undefined
      ? snapshot
        ? 'No observation'
        : v.detail
      : number(v.value) + ' ' + data.unit
  }
  function choose(v?: Feature) {
    pause()
    select(v)
    fold(false)
    browse(false)
    cluster(undefined)
    hover(undefined)
  }
  const locateRef = useRef<Hit>(() => [])
  useImperativeHandle(hit, () => (x: number, y: number) => {
    const items = locateRef.current(x, y)
    if (items.length > 1) {
      choose()
      cluster(items)
      browse(true)
      search('')
    } else choose(items[0])
  })
  const hint = useEffectEvent(value)
  useLayoutEffect(() => {
    if (!host.current || !hasData) return
    const element = host.current
    const locate: Hit = snapshot
      ? hitArea(data, f, w, h)
      : draw(canvas.current!, data, f, w, h, chosen)
    locateRef.current = locate
    let raf = 0
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      if (e.pointerType !== 'mouse' || e.buttons) {
        hover(undefined)
        return
      }
      raf = requestAnimationFrame(() => {
        const r = element.getBoundingClientRect(),
          x = e.clientX - r.left,
          y = e.clientY - r.top
        const items = locate(x, y),
          v = items[0]
        hover(
          v
            ? {
                x: Math.max(8, Math.min(w - 238, x + 14)),
                y: y > h - 120 ? y - 96 : y + 15,
                label:
                  items.length > 1
                    ? items.length + ' records · click to inspect'
                    : v.title + ' · ' + hint(v),
              }
            : undefined,
        )
      })
    }
    const leave = () => {
      cancelAnimationFrame(raf)
      hover(undefined)
    }
    element.addEventListener('pointermove', move)
    element.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      locateRef.current = () => []
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerleave', leave)
    }
  }, [w, h, f, chosen, data, host, hasData, snapshot])
  useLayoutEffect(() => {
    if (chosen || list)
      document
        .querySelector<HTMLElement>('.featureHead button')
        ?.focus({ preventScroll: true })
  }, [chosen, list])
  function closePanel() {
    choose()
    document
      .querySelector<HTMLElement>('.themeBadge button')
      ?.focus({ preventScroll: true })
  }
  const current =
    chosen && snapshot?.rows.find((r) => r.external?.key === chosen.id)
  const filtered = useMemo(
    () =>
      !list
        ? []
        : (group ?? features)
            .filter((x) => x.title.toLowerCase().includes(q.toLowerCase()))
            .sort(
              (a, b) =>
                Number(b.title.toLowerCase() === q.toLowerCase()) -
                Number(a.title.toLowerCase() === q.toLowerCase()),
            ),
    [features, group, list, q],
  )
  const row = chosen && data.rows?.[chosen.id]
  const present = !requested || requested === MODERN
  const deck = !!chosen || list
  return (
    <>
      {host.current &&
        !!hasData &&
        createPortal(
          snapshot ? (
            <Political
              snapshot={snapshot}
              selected={current}
              colors={colors}
              opacity={opacity / 100}
              w={w}
              h={h}
              f={f}
              occupiedMarkers={markers}
              names={names}
              onFailure={pause}
            />
          ) : (
            <canvas
              ref={canvas}
              className="political"
              aria-hidden
              style={{ width: w, height: h, opacity: opacity / 100 }}
            />
          ),
          host.current,
        )}
      {!menu && (
        <>
          <div className="themeBadge">
            <select
              aria-label="Layer metric"
              value={id}
              onChange={(e) => set(e.target.value)}
            >
              {options(id).map((v) => (
                <option key={v} value={v}>
                  {titles[v]}
                </option>
              ))}
            </select>
            <button
              disabled={!features.length}
              aria-expanded={list}
              title="Browse layer features"
              onClick={() => {
                choose()
                browse(!list)
                search('')
              }}
            >
              <ListFilter size={19} />
            </button>
            <button
              title="Layer legend"
              aria-expanded={!deck && key}
              onClick={() => {
                if (deck) choose()
                legend(deck || !key)
              }}
            >
              <Info size={18} />
            </button>
          </div>
          {!deck && key && (
            <section className="mapKey" aria-live="polite" aria-label="Map key">
              <strong>
                {present && year ? 'Present · ' : ''}
                {date} ·{' '}
                {hasData
                  ? data.caption
                  : 'No ' +
                    (id === 'SP.URB.GROW' ? 'urban series' : 'coverage')}
              </strong>
              {cities && <div>★ Capitals · ● Settlements when recorded</div>}
              {!hasData ? (
                <div className="jumps">
                  Try{' '}
                  {(id === 'events'
                    ? dates
                    : metric
                      ? [metric.start, metric.end]
                      : id === 'density'
                        ? [100, 1500, 2019]
                        : id === 'plants'
                          ? [2019]
                          : id === 'markets'
                            ? [1000, 1200, 1500]
                            : roman
                              ? [117, 200]
                              : [MODERN]
                  ).map((y) => (
                    <button key={y} onClick={() => go(y)}>
                      {y === MODERN ? 'Present' : y}
                    </button>
                  ))}
                </div>
              ) : cuts ? (
                <>
                  <div className="bands">
                    {palette.slice(0, cuts.length + 1).map((color) => (
                      <i key={color} style={{ background: color }} />
                    ))}
                  </div>
                  <div className="limits">
                    {cuts.map((n) => (
                      <span key={n}>{compact(n)}</span>
                    ))}
                  </div>
                  <small>
                    {data.unit} · {id === 'density' ? 'Reconstructed · ' : ''}
                    {hasData} units · ▧ missing
                  </small>
                </>
              ) : (
                <p>
                  {id === 'plants'
                    ? '● Output in GWh · numbers group plants'
                    : id === 'ports'
                      ? '● Ports · numbers group ports'
                      : id === 'events'
                        ? '◆ Event · city scale'
                        : id === 'markets'
                          ? '● Trade centres'
                          : roman
                            ? '┄ Roman period · selected lines'
                            : id === 'roads'
                              ? '━ Roads · selected segments'
                              : '━ Rail · selected segments'}{' '}
                  · {hasData}
                </p>
              )}
              {id === 'plants' && !!hasData && (
                <button
                  className="link"
                  onClick={() => {
                    const p = features.reduce<[number, number]>(
                      (sum, v) => [
                        sum[0] + v.p[0] / features.length,
                        sum[1] + v.p[1] / features.length,
                      ],
                      [0, 0],
                    )
                    zoom({ p })
                  }}
                >
                  View US plants →
                </button>
              )}
              <details>
                <summary>Source & display</summary>
                <label>
                  Opacity{' '}
                  <input
                    aria-label="Layer opacity"
                    type="range"
                    min="20"
                    max="100"
                    value={opacity}
                    onChange={(e) => shade(+e.target.value)}
                  />
                </label>
                <p>{data.note}</p>
                {id === 'plants' && (
                  <p>
                    Single circles scale by square root of output, limited to
                    3–14 pixels. Numbers count plants.
                  </p>
                )}
                {snapshot && (
                  <p>
                    Modern Natural Earth boundaries, May 2022. Dashes flag
                    uncertainty. Fixed thresholds across years. {evidence} ·
                    estimates may be included.
                  </p>
                )}
                <a href={data.source}>{data.credit}</a>
                {!metric && (
                  <p>
                    <a href="/layers/NOTICE.txt">Licenses & credits</a>
                  </p>
                )}
              </details>
            </section>
          )}
          {tooltip && !deck && (
            <div
              className="featureTip"
              style={{ left: tooltip.x, top: tooltip.y }}
            >
              {tooltip.label}
              <br />
              {date} · {evidence}
            </div>
          )}
          {deck && (
            <aside
              onKeyDown={(e) => {
                if (e.key === 'Escape') closePanel()
              }}
              className={'featurePanel ' + (mini ? 'folded' : '')}
              aria-label="Layer information"
            >
              <div className="featureHead">
                <button
                  aria-expanded={!mini}
                  title={
                    mini
                      ? 'Expand layer information'
                      : 'Collapse layer information'
                  }
                  onClick={() => fold(!mini)}
                >
                  {mini ? <ChevronUp /> : <ChevronDown />}
                  {chosen?.title ?? (group ? 'Nearby features' : 'Layer index')}
                </button>
                <button title="Close layer information" onClick={closePanel}>
                  <X />
                </button>
              </div>
              {!mini &&
                (chosen ? (
                  <div className="reading">
                    <small>
                      {date} · {evidence}
                    </small>
                    {id === 'markets' && (
                      <>
                        <Collection mode="panel" place={chosen.title} />
                        {chosen.entity && (
                          <a href={'#/profile/' + chosen.entity}>
                            Related society →
                          </a>
                        )}
                        <a
                          href={
                            '#/compare?tab=places&place=' +
                            chosen.id +
                            '&x=' +
                            year
                          }
                        >
                          Follow this place →
                        </a>
                      </>
                    )}
                    {roman && (
                      <a href="#/compare?tab=empires&a=rome">
                        Roman Empire through time →
                      </a>
                    )}
                    {id === 'events' && (
                      <Collection
                        mode="panel"
                        event={year}
                        profile={chosen.entity}
                      />
                    )}
                    {id === 'ports' &&
                      [
                        '1730089211',
                        '1730089389',
                        '1730089543',
                        '1730089627',
                      ].includes(chosen.id) && (
                        <>
                          <Collection mode="panel" place={chosen.title} />
                          <small>Port city · surrounding area</small>
                        </>
                      )}
                    <h2>{value(chosen)}</h2>
                    <a
                      className="studyLink"
                      href={
                        metric && year
                          ? '#/compare?tab=stats&a=' +
                            chosen.id +
                            '&b=' +
                            chosen.id +
                            '&x=' +
                            year +
                            '&y=' +
                            metric.end +
                            '&m=' +
                            metric.id
                          : '#/compare?tab=maps&x=' +
                            (year || 10001) +
                            '&c=' +
                            chosen.p.join(',') +
                            ',5'
                      }
                    >
                      Compare →
                    </a>
                    <p>{titles[id]}</p>
                    {(chosen.value !== undefined || snapshot) && (
                      <p>{chosen.detail}</p>
                    )}
                    {snapshot && <small>Modern reference · NE 5.1.1</small>}
                    {id === 'density' && (
                      <p>
                        Average per square kilometre across this modern area.
                        Settlement within it could vary widely.
                      </p>
                    )}
                    {row &&
                      metric &&
                      year &&
                      (['MPD.PC', 'HIST.POP'].includes(id) ||
                        year >= (subject(chosen.id)?.start.year ?? 1)) && (
                        <Chart
                          row={Object.fromEntries(
                            Object.entries(row).filter(
                              ([y]) =>
                                ['MPD.PC', 'HIST.POP'].includes(id) ||
                                +y >= (subject(chosen.id)?.start.year ?? 0),
                            ),
                          )}
                          year={year}
                          m={metric}
                        />
                      )}
                    {chosen.entity && (
                      <a className="studyLink" href={url(chosen.entity)}>
                        Read profile →
                      </a>
                    )}
                    {metric &&
                      row &&
                      year &&
                      (['MPD.PC', 'HIST.POP'].includes(id) ||
                        year >= (subject(chosen.id)?.start.year ?? 1)) && (
                        <a
                          className="studyLink"
                          href={path(id, chosen.id, year)}
                        >
                          Explore series →
                        </a>
                      )}
                    <button
                      className="link"
                      onClick={() => {
                        zoom(chosen)
                        fold(innerWidth < 761)
                      }}
                    >
                      Center on map
                    </button>
                    <details>
                      <summary>Evidence & source</summary>
                      <p>{data.note}</p>
                      <a href={chosen.url ?? data.source}>
                        {chosen.url ? 'Historical source →' : data.credit}
                      </a>
                      {chosen.credit && (
                        <p>
                          {chosen.credit} · {data.credit}
                        </p>
                      )}
                    </details>
                  </div>
                ) : (
                  <div className="reading">
                    <input
                      aria-label="Filter layer features"
                      placeholder="Find a feature…"
                      value={q}
                      onChange={(e) => search(e.target.value)}
                    />
                    <p>
                      {filtered.length} features · {date}
                    </p>
                    {filtered.slice(0, 80).map((v) => (
                      <button
                        key={v.id}
                        className="featureRow"
                        onClick={() => {
                          choose(v)
                          zoom(v)
                        }}
                      >
                        {v.title}{' '}
                        <span>
                          {v.value !== undefined ? compact(v.value) : '›'}
                        </span>
                      </button>
                    ))}
                    {filtered.length > 80 && (
                      <p>Showing 80 · narrow your search</p>
                    )}
                  </div>
                ))}
            </aside>
          )}
        </>
      )}
    </>
  )
}
