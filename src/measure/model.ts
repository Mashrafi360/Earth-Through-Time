import { useEffect, useState } from 'react'
import keys from '../layers/keys.json'
import {
  geo,
  load,
  metrics,
  type Metric,
  type Pack,
  type Row,
} from '../studies/model'
import type { RGB } from '../planet/color'
import { rgb } from '../planet/color'
export { geo, metrics, type Metric, type Row }

export const countries = Object.entries(geo)
  .filter(([, v]) => v[1] !== 'Aggregate')
  .map(([id, [name, region]]) => ({ id, name, region }))
  .sort((a, b) => a.name.localeCompare(b.name))
// The base map and the publishers use different codes for these three.
const alias: Record<string, string> = { SDS: 'SSD', KOS: 'XKX', PSX: 'PSE' }
export const codeOf = (key = '') => alias[key] ?? key
export const nameOf = (id: string) => geo[id]?.[0] ?? id

// Plain names for the page. The publisher's own name stands with the source.
const plain: Record<string, string> = {
  'MPD.PC': 'Income per person since the year 1',
  'HIST.POP': 'Population before 1950 CE',
  'SP.URB.TOTL.IN.ZS': 'People living in cities',
  'SP.DYN.TFRT.IN': 'Children per woman',
  'SM.POP.NETM': 'Migration in and out',
  'SP.POP.65UP.TO.ZS': 'People aged 65 and over',
  'NY.GDP.MKTP.CD': 'Size of the economy',
  'NY.GDP.PCAP.PP.KD': 'Income per person since 1990 CE',
  'SL.UEM.TOTL.ZS': 'Unemployment',
  'FP.CPI.TOTL.ZG': 'Rising prices',
  'SI.POV.GINI': 'Income inequality',
  'NE.TRD.GNFS.ZS': 'Trade as a share of the economy',
  'IS.AIR.PSGR': 'Air passengers',
  'IT.NET.USER.ZS': 'People using the internet',
  'IT.CEL.SETS.P2': 'Mobile phones',
  'SP.DYN.LE00.IN': 'Life expectancy',
  'SH.DYN.MORT': 'Deaths of children under five',
  'SE.ADT.LITR.ZS': 'Adults who can read',
  'SH.XPD.CHEX.GD.ZS': 'Spending on health',
  'AG.LND.FRST.ZS': 'Land covered by forest',
  'EG.ELC.ACCS.ZS': 'People with electricity',
  'EG.FEC.RNEW.ZS': 'Renewable energy',
  'AG.YLD.CREL.KG': 'Cereal harvest',
  'OWID.CO2': 'CO₂ per person',
}
export const title = (m: Metric) =>
  plain[m.id] ?? m.name.replace(/, total$/, '')
export const past = (m: Metric) => m.id === 'MPD.PC' || m.id === 'HIST.POP'

const long = new Intl.NumberFormat('en', {
    maximumSignificantDigits: 3,
    notation: 'compact',
  }),
  short = new Intl.NumberFormat('en', { maximumSignificantDigits: 4 })
export function show(m: Metric, v: number) {
  const n = size(Math.abs(v))
  return (
    (v < 0 ? '−' : '') +
    (/US\$|international/.test(m.unit) ? '$' : '') +
    n +
    (/%/.test(m.unit) ? '%' : '')
  )
}
const size = (v: number) =>
  v >= 10000
    ? long.format(v)
    : short.format(v >= 100 ? Math.round(v) : +v.toFixed(v < 10 ? 2 : 1))

// Signed measures split at zero. The rest use the published breaks.
const split: Record<string, number[]> = {
  'SM.POP.NETM': [-100000, -10000, 0, 10000, 100000],
  'FP.CPI.TOTL.ZG': [0, 3, 10, 50],
}
// One hue from light to dark, checked for even steps. Green runs below zero.
const up = ['#ee86ab', '#dc4c82', '#b8135a', '#820b43', '#4a0528'],
  down = ['#8fb85a', '#4d7f1c', '#26480a']
