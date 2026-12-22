import { useEffect, useMemo, useState } from 'react'
import { clear, go, veil } from '../app/director'
import { Crumb } from '../app/Crumb'
import { Foot } from '../app/Foot'
import { useSeen } from '../app/opened'
import { note, useRoute } from '../app/route'
import { Seen } from '../app/Seen'
import { norm } from '../library/norm'
import { profiles, span } from '../library/records'
import { ageOf } from '../time/ages'
import { periods } from '../time/periods'
import { place } from '../time/scale'
import { useWorks } from '../world/art'
import { Sign } from './Sign'
import { endOf } from './spans'
import './explore.css'

const regions = [
  'Africa',
  'Middle East',
  'Europe',
  'Central Asia',
  'South Asia',
  'East Asia',
  'Southeast Asia',
  'North America',
  'South America',
  'Oceania',
]
// Lay every lifespan in the first free row of its region. Names need room too,
// so a short life still keeps a readable line to itself.
function rows(name: string) {
  const ends: number[] = []
  const bars = profiles
    .filter((p) => p.region === name)
    .sort((a, b) => a.start.year - b.start.year)
    .map((p) => {
      const from = place(p.start.year),
        to = place(endOf(p)),
        // Close to today a name has no room on the right.
        text = p.name.length * 0.0066 + 0.014,
        left = to - from < text && from + text > 1,
        head = left ? Math.min(from, to - text) : from,
        tail = left ? to : Math.max(to, from + text)
      let lane = ends.findIndex((e) => e + 0.004 < head)
      if (lane < 0) lane = ends.length
      ends[lane] = tail
      return { p, from, to, lane, left, head, tail }
    })
  return { name, bars, lanes: ends.length }
}
function Chart() {
  const groups = useMemo(() => regions.map(rows), [])
  return (
    <section className="lifelines" aria-labelledby="lives">
      <h2 id="lives">Who lived when</h2>
      <p>
        Each bar is the lifetime of one civilization. Recent centuries get more
        room, because more is known about them.
      </p>
      <div className="scroll" tabIndex={0} aria-label="Chart of civilizations">
        <div className="sheetlike">
          <div className="bounds" aria-hidden="true">
            {periods.map((p) => (
              <span
                key={p.id}
                style={{ left: place(Math.max(p.from, -3150)) * 100 + '%' }}
              >
                {p.name}
              </span>
            ))}
          </div>
          {groups.map((g) => (
            <div className="region" key={g.name}>
              <h3>{g.name}</h3>
              <ul style={{ '--lanes': g.lanes } as React.CSSProperties}>
                {g.bars.map((b) => (
                  <li
                    key={b.p.id}
                    className={b.left ? 'left' : ''}
                    style={
                      {
                        left: b.head * 100 + '%',
                        width: (b.tail - b.head) * 100 + '%',
                        '--lane': b.lane,
                      } as React.CSSProperties
                    }
                  >
                    <a href={'#/profile/' + b.p.id} title={span(b.p)}>
                      <i
                        style={{
                          background: ageOf(b.p.start.year).washes[1],
                          left:
                            ((b.from - b.head) / (b.tail - b.head)) * 100 + '%',
                          width:
                            ((b.to - b.from) / (b.tail - b.head)) * 100 + '%',
                        }}
                      />
                      <span>{b.p.name}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
export default function People() {
  const { query } = useRoute(),
    { works } = useWorks(),
    seen = useSeen(),
    [q, type] = useState(''),
    where = regions.includes(query.get('in') ?? '')
      ? query.get('in')!
      : undefined,
    words = norm(q).trim().split(' ').filter(Boolean),
    list = profiles.filter(
      (p) =>
        (!where || p.region === where) &&
        words.every((w) =>
          (' ' + norm([p.name, p.region, ...p.aliases].join(' '))).includes(
            ' ' + w,
          ),
        ),
    ),
    groups = regions
      .map((name) => ({
        name,
        own: list
          .filter((p) => p.region === name)
          .sort((a, b) => a.start.year - b.start.year),
      }))
      .filter((g) => g.own.length)
  useEffect(() => {
    document.title = 'Civilizations · Earth Through Time'
    clear()
    veil(1)
    void go(-1500)
    return () => veil(0)
  }, [])
  return (
    <main id="main" tabIndex={-1} className="folks">
      <header className="opening">
        <Crumb to="Explore" />
        <h1>Civilizations</h1>
        <p>
          {profiles.length} empires, kingdoms and countries. Each one has its
          story, its maps and what survives of it.
        </p>
      </header>
      <div className="sift">
        <input
          className="filter"
          type="search"
          value={q}
          onChange={(e) => type(e.target.value)}
          placeholder="Find a name"
          aria-label="Find a civilization by name"
        />
        <ul aria-label="Part of the world">
          {[undefined, ...regions].map((r) => (
            <li key={r ?? 'all'}>
              <button
                aria-pressed={r === where}
                onClick={() =>
                  note('#/people' + (r ? '?in=' + encodeURIComponent(r) : ''))
                }
              >
                {r ?? 'Everywhere'}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className="hidden" role="status">
        {list.length} civilizations shown
      </p>
      {groups.map((g) => (
        <section key={g.name} className="folk" aria-label={g.name}>
          <h2>{g.name}</h2>
          <ul className="outlined">
            {g.own.map((o) => (
              <li key={o.id}>
                <a href={'#/profile/' + o.id}>
                  <Sign id={o.id} works={works} />
                  <b>
                    {o.name}
                    {seen.has(`people/${o.id}`) && <Seen />}
                  </b>
                  <small>{span(o)}</small>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!list.length && (
        <div className="empty">
          <p>No civilization here matches that.</p>
          <button
            className="solid"
            onClick={() => {
              type('')
              note('#/people')
            }}
          >
            Show all of them
          </button>
        </div>
      )}
      <Chart />
      <section className="two" aria-labelledby="two">
        <h2 id="two">Put two side by side</h2>
        <p>
          When they lived, how large they grew, how they were ruled and what
          they left.
        </p>
        <a className="solid" href="#/compare?tab=societies">
          Compare two civilizations
        </a>
      </section>
      <Foot />
    </main>
  )
}
