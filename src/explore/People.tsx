import { useMemo } from 'react'
import { useCover } from '../app/director'
import { note, useRoute } from '../app/route'
import { entity, profiles, span, type Summary } from '../library/records'
import { periods } from '../time/periods'
import { place } from '../time/scale'
import { useWorks } from '../world/art'
import { Choices, Hall } from './Frame'
import { Signs } from './Sign'
import { dawn, endOf, light } from './spans'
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
// A first dozen that most people have heard of, from every inhabited part of
// the world. The choice is ours.
const known = [
  'egypt',
  'greece',
  'persia',
  'rome',
  'han',
  'maya',
  'rapa',
  'mongol',
  'mali',
  'ottoman',
  'inca',
  'mughal',
]
const views = [
  ['known', 'Best known'],
  ...regions.map((r) => [r, r] as const),
  ['all', 'All ' + profiles.length],
] as const
const pickFrom = (view: string): Summary[] =>
  view === 'known'
    ? known.map((id) => entity(id)!)
    : profiles
        .filter((p) => view === 'all' || p.region === view)
        .sort((a, b) => a.start.year - b.start.year)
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
        // A short life carries its name on its right, or on its left where the
        // chart ends.
        text = p.name.length * 0.0066 + 0.014,
        beside = to - from < text,
        left = beside && to + text > 1,
        head = left ? from - text : from,
        tail = beside && !left ? to + text : to
      let lane = ends.findIndex((e) => e + 0.004 < head)
      if (lane < 0) lane = ends.length
      ends[lane] = tail
      return { p, from, to, lane, left, beside, head, tail }
    })
  return { name, bars, lanes: ends.length }
}
function Chart() {
  const groups = useMemo(() => regions.map(rows), [])
  return (
    <section className="lifelines" aria-labelledby="lives">
      <h2 id="lives">Who lived when</h2>
      <p>
        Each bar is the lifetime of one civilization, in the colour of the time
        it began. Recent centuries get more room, because more is known about
        them.
      </p>
      <div className="scroll" tabIndex={0} aria-label="Chart of civilizations">
        <div className="sheetlike">
          <div className="bounds" aria-hidden="true">
            {periods.map((p) => (
              <span
                key={p.id}
                style={{
                  left: place(Math.max(p.from, -3150)) * 100 + '%',
                  color: light(p),
                }}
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
                    className={b.left ? 'left' : b.beside ? 'beside' : ''}
                    style={
                      {
                        left: b.head * 100 + '%',
                        width: (b.tail - b.head) * 100 + '%',
                        '--lane': b.lane,
                        '--bar':
                          ((b.to - b.from) / (b.tail - b.head)) * 100 + '%',
                      } as React.CSSProperties
                    }
                  >
                    <a href={'#/profile/' + b.p.id} title={span(b.p)}>
                      <i
                        style={{
                          background: dawn(b.p),
                          left:
                            ((b.from - b.head) / (b.tail - b.head)) * 100 + '%',
                          width: 'var(--bar)',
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
      <p className="onward">
        <a className="text" href="#/compare?tab=societies">
          Compare two civilizations
        </a>
        <a className="text" href="#/compare?tab=places">
          Cities and the names they had
        </a>
      </p>
    </section>
  )
}
export default function People() {
  const { query } = useRoute(),
    { works } = useWorks(),
    asked = query.get('in') ?? 'known',
    view = views.some(([k]) => k === asked) ? asked : 'known',
    list = pickFrom(view)
  useCover('Civilizations', 'night')
  return (
    <Hall
      here="Civilizations"
      choices={
        <Choices
          label="Which civilizations"
          list={views}
          now={view}
          pick={(k) =>
            note(
              '#/people' +
                (k === 'known' ? '' : '?in=' + encodeURIComponent(k)),
            )
          }
        />
      }
      after={<Chart />}
    >
      <p className="hidden" role="status">
        {list.length} civilizations shown
      </p>
      <div className="folk">
        <Signs key={view} of={list} works={works} lit />
      </div>
    </Hall>
  )
}