export type Scale = {
  cuts: number[]
  colours: string[]
  log: boolean
  bent: boolean
  low: number
  high: number
  // Position along the axis, from 0 to 1.
  at: (v: number) => number
  tint: (v: number) => string
}
export function scale(m: Metric, rows: Record<string, Row>): Scale {
  const all = countries
    .flatMap(({ id }) => Object.values(rows[id] ?? {}).map(Number))
    .filter(Number.isFinite)
    .sort((a, b) => a - b)
  const q = (t: number) =>
      all[Math.min(all.length - 1, Math.floor(t * all.length))],
    signed = split[m.id],
    given = signed ?? (keys.cuts as Record<string, number[]>)[m.id] ?? [],
    cuts = given.filter((c) => c > all[0] || signed),
    // Signed measures with long tails count in tens on both sides of zero.
    bend = { 'SM.POP.NETM': 1000, 'FP.CPI.TOTL.ZG': 3 }[m.id],
    zero = signed ? cuts.indexOf(0) + 1 : 0,
    // Sizes of countries differ a thousandfold, so those axes count in tens.
    log =
      !signed &&
      q(0.95) > 12 * Math.max(q(0.4), 1e-9) &&
      q(0.02) >= 0 &&
      !/%/.test(m.unit),
    floor = log
      ? Math.max(
          q(0.01),
          all.find((v) => v > 0)!,
          q(0.95) / 1e6,
        )
      : 0,
    percent = /%/.test(m.unit) && q(0.99) <= 100 && q(0.5) > 8,
    reach = (edge: number, near: number, other: number) =>
      Math.abs(edge - other) < Math.abs(near - other) * 1.3 ? edge : near,
    least = log ? floor : percent && q(0.01) < 30 ? 0 : q(0.004),
    most = q(log ? 0.9995 : bend ? 0.995 : 0.99),
    low = bend
      ? q(0.004)
      : log || least === 0
        ? least
        : reach(all[0], least, most),
    high =
      percent && q(0.99) > 80
        ? 100
        : log
          ? most
          : reach(all.at(-1)!, most, low),
    steps = cuts.length + 1 - zero,
    colours = [
      ...down.slice(0, zero).toReversed(),
      ...(steps > 4 ? up : steps === 4 ? up.slice(0, 4) : up.slice(0, steps)),
    ],
    f = log
      ? Math.log
      : bend
        ? (v: number) => Math.sign(v) * Math.log1p(Math.abs(v) / bend)
        : (v: number) => v,
    [a, b] = [f(low), f(high)]
  return {
    cuts,
    colours,
    log,
    bent: !!bend,
    low,
    high,
    at: (v) =>
      Math.max(0, Math.min(1, (f(log ? Math.max(v, low) : v) - a) / (b - a))),
    tint: (v) =>
      colours[Math.min(colours.length - 1, cuts.filter((c) => c <= v).length)],
  }
}
export const paint = (s: Scale, v?: number): RGB | null =>
  v === undefined ? null : rgb(s.tint(v))

export function useSeries(m: Metric) {
  const [state, set] = useState<{ id: string; pack?: Pack }>(),
    [n, retry] = useState(0)
  useEffect(() => {
    const stop = new AbortController()
    load(m, stop.signal)
      .then((pack) => set({ id: m.id, pack }))
      .catch(() => stop.signal.aborted || set({ id: m.id }))
    return () => stop.abort()
  }, [m, n])
  return {
    pack: state?.id === m.id ? state.pack : undefined,
    failed: state?.id === m.id && !state.pack,
    retry: () => {
      set(undefined)
      retry(n + 1)
    },
  }
}
// Years with any figure, and how many countries report in each.
export function coverage(rows: Record<string, Row>) {
  const count = new Map<number, number>()
  for (const { id } of countries)
    for (const y in rows[id] ?? {})
      count.set(Number(y), (count.get(Number(y)) ?? 0) + 1)
  const years = [...count.keys()].sort((a, b) => a - b),
    most = Math.max(...count.values())
  return {
    years,
    count,
    // The latest year that most countries have reached.
    best: years.findLast((y) => count.get(y)! >= most * 0.8) ?? years.at(-1)!,
  }
}
