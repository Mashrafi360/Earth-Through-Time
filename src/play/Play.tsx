import { lazy, useEffect } from 'react'
import { clear, go, veil, wear } from '../app/director'
import { Foot } from '../app/Foot'
import { Lost } from '../app/Lost'
import { Outline } from '../app/Outline'
import { useRoute } from '../app/route'
import { useSizes } from '../library/useSizes'
import { ageOf } from '../time/ages'
import { Dots } from '../time/Dots'
import { Cut } from '../world/things'
import { best, type Game } from './best'
import { games } from './games'
import { paints } from './paints'
import { dressed } from './Parts'
import '../explore/explore.css'
import './play.css'

const Where = lazy(() => import('./Where')),
  Year = lazy(() => import('./Year')),
  Order = lazy(() => import('./Order')),
  Size = lazy(() => import('./Size')),
  Alive = lazy(() => import('./Alive')),
  Scale = lazy(() => import('./Scale'))

// A small moving picture of how each game works.
const pictures: Record<Game, React.ReactNode> = {
  where: (
    <Dots
      at={[
        [-72.5, -13.2],
        [103.9, 13.4],
      ]}
      joined
    />
  ),
  year: (
    <span className="guess display">
      {['1', '4', '9', '?'].map((c, i) => (
        <i key={i}>{c}</i>
      ))}
    </span>
  ),
  order: (
    <span className="queue">
      <Cut id="oi-a2e34048ebfb8377" eager />
      <Cut id="oi-5d2877fbd6840887" eager />
      <Cut id="oi-2fcaa8339158eb3e" eager />
    </span>
  ),
  size: (
    <span className="pair">
      <Outline id="mongol" />
      <Outline id="rome" />
    </span>
  ),
}
// Two hundred dots in the packing the full view uses.
const seeds = Array.from({ length: 230 }, (_, n) => {
  const t = n * 2.39996323,
    d = 3.1 * Math.sqrt(n + 0.6)
  return [50 + Math.cos(t) * d, 50 + Math.sin(t) * d, n] as const
})
function Kin() {
  const { rows } = useSizes(),
    own = ['rome', 'han', 'inca'].flatMap(
      (id) => rows?.filter((r) => r[0] === id) ?? [],
    ),
    wide = own.reduce((n, r) => n + r[2], 0)
  return (
    <span className="kin" aria-hidden="true">
      {own.map((r) => (
        <svg
          key={r[0]}
          viewBox={`0 0 ${r[2]} ${r[3]}`}
          style={{ width: `${(r[2] / wide) * 82}%` }}
        >
          <path d={r[5]} fillRule="evenodd" />
        </svg>
      ))}
    </span>
  )
}
function Hub() {
  useEffect(() => {
    document.title = 'Play · Earth Through Time'
    clear()
    veil(1)
    void go(1812)
    return () => veil(0)
  }, [])
  return (
    <main id="main" tabIndex={-1} className="play">
      <header className="opening">
        <h1>Play</h1>
        <p>Four short games. Everything in them is in the atlas.</p>
      </header>
      <ul className="arcade">
        {(Object.keys(games) as Game[]).map((g) => {
          const record = best(g)
          return (
            <li key={g} style={dressed(g)}>
              <a href={'#/play/' + g}>
                <span className={'scene is-' + g} aria-hidden="true">
                  {pictures[g]}
                </span>
                <h2>{games[g].name}</h2>
                <span className="gist">{games[g].text}</span>
                <span className="solid">Play</span>
                {record && <small>Your best: {games[g].count(record)}</small>}
              </a>
            </li>
          )
        })}
      </ul>
      <section className="shelf plate" aria-labelledby="try">
        <header>
          <h2 id="try">Things to try</h2>
        </header>
        <ul className="covers">
          <li>
            <a className="tour" href="#/compare?tab=photos">
              <span className="poster">
                {[0, 1].map((n) => (
                  <img
                    key={n}
                    className={n ? 'since' : ''}
                    src={`/pairs/aral-sea${n}.webp`}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                ))}
              </span>
              <b>Then and now</b>
              <span className="text">
                Slide between two pictures of the same place, years apart.
              </span>
            </a>
          </li>
          <li>
            <a className="tour" href="#/compare?tab=maps">
              <span className="poster halves" aria-hidden="true">
                {[1914, 1960].map((y) => (
                  <i key={y} className="display" style={wear(y)}>
                    {y}
                  </i>
                ))}
              </span>
              <b>Two dates</b>
              <span className="text">
                Cut the globe in half and see what changed between two maps.
              </span>
            </a>
          </li>
          <li>
            <a className="tour" href="#/play/alive">
              <span className="poster night">
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  {seeds.map(([x, y, n]) => (
                    <circle
                      key={n}
                      cx={x}
                      cy={y}
                      r="1.15"
                      fill={
                        paints[Math.min(9, Math.floor((n / 230) ** 0.7 * 10))]
                      }
                    />
                  ))}
                </svg>
              </span>
              <b>Everyone alive</b>
              <span className="text">
                Watch the number of people in the world grow, dot by dot.
              </span>
            </a>
          </li>
          <li>
            <a className="tour" href="#/play/scale">
              <span
                className="poster"
                style={
                  { ...wear(1960), '--deep': ageOf(1960).ground } as object
                }
              >
                <Kin />
              </span>
              <b>One scale for all</b>
              <span className="text">
                Every empire at its largest, side by side at the same scale.
              </span>
            </a>
          </li>
        </ul>
      </section>
      <Foot />
    </main>
  )
}
export default function Play() {
  const which = useRoute().parts[0]
  return which === undefined || which === '' ? (
    <Hub />
  ) : which === 'where' ? (
    <Where />
  ) : which === 'year' ? (
    <Year />
  ) : which === 'order' ? (
    <Order />
  ) : which === 'size' ? (
    <Size />
  ) : which === 'alive' ? (
    <Alive />
  ) : which === 'scale' ? (
    <Scale />
  ) : (
    <Lost title="No such game">
      <p>There is nothing to play under that name.</p>
      <a className="solid" href="#/play">
        See all games
      </a>
    </Lost>
  )
}
