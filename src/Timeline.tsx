import { useState, useLayoutEffect, useRef } from 'react'
import {
  Play,
  Pause,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { timeline as years, MODERN, settlementYears } from './dates'
import { today, parseYear, format, ordinal } from './dates'
import type { AtlasState } from './useAtlas'
export type Navigate = (n?: number, id?: number) => void
export default function Timeline({
  steps: years,
  atlas,
  go,
  explain,
  playing,
  start,
  speed,
  changeSpeed,
}: {
  steps: number[]
  playing: boolean
  start: () => void
  speed: number
  changeSpeed: (s: number) => void
  atlas: AtlasState
  go: Navigate
  explain: () => void
}) {
  const rail = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = rail.current,
      active = el?.querySelector<HTMLElement>('[aria-pressed=true]')
    if (!el) return
    const reflow = () => {
      const count = Math.max(
        1,
        Math.min(years.length + 1, Math.floor(el.clientWidth / 65)),
      )
      el.style.setProperty('--tick', 100 / count + '%')
      if (active)
        el.scrollLeft =
          active.offsetLeft - Math.floor(count / 2) * active.offsetWidth
    }
    const observer = new ResizeObserver(reflow)
    reflow()
    observer.observe(el)
    const visibility = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          e.target.classList.toggle('edgeTick', e.intersectionRatio < 0.85)
      },
      { root: el, threshold: [0.85] },
    )
    for (const tick of el.children) visibility.observe(tick)
    return () => {
      observer.disconnect()
      visibility.disconnect()
    }
  }, [atlas.year, atlas.requested, years])
  const current = atlas.year ?? atlas.requested
  const prev = years.findLast((n) => !current || n < current)
  const next = years.find((n) => !current || n > current)
  return (
    <footer className="time" aria-label="Historical timeline">
      <button
        className="dateButton"
        aria-label="Timeline"
        title="Jump to year"
        onClick={explain}
      >
        <CalendarDays />
        <span>
          <small>Jump to year</small>
          {atlas.requested && atlas.requested !== MODERN
            ? format(atlas.requested)
            : 'Present'}
        </span>
      </button>
      <div className="transport">
        <button
          title="Previous snapshot"
          disabled={!prev}
          onClick={() => go(prev)}
        >
          <ChevronLeft />
        </button>
        <button
          className="play"
          disabled={years.length < 2}
          title={playing ? 'Pause' : 'Play snapshots'}
          onClick={start}
        >
          {playing ? <Pause size={17} /> : <Play size={17} />}
        </button>
        <button title="Next snapshot" disabled={!next} onClick={() => go(next)}>
          <ChevronRight />
        </button>
        <select
          value={speed}
          aria-label="Playback speed"
          onChange={(e) => changeSpeed(Number(e.target.value))}
        >
          {[0.5, 1, 2, 4].map((s) => (
            <option key={s} value={s}>
              {s}×
            </option>
          ))}
        </select>
      </div>
      <div
        className="ruler"
        ref={rail}
        role="group"
        aria-label="Available milestones and Present"
        onKeyDown={(e) => {
          const button = e.target as HTMLElement
          const next =
            e.key === 'ArrowLeft'
              ? button.previousElementSibling
              : e.key === 'ArrowRight'
                ? button.nextElementSibling
                : null
          if (next instanceof HTMLButtonElement) {
            e.preventDefault()
            next.focus()
            next.click()
          }
        }}
      >
        {years.map((n) => (
          <button
            key={n}
            aria-label={'Show ' + n}
            aria-pressed={n === current}
            onClick={() => go(n)}
          >
            {n < 0 ? Math.abs(n) + ' BCE' : n}
          </button>
        ))}
        <button
          aria-pressed={!atlas.requested || atlas.requested === MODERN}
          onClick={() => go()}
        >
          Present
        </button>
      </div>
    </footer>
  )
}
const eras: [string, number, number][] = [
  ['Full range', -10000, today],
  ['Early settlements', -10000, -3001],
  ['Ancient world', -3000, 499],
  ['Medieval periods', 500, 1499],
  ['Early modern', 1500, 1799],
  ['19th century', 1800, 1899],
  ['20th century', 1900, 1999],
  ['21st century', 2000, today],
]
export function YearJump({ atlas, go }: { atlas: AtlasState; go: Navigate }) {
  const [value, setValue] = useState(
    String(
      Math.abs(atlas.requested === MODERN ? 1914 : (atlas.requested ?? 1914)),
    ),
  )
  const [era, setEra] = useState((atlas.requested ?? 1) < 0 ? 'BCE' : 'CE')
  const [index, setIndex] = useState(0)
  const [bad, setBad] = useState(false)
  const [, start, end] = eras[index]
  const from = ordinal(start),
    to = ordinal(end)
  return (
    <>
      <form
        className="jump"
        onSubmit={(e) => {
          e.preventDefault()
          const year = parseYear(value + era)
          if (year) go(year)
          else setBad(true)
        }}
      >
        <input
          value={value}
          aria-label="Year"
          inputMode="numeric"
          onFocus={(e) => e.target.select()}
          onChange={(e) => setValue(e.target.value)}
        />
        <select
          aria-label="BCE or CE"
          value={era}
          onChange={(e) => setEra(e.target.value)}
        >
          <option>BCE</option>
          <option>CE</option>
        </select>
        <button className="primary">Go</button>
      </form>
      {bad && (
        <p role="alert">
          Enter a whole year from 10000 BCE to {today} CE. There is no year
          zero.
        </p>
      )}
      <label>
        Browse by era{' '}
        <select
          aria-label="Browse by era"
          value={index}
          onChange={(e) => setIndex(Number(e.target.value))}
        >
          {eras.map(([name], i) => (
            <option value={i} key={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div className="chips">
        {Array.from(
          new Set(
            (index === 0
              ? [
                  -10000,
                  -3000,
                  -500,
                  1,
                  100,
                  500,
                  1000,
                  1200,
                  1500,
                  1800,
                  today,
                ].map(ordinal)
              : Array.from({ length: 7 }, (_, i) =>
                  Math.round(from + ((to - from) * i) / 6),
                )
            )
              .map((x) => (x >= 0 ? x + 1 : x))
              .concat(years.filter((y) => y >= start && y <= end)),
          ),
        )
          .sort((a, b) => a - b)
          .map((n) => (
            <button
              key={n}
              className={years.includes(n) ? 'available' : ''}
              onClick={() => go(n)}
            >
              {settlementYears.includes(n) && '● '}
              {format(n)}
            </button>
          ))}
      </div>
      <p>
        Theme maps use exact observations only. The ruler samples dates for your
        layer. On the political map, dates through 1800 show selected estimates
        from Cliopatria or AWMC. Dates from 1816 to 1885 cover a selection of
        European territories only. Later historical maps show 1 January. Other
        scale marks request a year. Within 1886–2019 the nearest map appears,
        with ties going to the earlier date. Other years use modern relief. ●
        Settlement evidence is available for these dates independently of the
        map coverage.
      </p>
      <button className="link" onClick={() => go()}>
        Return to modern reference
      </button>
    </>
  )
}
