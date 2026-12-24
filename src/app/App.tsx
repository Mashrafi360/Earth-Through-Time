import { Suspense, useEffect, useState } from 'react'
import { useRoute, visit, at } from './route'
import { Header } from './Header'
import { Stage } from './Stage'
import { go, nearest, useDirector } from './director'
import { Lost } from './Lost'
import { Numeral } from './Numeral'
import { Name } from '../world/Opening'
import { Sky } from '../world/Sky'
import { ahead, page } from './page'
import './pass'
import { Safe } from './Safe'
import { Versus, mapping } from '../compare/Versus'
import { World, bridge } from '../world/World'
import { amid } from '../time/words'
import './app.css'
// The three words at the top come first, then what they lead to.
const Explore = page(() => import('../explore/Explore'))
const Play = page(() => import('../play/Play'))
const Search = page(() => import('./Search'))
const Time = page(() => import('../explore/Time'))
const People = page(() => import('../explore/People'))
const Journeys = page(() => import('../journeys/Journeys'))
const Story = page(() => import('../story/Story'))
const Happened = page(() => import('../story/Happened'))
const Gallery = page(() => import('../gallery/Gallery'))
const Compare = page(() => import('../compare/Compare'))
const Measure = page(() => import('../measure/Measure'))
const Surprise = page(() => import('../surprise/Surprise'))
const About = page(() => import('../about/About'))

export default function App() {
  const route = useRoute(),
    { year, told, ready, broken, failed, covered, opening, sheet } =
      useDirector(),
    [searching, search] = useState(false)
  // The first page is there, so the others can come. Without the planet in
  // sight nobody waits for it.
  const first = ready || broken || covered
  useEffect(() => {
    if (first) void ahead()
  }, [first])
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
    if (searching) bridge.wait?.()
  }, [searching])
  const world = route.scene === 'world',
    duel = route.scene === 'compare' && mapping(route.query),
    // Two of the games are played on the globe. They name no year here.
    game = route.scene === 'play' && ['where', 'year'].includes(route.parts[0]),
    // Pages that show the planet and leave its troubles to this one.
    planet =
      ['journeys', 'measure', 'about'].includes(route.scene) ||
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
        live={
          !covered &&
          ((world && !opening) || duel || game || route.scene === 'measure')
        }
        behind={
          world ? (
            <>
              {!sheet && (
                <div
                  className={'night' + (opening ? '' : ' faint')}
                  aria-hidden="true"
                >
                  <Sky faint={!opening} />
                </div>
              )}
              {opening ? (
                <Name />
              ) : (
                <Numeral year={told ?? year} map={year} world />
              )}
            </>
          ) : (
            duel && <Versus />
          )
        }
        description={`The world${game ? '' : ', ' + amid(year)}. Arrow keys turn the planet, plus and minus zoom, 0 resets. ${game ? '' : route.scene === 'measure' ? 'The All figures button lists every value.' : 'Map tools has a list of every place.'}`}
        onPick={(p, pin, at) => bridge.pick?.(p, pin, at)}
        onTouch={() => bridge.touch?.()}
        onHover={(p) => bridge.over?.(p)}
        tell={(p) => bridge.tell?.(p)}
      />
      <Header search={() => search(true)} />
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
            <p className="loading" role="status">
              Loading page
            </p>
          }
        >
          {route.scene === 'explore' && <Explore />}
          {route.scene === 'time' && <Time />}
          {route.scene === 'people' && <People />}
          {route.scene === 'play' && <Play />}
          {route.scene === 'profile' && <Story />}
          {route.scene === 'event' && <Happened />}
          {route.scene === 'journeys' && <Journeys />}
          {route.scene === 'compare' && <Compare />}
          {route.scene === 'measure' && <Measure />}
          {route.scene === 'gallery' && <Gallery />}
          {route.scene === 'surprise' && <Surprise />}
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
          <Suspense
            fallback={
              <div className="alert plate late" role="status">
                Loading search
              </div>
            }
          >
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
      {failed !== undefined && planet && !covered && (
        <div className="alert plate" role="alert">
          The map for {amid(failed)} did not load.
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
