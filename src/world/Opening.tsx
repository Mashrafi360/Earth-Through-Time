import { useEffect, useRef, useState, type RefObject } from 'react'
import { current, go, planet, pose, still, useDirector } from '../app/director'
import { Icon } from '../app/Icon'
import { periodOf, periods, type Period } from '../time/periods'
import { scenes, type Scene } from './scenes'
import { horizon } from './seat'

// How long the globe rests on one age, and how long the page takes to clear.
const HOLD = 5600,
  LEAVE = 340,
  FLIGHT = 2100
const inside = (p: Period) =>
  scenes.flatMap((s, i) => (periodOf(s.year) === p ? [i] : []))

// The Earth from close by. The year rises behind it like a sun, and someone
// small crosses the horizon. The globe then turns to the next age.
export function Opening({
  start,
  begun,
  show,
  playing,
  play,
}: {
  // Goes on to the map.
  start: () => void
  // The page is on its way to the map, so nothing may turn any more.
  begun: RefObject<boolean>
  // Says which scene is on, and whether its traveller is in sight.
  show: (scene: Scene, up: boolean) => void
  playing: boolean
  play: (on: boolean) => void
}) {
  const { ready, sheet } = useDirector(),
    // Whoever comes back from the map begins in the age they were in.
    [n, set] = useState(() => inside(periodOf(current().year))[0] ?? 0),
    // The globe has arrived.
    [here, arrive] = useState(false),
    // It has arrived once, so its edge stays where it is from now on.
    [settled, settle] = useState(false),
    [next, leave] = useState<number>(),
    first = useRef(!ready),
    from = useRef<number>(undefined),
    s = scenes[n],
    up = settled && next === undefined
  useEffect(() => show(s, up), [s, up, show])
  // Turn to the scene, change the map on the way, then rest.
  useEffect(() => {
    if (!ready || begun.current) return
    let live = true
    planet?.rotate(0)
    void Promise.all([
      go(
        s.year,
        first.current ? undefined : { x: innerWidth / 2, y: innerHeight / 2 },
      ),
      pose(horizon(s, sheet), first.current ? 0 : FLIGHT),
    ]).then(() => {
      if (!live) return
      arrive(true)
      settle(true)
    })
    first.current = false
    return () => {
      live = false
    }
  }, [s, ready, begun, sheet])
  useEffect(() => {
    const seat = () => {
      const { lon, ...rest } = horizon(s, sheet)
      // The slow turn goes on from where it is.
      planet?.seat(playing ? rest : { lon, ...rest })
    }
    addEventListener('resize', seat)
    return () => removeEventListener('resize', seat)
  }, [s, sheet, playing])
  useEffect(() => {
    // A slow device shows a still globe, which is sharper than a moving one.
    planet?.rotate(playing && here && planet.swift ? 0.8 : 0)
  }, [playing, here])
  useEffect(() => {
    if (next === undefined) return
    const t = setTimeout(
      () => {
        if (begun.current) return
        arrive(false)
        leave(undefined)
        set(next)
      },
      still.matches ? 0 : LEAVE,
    )
    return () => clearTimeout(t)
  }, [next, begun])
  useEffect(() => {
    const then = (n + 1) % scenes.length
    if (!playing || !here) return
    const t = setTimeout(() => leave(then), HOLD)
    return () => clearTimeout(t)
  }, [playing, here, n])
  const turn = (to: number) => {
    const i = (to + scenes.length) % scenes.length
    if (i !== n) leave(i)
  }
  const pick = (p: Period) => {
    const all = inside(p)
    // A second press on the same age shows its other scene.
    turn(
      all.includes(n)
        ? all[(all.indexOf(n) + 1) % all.length]
        : (all[n < periods.length ? 0 : 1] ?? all[0]),
    )
  }
  return (
    <div
      className={
        'horizon' +
        (here && next === undefined ? ' here' : '') +
        (next === undefined ? '' : ' leaving')
      }
    >
      {/* A sideways swipe turns to another age. Any other touch goes on. */}
      <div
        className="sky"
        onPointerDown={(e) => {
          from.current = e.clientX
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerUp={(e) => {
          const by = e.clientX - (from.current ?? e.clientX)
          if (e.pointerType === 'mouse' || Math.abs(by) < 36) start()
          else turn(n + (by < 0 ? 1 : -1))
        }}
        onWheel={start}
      />
      <div className="dusk" />
      <div className="lead">
        <p className="display">Earth Through Time</p>
        <h1>Five thousand years of history on one globe</h1>
        <button className="solid" onClick={start}>
          Start exploring
        </button>
      </div>
      <div className="reel">
        <button
          className="square"
          onClick={() => play(!playing)}
          aria-label={playing ? 'Pause' : 'Play'}
        >
          <Icon name={playing ? 'pause' : 'play'} />
        </button>
        <ul>
          {periods.map((p) => {
            const on = p === periodOf(scenes[next ?? n].year)
            return (
              <li key={p.id}>
                <button
                  aria-label={p.name}
                  aria-current={on || undefined}
                  onClick={() => pick(p)}
                >
                  <i
                    key={next ?? n}
                    className={
                      !on
                        ? ''
                        : !playing
                          ? 'full'
                          : here && next === undefined
                            ? 'fills'
                            : ''
                    }
                    style={{ animationDuration: HOLD + 'ms' }}
                  />
                  <span>{p.name}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
