import { Suspense, lazy, useEffect, useState } from 'react'
import { useRoute, visit, at } from './route'
import { Header } from './Header'
import { Stage } from './Stage'
import { go, nearest, useDirector } from './director'
import { Lost } from './Lost'
import { Safe } from './Safe'
import { Versus, mapping } from '../compare/Versus'
import { World, bridge } from '../world/World'
import { MODERN } from '../dates'
import { digits, era, say } from '../time/words'
import './app.css'
const Search = lazy(() =>
  import('./Search').then((m) => ({ default: m.Search })),
)
const Timeline = lazy(() => import('../ages/Timeline'))
const Gallery = lazy(() => import('../gallery/Gallery'))
const Journeys = lazy(() => import('../journeys/Journeys'))
const Compare = lazy(() => import('../compare/Compare'))
const Measure = lazy(() => import('../measure/Measure'))
const About = lazy(() => import('../about/About'))
const Story = lazy(() => import('../story/Story'))

function Numeral({ year }: { year: number }) {
  const text = digits(year),
    { close, flat } = useDirector()
  return (
    <p
      className={
        'numeral' +
        (year === MODERN ? ' word' : '') +
        (flat || close ? ' away' : '')
      }
      aria-hidden="true"
      key={year}
    >
      {[...text].map((c, i) => (
        <span
          className="digit"
          key={i}
          style={{ '--i': i } as React.CSSProperties}
        >
          {c}
        </span>
      ))}
      <small>{era(year)}</small>
    </p>
  )
}
export default function App() {
  const route = useRoute(),
    { year, broken, failed } = useDirector(),
    [searching, search] = useState(false)
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !document.querySelector('dialog[open]') &&
        !/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)
      ) {
        e.preventDefault()
        search(true)
      }
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])
  // History waits while someone searches.
  useEffect(() => {
    if (searching) bridge.touch?.()
  }, [searching])
  const world = route.scene === 'world',
    duel = route.scene === 'compare' && mapping(route.query),
    // Pages that show the planet and leave its troubles to this one.
    planet =
      ['profile', 'journeys', 'measure', 'about'].includes(route.scene) ||
      (route.scene === 'compare' && route.query.get('tab') === 'places')
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        Skip to content
      </a>
      <Stage
        live={world || duel || route.scene === 'measure'}
        behind={world ? <Numeral year={year} /> : duel && <Versus />}
        description={`The world, ${say(year)}. Arrow keys turn the planet, plus and minus zoom, 0 resets. ${route.scene === 'measure' ? 'The All figures button lists every value.' : 'A list of every mapped polity is below.'}`}
        onPick={(p, pin) => bridge.pick?.(p, pin)}
        onTouch={() => bridge.touch?.()}
        onHover={(p) => bridge.over?.(p)}
        tell={(p) => bridge.tell?.(p)}
      />
      <Header scene={route.scene} search={() => search(true)} />
      {world && <World />}
      <Safe
        key={route.scene}
        fallback={
          <Lost title="This page did not load">
            <p>
              The connection may have dropped, or the atlas was updated since
              you opened it.
            </p>
            <button className="solid" onClick={() => location.reload()}>
              Load it again
            </button>
          </Lost>
        }
      >
        <Suspense
          fallback={
            <p className="hidden" role="status">
              Loading page
            </p>
          }
        >
          {route.scene === 'ages' && <Timeline />}
          {route.scene === 'profile' && <Story />}
          {route.scene === 'journeys' && <Journeys />}
          {route.scene === 'compare' && <Compare />}
          {route.scene === 'measure' && <Measure />}
          {route.scene === 'gallery' && <Gallery />}
          {route.scene === 'about' && <About />}
        </Suspense>
      </Safe>
      {searching && (
        <Safe
          fallback={
            <div className="alert plate" role="alert">
              Search did not load.
              <button className="text" onClick={() => location.reload()}>
                Reload
              </button>
            </div>
          }
        >
          <Suspense fallback={null}>
            <Search
              close={() => search(false)}
              jump={(y) => {
                const s = nearest(y)
                if (world) bridge.jump?.(s)
                else visit(at(s))
              }}
              turn={(to) => {
                bridge.aim = to
                if (world) bridge.turn?.()
                else visit(at(year))
              }}
            />
          </Suspense>
        </Safe>
      )}
      {failed !== undefined && planet && (
        <div className="alert plate" role="alert">
          The map for {say(failed)} did not load.
          <button className="text" onClick={() => void go(failed)}>
            Try again
          </button>
        </div>
      )}
      {broken && (
        <div className="alert plate" role="alert">
          Part of the planet did not load.
          <button className="text" onClick={() => location.reload()}>
            Reload
          </button>
        </div>
      )}
    </>
  )
}
