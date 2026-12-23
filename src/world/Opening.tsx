import { useEffect, useRef, useState } from 'react'
import {
  current,
  go,
  planet,
  pose,
  seat,
  still,
  useDirector,
} from '../app/director'
import { Icon } from '../app/Icon'
import { useResize } from '../app/size'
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
  show,
  playing,
  play,
}: {
  // Goes on to the map.
  start: () => void
  // Says which scene is on, and whether its traveller is in sight.
  show: (scene: Scene, up: boolean) => void
  playing: boolean
  play: (on: boolean) => void
}) {
  const { ready, seen, sheet, year } = useDirector(),
    // Whoever comes back from the map begins in the age they were in.
    [n, set] = useState(() => inside(periodOf(current().year))[0] ?? 0),
    // The globe has arrived.
    [here, arrive] = useState(false),
    // It has arrived once, so its edge stays where it is from now on.
    [settled, settle] = useState(false),
    [next, leave] = useState<number>(),
    first = useRef(!ready),
    finger = useRef<{ id: number; x: number }>(undefined),
    s = scenes[n],
    // The old year stays down until the new one is there to rise.
    gone = next !== undefined || (settled && year !== s.year),
    up = settled && seen && !gone
  useEffect(() => show(s, up), [s, up, show])
  // Turn to the scene, change the map on the way, then rest.
  useEffect(() => {
    if (!ready) return
    let live = true
    planet?.rotate(0)
    const land = () => pose(horizon(s, sheet), first.current ? 0 : FLIGHT)
    void Promise.all([
      go(
        s.year,
        first.current ? undefined : { x: innerWidth / 2, y: innerHeight / 2 },
      ),
      // If something else moves the globe on its way, it sets out once more.
      land().then((there) => there || (live && land())),
    ]).then(([, there]) => {
      if (!live) return
      first.current = false
      // Without its horizon in place nobody can cross it.
      if (!there) return
      arrive(true)
      settle(true)
    })
    return () => {
      live = false
    }
  }, [s, ready, sheet])
  // In a window of another size the horizon stands elsewhere. The slow turn
  // goes on from where it is.
  useResize(() => {
    const { x, y, fit, flat } = horizon(s, sheet)
    if (ready) seat({ x, y, fit, flat })
  })
  useEffect(() => {
    // A slow device shows a still globe, which is sharper than a moving one.
    planet?.rotate(playing && here && planet.swift ? 0.8 : 0)
  }, [playing, here])
  useEffect(() => {
    if (next === undefined) return
    const t = setTimeout(
      () => {
        arrive(false)
        leave(undefined)
        set(next)
      },
      still.matches ? 0 : LEAVE,
    )
    return () => clearTimeout(t)
  }, [next])
  useEffect(() => {
    if (!playing || !here || next !== undefined) return
    const t = setTimeout(() => leave((n + 1) % scenes.length), HOLD)
    return () => clearTimeout(t)
  }, [playing, here, n, next])
  // The scene on show, or the one that is about to be.
  const now = next ?? n
  const turn = (to: number) => {
    const i = (to + scenes.length) % scenes.length
    // Back to the one that was just leaving, so it stays.
    leave(i === n ? undefined : i)
  }
  const pick = (p: Period) => {
    const all = inside(p)
    // A second press on the same age shows its other scene.
    turn(
      all.includes(now)
        ? all[(all.indexOf(now) + 1) % all.length]
        : (all[now < periods.length ? 0 : 1] ?? all[0]),
    )
  }
  return (
    <div
      className={
        'horizon' + (here && !gone ? ' here' : '') + (gone ? ' leaving' : '')
      }
    >
      {/* A sideways swipe turns to another age. Any other touch goes on. */}
      <div
        className="sky"
        onPointerDown={(e) => {
          if (e.button) return
          // Two fingers want to come closer, and that is what the map is for.
          if (finger.current) return start()
          finger.current = { id: e.pointerId, x: e.clientX }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerUp={(e) => {
          if (finger.current?.id !== e.pointerId) return
          const by = e.clientX - finger.current.x
          finger.current = undefined
          if (e.pointerType === 'mouse' || Math.abs(by) < 36) start()
          else turn(now + (by < 0 ? 1 : -1))
        }}
        onPointerCancel={() => (finger.current = undefined)}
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
            const on = p === periodOf(scenes[now].year)
            return (
              <li key={p.id}>
                <button
                  aria-label={p.name}
                  aria-current={on || undefined}
                  onClick={() => pick(p)}
                >
                  <i
                    key={now}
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
