import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  clear,
  go,
  overlay,
  phone,
  pose,
  seat,
  useDirector,
} from '../app/director'
import { Icon } from '../app/Icon'
import { Numeral } from '../app/Numeral'
import { at as address, stops } from '../app/route'
import { useResize } from '../app/size'
import { Step } from '../app/Step'
import { link, onMap } from '../time/moments'
import { River } from '../time/River'
import { say } from '../time/words'
import { findsAt, thingAt, Cut } from '../world/things'
import { bridge } from '../world/World'
import { keep, shuffle } from './best'
import { Board, End } from './Parts'
import { Zoom } from './Where'

const ROUNDS = 5,
  // Every map wears the same paint until it is solved.
  PAINT = 1800,
  START = stops[Math.floor(stops.length / 2)]
// One date from each fifth of the timeline, in any order.
const deal = () =>
  shuffle(
    Array.from({ length: ROUNDS }, (_, i) => {
      const n = stops.length / ROUNDS
      return stops[Math.floor((i + Math.random()) * n)]
    }),
  )
const gap = (a: number, b: number) =>
  Math.abs(stops.indexOf(a) - stops.indexOf(b))

// The globe stands right of the question, and on phones above it. The big year
// has the room left of the globe, as set in play.css. Phones have none for it.
function place() {
  const w = innerWidth,
    h = innerHeight,
    slim = phone(),
    top = slim ? 112 : 66,
    foot = h - (slim ? 290 : 98),
    r = Math.max(60, Math.min((foot - top) / 2, w * (slim ? 0.44 : 0.36))),
    middle = Math.min(w * 0.625, Math.max(r + 390, w - r - 224))
  return {
    x: slim ? 0 : w > 1100 ? middle / w - 0.5 : h > 560 ? 0.1 : 0.08,
    y: (top + foot) / 2 / h - 0.5,
    fit: r / (0.41 * Math.min(w, h)),
  }
}
export default function Year() {
  const [n, again] = useState(0)
  return <Rounds key={n} again={() => again(n + 1)} />
}
function Rounds({ again }: { again: () => void }) {
  const [deck] = useState(deal),
    { ready, failed, close } = useDirector(),
    [at, setAt] = useState(0),
    [guess, setGuess] = useState(START),
    [helped, help] = useState(false),
    [results, setResults] = useState<{ off: number; points: number }[]>([]),
    [over, end] = useState<{ fresh: boolean }>(),
    title = useRef<HTMLHeadingElement>(null),
    year = deck[at],
    result = results[at],
    total = results.reduce((n, r) => n + r.points, 0),
    // The first thing on the shelf of that date gives the time away, not the year.
    clue = findsAt(year)[at % Math.max(1, findsAt(year).length)],
    behind = document.getElementById('behind')
  useEffect(() => {
    document.title = 'What year is it? · Earth Through Time'
    clear()
    // The strip answers the hand here, so the globe has nothing to open.
    bridge.pick = () => {}
    return () => {
      bridge.pick = undefined
      clear()
    }
  }, [])
  useEffect(() => {
    if (!ready || over) return
    clear()
    overlay?.set({ names: true, pins: [], chain: [] })
    void go(year, undefined, PAINT)
    void pose({ lon: 42, lat: 24, zoom: 1, tilt: 0, flat: 0, ...place() }, 900)
  }, [ready, year, at, over])
  useResize(() => {
    if (ready && !over) seat(place())
  })
  // The next map takes the keyboard along.
  useEffect(() => {
    if (at) title.current?.focus({ preventScroll: true })
  }, [at])
  if (over)
    return (
      <End
        game="year"
        score={total}
        fresh={over.fresh}
        again={again}
        recap={deck.map((y, i) => ({
          id: String(y),
          href: address(y),
          title: 'The world, ' + say(y),
          note: `${results[i].points} points`,
        }))}
      />
    )
  const answer = () => {
    const off = gap(guess, year)
    setResults([
      ...results,
      { off, points: Math.max(0, 100 - off * 12 - (helped ? 25 : 0)) },
    ])
    // The map puts on the colours of its own time.
    void go(year, { x: innerWidth * 0.6, y: innerHeight * 0.45 })
    title.current?.focus({ preventScroll: true })
  }
  const next = () => {
    if (at + 1 === ROUNDS) {
      clear()
      return end({ fresh: keep('year', total) })
    }
    setAt(at + 1)
    setGuess(START)
    help(false)
  }
  const step = (n: number) => {
    const y = stops[stops.indexOf(guess) + n]
    if (y !== undefined) setGuess(y)
  }
  return (
    <main
      id="main"
      tabIndex={-1}
      className={'game year-game' + (close ? ' close' : '')}
    >
      <Board at={at + 1} of={ROUNDS}>
        {total} points
      </Board>
      <section className="question">
        <div className="says">
          <h1 ref={title} tabIndex={-1}>
            {!result
              ? 'What year is this map?'
              : result.off
                ? `It was ${say(year)}`
                : 'Exactly right'}
          </h1>
          {!result ? (
            <>
              <p>
                Zoom in and read the names. Then slide to the year you think it
                is.
              </p>
              {helped && clue ? (
                <p className="clue">
                  <Cut id={clue.id} eager />
                  <span>
                    People had this then: <b>{clue.name}</b>.
                  </span>
                </p>
              ) : (
                clue && (
                  <button className="text" onClick={() => help(true)}>
                    Hint, costs 25 points
                  </button>
                )
              )}
            </>
          ) : (
            <>
              <p role="status">
                {result.off
                  ? `You said ${say(guess)}. That is ${result.off} ${result.off === 1 ? 'map' : 'maps'} away and gives you ${result.points} points.`
                  : `${say(year)}. That gives you ${result.points} points.`}
              </p>
              {onMap(year).length > 0 && (
                <ul className="then-too">
                  {onMap(year)
                    .slice(0, 2)
                    .map((m) => (
                      <li key={m.id}>
                        <a href={link(m)}>{m.title}</a>
                      </li>
                    ))}
                  {clue && (
                    <li>
                      <a href={thingAt(clue.id, year)}>{clue.name}</a>
                    </li>
                  )}
                </ul>
              )}
            </>
          )}
          {failed === year && (
            <p className="fine" role="alert">
              The map did not load.{' '}
              <button
                className="text"
                onClick={() => void go(year, undefined, PAINT)}
              >
                Try again
              </button>
            </p>
          )}
        </div>
      </section>
      {behind &&
        createPortal(
          <Numeral year={result ? year : guess} faint={!result} />,
          behind,
        )}
      <div className="settle">
        {!result ? (
          <button className="solid" onClick={answer}>
            It is {say(guess).replace(' CE', '')}
          </button>
        ) : (
          <button className="solid" onClick={next}>
            {at + 1 === ROUNDS ? 'See your result' : 'Next map'}
            <Icon name="right" />
          </button>
        )}
      </div>
      <div className="sill" />
      <div className="river" inert={!!result}>
        <div className="keys">
          <Step
            className="step"
            way="left"
            label="Earlier"
            end={guess === stops[0]}
            go={() => step(-1)}
          />
          <Step
            className="step"
            way="right"
            label="Later"
            end={guess === stops.at(-1)}
            go={() => step(1)}
          />
        </div>
        <River year={result ? year : guess} go={setGuess} />
      </div>
      <Zoom />
    </main>
  )
}
