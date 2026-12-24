import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  clear,
  go,
  phone,
  planet,
  pose,
  seat,
  still,
  useDirector,
} from '../app/director'
import { Crumb } from '../app/Crumb'
import { Icon } from '../app/Icon'
import { enter, note, shut, useRoute } from '../app/route'
import { useResize } from '../app/size'
import { zoomAt } from '../app/Stage'
import { MODERN } from '../dates'
import { inline } from '../library/records'
import { country, subject } from '../studies/model'
import { subjects } from '../gallery/subjects'
import { digits, era, say } from '../time/words'
import { Panel } from '../world/Plate'
import { bridge } from '../world/World'
import type { Place } from '../planet/geometry'
import type { View } from '../planet/camera'
import { Chart } from './Chart'
import { Swarm, type Dot } from './Swarm'
import {
  codeOf,
  countries,
  coverage,
  metrics,
  nameOf,
  paint,
  past,
  scale,
  show,
  title,
  useSeries,
  type Row,
} from './model'
import './measure.css'

const FIRST = 'SP.DYN.LE00.IN'
function seatOf(open: boolean): Partial<View> {
  const w = innerWidth,
    h = innerHeight
  if (phone()) {
    // The globe ends above the year, whose place and size are in measure.css.
    // The shortest phones have a lower floor there.
    const top = open ? 118 : 208,
      foot = open
        ? h * 0.38 - 10
        : h - (h < 620 ? 202 + w * 0.151 : 240 + w * 0.137),
      r = Math.max(54, Math.min((foot - top) / 2, w * 0.46))
    return {
      x: 0,
      y: (top + foot) / 2 / h - 0.5,
      fit: r / (0.41 * Math.min(w, h)),
    }
  }
  const plate = open ? Math.min(440, Math.max(330, w * 0.34)) : 0,
    // Matches the lower floor in measure.css for phones on their side. The
    // smallest have no chart beside an open panel, so the globe goes below
    // the title there.
    low = h <= 560,
    slim = low && open && w < 720,
    top = slim ? 128 : low ? 58 : 70,
    foot = h - (slim ? 58 : low ? 146 : 226),
    left = slim ? 10 : w * (open ? 0.3 : 0.27),
    // On a low window the year stands at the right, beside the globe.
    right = w - plate - 20 - (low && !open ? Math.min(h * 0.5, w * 0.26) : 0),
    r = Math.max(low ? 50 : 80, Math.min((foot - top) / 2, (right - left) / 2))
  return {
    x: (left + right) / 2 / w - 0.5,
    y: (top + foot) / 2 / h - 0.5,
    fit: r / (0.41 * Math.min(w, h)),
  }
}
const keyOf = (p: Place) =>
  codeOf((p as Place & { external?: { key: string } }).external?.key)
const address = (m: string, own?: string, year?: number, other?: string) =>
  `#/numbers/${m}/${own ?? 'WLD'}/${year ?? ''}${other && own ? '?with=' + other : ''}`

