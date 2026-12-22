import { PageBar } from '../shell/PageBar'
import { Collection } from '../visual'
import { kindOf } from './evidence'
import { useEffect, useRef, useState } from 'react'
import { categories } from '../data/history'
import { format, parseYear, today } from '../dates'
import { url } from '../library/records'
import { Scatter } from './Scatter'
import { Context } from './Topics'
import { Chart, Ranking } from './Chart'
import {
  load,
  geo,
  path,
  number,
  readValue,
  metrics,
  subject,
  type Metric,
  type Pack,
  type Row,
} from './model'
import raw from './globalData.json'
import early from './early.json'
import './study.css'
const all: Record<string, Record<string, Row>> = raw
const groups = Object.keys(geo).filter((k) => geo[k][1] === 'Aggregate')
const ordered = Object.keys(geo).sort((a, b) =>
  geo[a][0].localeCompare(geo[b][0]),
)
function Region({
  k,
  keys,
  onChange,
}: {
  k: string
  keys: string[]
  onChange: (key: string) => void
}) {
  return (
    <select
      value={k}
      aria-label="Statistical geography"
      onChange={(e) => onChange(e.target.value)}
    >
      {keys.map((v) => (
        <option key={v} value={v}>
          {geo[v][0]}
        </option>
      ))}
    </select>
  )
}
const guide: Record<number, string> = {
  2: 'Midyear population estimates describe residents. Migration can change that total independently of births and deaths.',
  3: 'Current dollars reflect prices and exchange rates. For change in purchasing power use an explicitly constant-price series. GDP per person cannot show how income was shared.',
  4: 'The trade share counts flows in both directions. Intermediate goods can cross several borders, so the ratio can exceed 100%.',
  5: 'National definitions of urban areas differ. Reclassification can change an urban total without anyone moving.',
  6: 'Traffic measures use of a network. They cannot establish when an airport or port opened.',
  7: 'Internet use measures adoption. Multiple subscriptions can belong to one person, so a subscription count cannot establish how many people were connected.',
  11: 'Gross enrollment counts students outside the official age band. Values above 100% can coexist with children out of school.',
  12: 'Forest area measures land cover. Territorial fossil and industrial CO₂ estimates exclude emissions from changing land use.',
  13: 'Electrification expands the possibility of lighting homes and powering appliances. A connection alone tells us little about supply reliability. Renewable electricity measures power generation, while final energy also includes fuels used directly for heating or transport.',
  14: 'Yield relates output to harvested area. A larger harvest can reflect more planted land even if yield stays flat.',
}
function Detail({ m, k, year }: { m: Metric; k: string; year?: number }) {
  const [data, put] = useState<Pack | null>(),
    [token, retry] = useState(0)
  useEffect(() => {
    const a = new AbortController()
    load(m, a.signal)
      .then((d) => {
        if (!a.signal.aborted) put(d)
      })
      .catch(() => {
        if (!a.signal.aborted) put(null)
      })
    return () => a.abort()
  }, [m, token])
  if (data === null)
    return (
      <button
        className="primary"
        onClick={() => {
          put(undefined)
          retry(token + 1)
        }}
      >
        Data unavailable · Retry
      </button>
    )
  if (!data) return <p role="status">Opening observations…</p>
  const p = subject(k),
    start = ['HIST.POP', 'MPD.PC'].includes(m.id)
      ? 1
      : (p?.start.year ?? -10000)
  const row = Object.fromEntries(
    Object.entries(data.rows[k] ?? {}).filter(([y]) => +y >= start),
  )
  const picked = readValue(row, year)
  return (
    <>
      <div>
        <small>
          {geo[k][0]} / {m.unit}
        </small>
        <h1>{m.name}</h1>
        <Region
          k={k}
          keys={ordered.filter((v) => m.scope.includes(v) || v === k)}
          onChange={(v) => {
            location.hash = path(m.id, v, year)
          }}
        />
        <p className="headlineValue">
          {picked
            ? (year ? 'Selected observation' : 'Latest available') +
              ' · ' +
              picked.year +
              ' · ' +
              number(picked.value) +
              ' ' +
              m.unit
            : 'No observation for this selection. Any trend below covers available dates only.'}
        </p>
        {['HIST.POP', 'MPD.PC'].includes(m.id) && <p>{data.definition}</p>}
        <Chart row={row} year={year} m={m} />
        {geo[k][1] !== 'Aggregate' && (
          <a
            className="studyLink"
            href={
              '#/compare?tab=stats&m=' +
              m.id +
              '&a=' +
              k +
              '&b=' +
              k +
              '&x=' +
              (year ?? m.start) +
              '&y=' +
              m.end
            }
          >
            Compare this indicator →
          </a>
        )}
        <Collection mode="subject" subject={m.category} />
      </div>
      <div className="marginal">
        <Ranking
          m={m}
          y={year ?? m.end}
          data={data}
          choose={(v) => {
            location.hash = path(m.id, v, year)
          }}
        />
        <details className="methods">
          <summary>What is counted?</summary>
          <p>{data.definition}</p>
          <p>{!['HIST.POP', 'MPD.PC'].includes(m.id) && guide[m.category]}</p>
          <p>
            {['HIST.POP', 'MPD.PC'].includes(m.id)
              ? 'Reconstructed series via OWID'
              : m.id === 'OWID.CO2'
                ? 'Reconstruction · Global Carbon Budget via OWID'
                : 'World Development Indicators · ' +
                  kindOf(m.id) +
                  ' · individual values may be modeled'}
            . Geographic definitions may change. No confidence interval supplied
            here.
          </p>
        </details>
        <a href={m.source}>Source & methodology →</a>
        <p>
          Release {m.release} · CC BY 4.0 · {m.id}
        </p>
        <details>
          <summary>Provider credits</summary>
          <p>{data.provider}</p>
        </details>
        {p && (
          <a className="studyLink" href={url(p.id)}>
            Read {p.name} →
          </a>
        )}
        <a
          className="studyLink"
          href={path('topic-' + m.category, 'WLD', year)}
        >
          {categories[m.category - 1]} →
        </a>
      </div>
    </>
  )
}
function Catalog({ initial, year }: { initial: number; year?: number }) {
  const [q, query] = useState(''),
    [c, set] = useState(initial),
    [k, place] = useState(''),
    [from, F] = useState(''),
    [to, T] = useState('')
  const list = metrics.filter(
    (m) =>
      (!k || m.scope.includes(k)) &&
      (!c || m.category === c) &&
      (!from || +from <= m.end) &&
      (!to || +to >= m.start) &&
      (m.name + ' ' + m.id).toLowerCase().includes(q.toLowerCase()),
  )
  return (
    <>
      <div>
        <small>Field index / {metrics.length} indicators</small>
        <h1>Indicator explorer</h1>
        <input
          placeholder="Find an indicator"
          aria-label="Find an indicator"
          value={q}
          onChange={(e) => query(e.target.value)}
        />
        <select
          aria-label="Information category"
          value={c}
          onChange={(e) => set(+e.target.value)}
        >
          <option value="0">All subjects</option>
          {categories.map((v, i) => (
            <option key={v} value={i + 1}>
              {v}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter coverage"
          value={k}
          onChange={(e) => place(e.target.value)}
        >
          <option value="">All geographies</option>
          {ordered.map((v) => (
            <option value={v} key={v}>
              {geo[v][0]}
            </option>
          ))}
        </select>
        <div className="pair">
          <input
            placeholder="From CE"
            type="number"
            aria-label="From CE"
            value={from}
            onChange={(e) => F(e.target.value)}
          />
          <input
            placeholder="Through CE"
            type="number"
            aria-label="Through CE"
            value={to}
            onChange={(e) => T(e.target.value)}
          />
        </div>
        <p role="status">
          {from && to && +from > +to
            ? 'Check date order'
            : list.length +
              ' series · filters use overall time spans. Individual places may have gaps.'}
        </p>
        {!(from && to && +from > +to) &&
          list.map((m) => (
            <a
              key={m.id}
              className="studyLink"
              href={path(
                m.id,
                k || (m.scope.includes('WLD') ? 'WLD' : m.scope[0]),
                year,
              )}
            >
              {m.name}
              <br />
              <span>
                {m.start}–{m.end} · {m.scope.length} geographies
              </span>
            </a>
          ))}
      </div>
      <div className="marginal">
        <small>Field notes</small>
        <h2>{categories[c - 1] ?? 'Ways to read a series'}</h2>
        <p>
          {guide[c] ??
            'Choose a subject to see its available evidence. Gaps in annual data are left open. A source may describe a modern territory reconstructed for earlier years.'}
        </p>
        {c > 0 && <Collection mode="subject" subject={c} />}
        {c === 2 && (
          <a href={path('world', 'WLD', year)}>Early population estimates →</a>
        )}
        <Context category={c} year={year} />
      </div>
    </>
  )
}
function World({ year, k }: { year?: number; k: string }) {
  const focus = year ?? 2024
  const old = focus < 1960 && k === 'WLD'
  const view = early.rows.find(([v]) => v === focus)
  const pop = metrics[0]
  const urban = all['SP.URB.TOTL.IN.ZS'][k]?.[focus]
  return (
    <>
      <div>
        <small>World overview / {geo[k][0]}</small>
        <h1>{year ? format(year) : 'The modern world'}</h1>
        <Region
          k={k}
          keys={groups}
          onChange={(v) => {
            location.hash = path('world', v, year)
          }}
        />
        {old ? (
          <>
            <p>
              <a href={path('HIST.POP', 'WLD', focus)}>
                Historical population series →
              </a>{' '}
              ·{' '}
              <a href={path('MPD.PC', 'GBR', focus)}>
                Maddison income estimates →
              </a>
            </p>
            <h2>How many people lived on Earth?</h2>
            <p>
              {view
                ? estimate(view)
                : 'No population estimate in this table for ' +
                  format(focus) +
                  '.'}
            </p>
            <p>
              These reconstructions span different authors’ totals. The spread
              reflects disagreement, without a statistical confidence level. One
              reported figure does not imply certainty.
            </p>
            <details open>
              <summary>Historical estimates · millions</summary>
              <table>
                <tbody>
                  {early.rows.map((v) => (
                    <tr key={v[0]}>
                      <th>
                        <a href={path('world', 'WLD', v[0])}>{format(v[0])}</a>
                      </th>
                      <td>{estimate(v)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        ) : (
          <>
            <div className="worldValue">
              <small>Population · {focus}</small>
              <strong>
                {all[pop.id][k]?.[focus] !== undefined
                  ? number(all[pop.id][k][focus])
                  : 'No observation'}
              </strong>
            </div>
            <p>
              Midyear residents, any citizenship.{' '}
              <a href={path(pop.id, k, focus)}>Methods and rankings →</a>
            </p>
            <Chart row={all[pop.id][k] ?? {}} m={pop} year={focus} />
            {urban !== undefined && (
              <>
                <h2>Where people lived · {focus}</h2>
                <div className="split">
                  <i style={{ width: urban + '%' }} />
                </div>
                <p>
                  Urban {number(urban)}% · remainder{' '}
                  {number(100 - Number(urban))}% by subtraction. National
                  definitions differ.
                </p>
              </>
            )}
            {k === 'WLD' && <Scatter data={all} y={focus} />}
          </>
        )}
      </div>
      <div className="marginal">
        <small>{format(focus)} / recorded values</small>
        {k === 'WLD' && <Collection mode="world" event={focus} />}
        <h2>At a glance</h2>
        <p>Source totals only · gaps omitted · estimates may change.</p>
        {!metrics.some((m) => all[m.id][k]?.[focus] !== undefined) && (
          <p>No annual series for this selection.</p>
        )}
        {metrics
          .filter(
            (m) =>
              [
                'SP.POP.TOTL',
                'NY.GDP.PCAP.KD',
                'SP.DYN.LE00.IN',
                'SE.PRM.ENRR',
                'EG.ELC.ACCS.ZS',
                'AG.LND.AGRI.ZS',
                'NE.TRD.GNFS.ZS',
                'AG.LND.FRST.ZS',
                'IT.NET.USER.ZS',
                'OWID.CO2',
                'MPD.PC',
                'HIST.POP',
              ].includes(m.id) && all[m.id][k]?.[focus] !== undefined,
          )
          .map((m) => (
            <a className="studyLink" href={path(m.id, k, focus)} key={m.id}>
              {m.name}
              <br />
              <b>
                {number(all[m.id][k][focus])} {m.unit}
              </b>
            </a>
          ))}
        <p>
          World Bank WDI · OWID historical series and Global Carbon Budget · CC
          BY 4.0. Open a series for methods and credits.
        </p>
        <a href={early.source}>Historical population · US Census Bureau →</a>
        <Context year={focus} category={0} />
      </div>
    </>
  )
}
function estimate([, lo, hi]: number[]) {
  return (lo === hi ? 'About ' + lo : lo + '–' + hi) + ' million'
}
export default function Study({
  route,
  close,
  go,
}: {
  route: string
  close: () => void
  go: (y: number, metric?: string) => void
}) {
  const [id, code, rawYear] = route.split('/'),
    year = rawYear ? Number(rawYear) : undefined
  const k = Object.hasOwn(geo, code) ? code : 'WLD',
    m = metrics.find((v) => v.id === id)
  const ref = useRef<HTMLDivElement>(null),
    [error, set] = useState(false)
  useEffect(() => {
    ref.current?.focus()
  }, [])
  if (
    (rawYear &&
      (!Number.isInteger(year) || !year || year < -10000 || year > today)) ||
    !Object.hasOwn(geo, code) ||
    (!m && !/^(world|index|topic-([1-9]|1[0-5]))$/.test(id))
  )
    return (
      <div className="reader study" role="alert">
        Unknown study or invalid date.{' '}
        <button onClick={close}>Return to map</button>
      </div>
    )
  return (
    <div
      className="reader study"
      ref={ref}
      role="main"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close()
      }}
    >
      <PageBar
        section="Data"
        close={close}
        tabs={[
          { name: 'World', href: path('world', 'WLD', year) },
          { name: 'Indicators', href: path('index', 'WLD', year) },
        ]}
        current={id === 'world' ? 'World' : 'Indicators'}
      />
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const n = parseYear(String(new FormData(e.currentTarget).get('date')))
          if (!n) {
            set(true)
            return
          }
          set(false)
          location.hash = path(id, k, n)
        }}
      >
        <label>
          Study year{' '}
          <input
            name="date"
            defaultValue={year ? format(year) : ''}
            placeholder="Year or BCE"
          />
        </label>
        <button>Show</button>
        {year && (
          <button type="button" onClick={() => go(year, m?.id)}>
            {m ? 'Map this indicator →' : 'Map this year →'}
          </button>
        )}
        {error && <span role="alert">Enter a valid year without zero.</span>}
      </form>
      <div className="columns">
        {m ? (
          <Detail m={m} k={k} year={year} />
        ) : id === 'world' ? (
          <World k={groups.includes(k) ? k : 'WLD'} year={year} />
        ) : (
          <Catalog initial={Number(id.split('-')[1]) || 0} year={year} />
        )}
      </div>
    </div>
  )
}