export default function Measure() {
  const { parts, query } = useRoute(),
    m =
      metrics.find(
        (x) => x.id === (parts[0] === 'world' ? 'SP.POP.TOTL' : parts[0]),
      ) ?? metrics.find((x) => x.id === FIRST)!,
    { pack, failed, retry } = useSeries(m),
    { ready, geometry, close } = useDirector(),
    rows = pack?.rows,
    cover = useMemo(() => rows && coverage(rows), [rows]),
    s = useMemo(() => rows && scale(m, rows), [m, rows]),
    asked = Number(parts[2]),
    // An unlisted year moves to the nearest one on record.
    year =
      cover &&
      (parts[2] && Number.isFinite(asked) && asked
        ? cover.years.reduce((a, b) =>
            Math.abs(b - asked) < Math.abs(a - asked) ? b : a,
          )
        : cover.best),
    own = countries.some((c) => c.id === parts[1]) ? parts[1] : undefined,
    // Nobody is compared with themselves.
    other = countries.find(
      (c) => c.id === query.get('with') && c.id !== own,
    )?.id,
    [table, setTable] = useState(false),
    [about, setAbout] = useState(false),
    [playing, play] = useState(false),
    [over, hover] = useState<string>(),
    open = !failed && (!!own || table || about),
    places = geometry?.year === MODERN ? geometry.places : undefined
  const move = useCallback(
    (o: {
      m?: string
      own?: string | null
      year?: number | null
      other?: string | null
    }) => {
      const a = o.own === null ? undefined : (o.own ?? own),
        b = o.other === null ? undefined : (o.other ?? other),
        y =
          o.year === null
            ? undefined
            : (o.year ?? (parts[2] ? year : undefined))
      const to = address(o.m ?? m.id, a, y, b === a ? undefined : b)
      // A country opens over the page, so Back closes it again.
      if (a && !own) enter(to)
      else if (!a && own) shut(to)
      else note(to)
    },
    [m, own, other, year, parts],
  )
  // One view has one address, which closing a country leads back to.
  const here = address(m.id, own, parts[2] ? year : undefined, other)
  useEffect(() => {
    if (!parts[2] || year !== undefined) note(here)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [here])
  useEffect(() => {
    clear()
    void go(MODERN)
    void pose(
      { lon: 20, lat: 14, zoom: 1, tilt: 0, flat: 0, ...seatOf(!!own) },
      1500,
    )
    return clear
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    document.title = title(m) + ' · Earth Through Time'
  }, [m])
  // Paint each country by its figure. No figure means bare ground.
  useEffect(() => {
    if (!ready || !places || !rows || !s || year === undefined) return
    planet?.paint(
      new Map(
        places.map((p) => {
          const v = rows[keyOf(p)]?.[year]
          return [p.gwcode, paint(s, v === undefined ? undefined : Number(v))]
        }),
      ),
    )
  }, [ready, places, rows, s, year])
  // Keep the reader's own zoom when the window changes size.
  useResize(() => seat(seatOf(open)))
  const mine = places?.find((p) => keyOf(p) === own)
  useEffect(() => {
    if (!ready) return
    planet?.select(mine?.gwcode, false)
    void pose(
      {
        ...(mine
          ? {
              lon: mine.center[0],
              lat: Math.max(-50, Math.min(55, mine.center[1])),
            }
          : {}),
        zoom: 1,
        tilt: 0,
        flat: 0,
        ...seatOf(open),
      },
      1100,
    )
  }, [mine, open, ready])
  useEffect(() => {
    planet?.hover(places?.find((p) => keyOf(p) === over)?.gwcode)
  }, [over, places])
  useEffect(() => {
    const reading = (p: Place) => {
      const v = year === undefined ? undefined : rows?.[keyOf(p)]?.[year]
      return (
        nameOf(keyOf(p)) +
        ', ' +
        (v === undefined ? 'no figure' : show(m, Number(v)))
      )
    }
    bridge.tell = reading
    bridge.over = (p) => hover(p && keyOf(p))
    bridge.pick = (p) => {
      const k = p && keyOf(p)
      if (k && countries.some((c) => c.id === k)) {
        setTable(false)
        setAbout(false)
        move({ own: k })
      }
    }
    return () => {
      bridge.tell = bridge.over = bridge.pick = undefined
    }
  }, [rows, year, m, move])
  useEffect(() => {
    if (!playing || !cover || year === undefined) return
    const i = cover.years.indexOf(year)
    if (i >= cover.years.length - 1) {
      const t = setTimeout(() => play(false), 0)
      return () => clearTimeout(t)
    }
    // Long reconstructions move by decades until the record turns yearly.
    const gap = cover.years.length > 200 ? 3 : 1,
      t = setTimeout(
        () =>
          move({
            year: cover.years[Math.min(cover.years.length - 1, i + gap)],
          }),
        still.matches ? 900 : 360,
      )
    return () => clearTimeout(t)
  }, [playing, year, cover, move])
  const dots = useMemo<Dot[]>(
      () =>
        rows && year !== undefined
          ? countries.flatMap(({ id }) => {
              const v = rows[id]?.[year]
              return v === undefined ? [] : [{ id, value: Number(v) }]
            })
          : [],
      [rows, year],
    ),
    ranked = useMemo(() => dots.toSorted((a, b) => b.value - a.value), [dots]),
    world =
      year === undefined || !rows?.WLD?.[year]
        ? undefined
        : Number(rows.WLD[year]),
    i = cover && year !== undefined ? cover.years.indexOf(year) : 0,
    value = own && year !== undefined ? rows?.[own]?.[year] : undefined,
    rank = ranked.findIndex((d) => d.id === own) + 1,
    tale = own && subject(own),
    behind = document.getElementById('behind')
  const choose = (id?: string) => {
    setTable(false)
    setAbout(false)
    move({ own: id ?? null, other: id ? undefined : null })
  }
  const lines =
    rows && own
      ? [
          { id: own, row: rows[own] ?? {}, kind: 'a' as const },
          ...(other && other !== own
            ? [{ id: other, row: rows[other] ?? {}, kind: 'b' as const }]
            : []),
          ...(rows.WLD &&
          world !== undefined &&
          !/^people|passengers|TEU|^current US\$$/.test(m.unit)
            ? [{ id: 'WLD', row: rows.WLD, kind: 'whole' as const }]
            : []),
        ]
      : []
  return (
    <main
      id="main"
      tabIndex={-1}
      className={'measure' + (open ? ' open' : '') + (close ? ' close' : '')}
    >
      {behind &&
        year !== undefined &&
        createPortal(
          <p
            className={'numeral data' + (close ? ' away' : '')}
            aria-hidden="true"
          >
            {digits(year)}
            <small>{era(year)}</small>
          </p>,
          behind,
        )}
      <header>
        <Crumb to="Compare" />
        <div className="title">
          <h1>
            {title(m)} <Icon name="down" />
          </h1>
          <select
            aria-label="Choose a measure"
            title="Choose a measure"
            value={m.id}
            onChange={(e) => {
              play(false)
              move({ m: e.target.value, year: null })
            }}
          >
            {Object.entries(subjects).map(([k, t]) => {
              const l = metrics.filter((x) => x.category === Number(k))
              return l.length ? (
                <optgroup key={k} label={t}>
                  {l.map((x) => (
                    <option key={x.id} value={x.id}>
                      {title(x)}
                    </option>
                  ))}
                </optgroup>
              ) : null
            })}
          </select>
        </div>
        <p className="unit">{m.unit}</p>
        {/* The room is kept while the figures load. */}
        {!pack && !failed && <p className="ends" />}
        {ranked.length > 1 && (
          <p className="ends">
            Highest{' '}
            <button onClick={() => choose(ranked[0].id)}>
              {nameOf(ranked[0].id)}
            </button>{' '}
            {show(m, ranked[0].value)}
            <br />
            Lowest{' '}
            <button onClick={() => choose(ranked.at(-1)!.id)}>
              {nameOf(ranked.at(-1)!.id)}
            </button>{' '}
            {show(m, ranked.at(-1)!.value)}
          </p>
        )}
        <p className="links">
          <button
            className="text"
            aria-expanded={table}
            onClick={() => {
              choose()
              setTable(!table)
            }}
          >
            All figures
          </button>
          <button
            className="text"
            aria-expanded={about}
            onClick={() => {
              choose()
              setAbout(!about)
            }}
          >
            About the data
          </button>
        </p>
      </header>
      <div className="tools">
        <button
          className="square"
          onClick={() => zoomAt(1.6)}
          aria-label="Zoom in"
        >
          <Icon name="plus" />
        </button>
        <button
          className="square"
          onClick={() => zoomAt(1 / 1.6)}
          aria-label="Zoom out"
        >
          <Icon name="minus" />
        </button>
      </div>
      <section className="floor" aria-label="Distribution and year">
        {s && cover && year !== undefined ? (
          <>
            <Swarm
              m={m}
              s={s}
              dots={dots}
              world={
                /^people|passengers|TEU|^current US\$$/.test(m.unit)
                  ? undefined
                  : world
              }
              marked={[own, other].filter((k) => k !== undefined)}
              over={over}
              hover={hover}
              pick={choose}
            />
            <div className="run">
              <button
                className="square"
                aria-label={playing ? 'Pause' : 'Play the years'}
                onClick={() => {
                  if (!playing && i === cover.years.length - 1)
                    move({ year: cover.years[0] })
                  play(!playing)
                }}
              >
                <Icon name={playing ? 'pause' : 'play'} />
              </button>
              <input
                type="range"
                min={0}
                max={cover.years.length - 1}
                value={i}
                aria-label="Year"
                aria-valuetext={`${digits(year)} ${era(year)}, ${dots.length} countries with a figure`}
                style={
                  {
                    '--at':
                      (i / Math.max(1, cover.years.length - 1)) * 100 + '%',
                  } as React.CSSProperties
                }
                onChange={(e) => {
                  play(false)
                  move({ year: cover.years[Number(e.target.value)] })
                }}
              />
              <p>
                {dots.length} of {countries.length} countries have a figure here
                {past(m) ? '' : ' for ' + say(year)}. Bare ground has none.
              </p>
            </div>
          </>
        ) : failed ? (
          <p role="alert">
            These figures did not load.{' '}
            <button className="text" onClick={retry}>
              Try again
            </button>
          </p>
        ) : (
          <p role="status">Loading figures</p>
        )}
      </section>
      {own && rows && year !== undefined && (
        <Panel close={() => choose()} title={nameOf(own)}>
          <div className="body">
            <h2>{nameOf(own)}</h2>
            <p className="display figure">
              {value === undefined ? 'No figure' : show(m, Number(value))}
            </p>
            <p>
              {value === undefined
                ? `Nothing is published for ${digits(year)}.`
                : `${rank ? `Number ${rank} of ${ranked.length}` : ''}, highest first, in ${digits(year)}. Published as ${value}.`}
            </p>
            <Chart
              m={m}
              lines={lines}
              year={year}
              go={(y) => move({ year: y })}
            />
            <label className="choose">
              <span>Compare with</span>
              <select
                value={other ?? ''}
                onChange={(e) => move({ other: e.target.value || null })}
              >
                <option value="">No one</option>
                {countries
                  .filter((c) => c.id !== own)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </label>
            {past(m) && (
              <p className="fact">
                Researchers rebuilt these figures for the area of today’s
                country. That state may not have existed yet.
              </p>
            )}
            {tale && country[tale.id] === own && (
              <a className="text" href={'#/profile/' + tale.id}>
                The story of {inline(tale.name)}
              </a>
            )}
          </div>
        </Panel>
      )}
      {table && !own && rows && year !== undefined && (
        <Panel close={() => setTable(false)} title="All figures">
          <div className="body">
            <h2>All figures</h2>
            <p>
              {title(m)}, {m.unit}, {say(year)}
            </p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Country</th>
                  <th scope="col">Figure</th>
                </tr>
              </thead>
              <tbody>
                {ranked.map((d) => (
                  <tr key={d.id}>
                    <th scope="row">
                      <button onClick={() => choose(d.id)}>
                        {nameOf(d.id)}
                      </button>
                    </th>
                    <td title={(rows[d.id] as Row)[year]}>
                      <i style={{ background: s?.tint(d.value) }} />
                      {show(m, d.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
      {about && !own && pack && (
        <Panel close={() => setAbout(false)} title="About the data">
          <div className="body">
            <h2>About the data</h2>
            <p>{pack.definition}</p>
            <p className="fact">The publisher calls it “{m.name}”.</p>
            <p className="fact">{pack.provider}</p>
            <p className="fact">
              Edition {m.release}, CC BY 4.0.{' '}
              <a href={m.source}>Open the source</a>
            </p>
            <p className="fact">
              The map uses today’s borders for every year. Reporting areas can
              differ from them.
              {past(m) &&
                ' These are reconstructions by modern researchers, not records kept at the time.'}{' '}
              Colour and place on the axis show the same number.
              {s?.bent &&
                ' The axis is squeezed toward both ends so that extreme values fit.'}
              {s?.log &&
                ' On this axis equal steps multiply the value, so very small and very large countries fit together.'}
            </p>
          </div>
        </Panel>
      )}
    </main>
  )
}
