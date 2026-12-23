import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { Icon } from '../app/Icon'
import {
  clear,
  current,
  curtain,
  frame,
  go,
  label,
  lean,
  overlay,
  planet,
  pose,
  seat,
  shift,
  speak,
  still,
  useDirector,
  wantedBy,
  worn,
} from '../app/director'
import { at, enter, note, shut, stops, useRoute, visit } from '../app/route'
import { MODERN } from '../dates'
import { useResize, useWindow } from '../app/size'
import { hush, zoomAt } from '../app/Stage'
import { Step } from '../app/Step'
import { River } from '../time/River'
import { link, moment, onMap, tour as tourOf, when } from '../time/moments'
import { periodOf } from '../time/periods'
import { say } from '../time/words'
import type { Cities } from '../library/records'
import { useRecord } from '../library/useRecord'
import type { Place } from '../planet/geometry'
import { clamp, distance } from '../planet/camera'
import { around } from './annals'
import { beats, startOf, stay } from './beats'
import { Chronicle, Event } from './Event'
import { collect, extras, trading, type Extra } from './extras'
import { Finds, Thing } from './Finds'
import { Opening } from './Opening'
import { Polity, Roster } from './Plate'
import { Gist, Teller } from './Teller'
import './world.css'
import type { Scene } from './scenes'
import { Traveller } from './Traveller'
import { CLOSER, home, rest, roomy, sheet as spread, unrolled } from './seat'
import { findsAt, thingAt } from './things'

// The first hint goes away for good once someone has opened something.
const HINT = 'ett-hint'
const learned = () => {
  try {
    return !!localStorage.getItem(HINT)
  } catch {
    return false
  }
}
const learn = () => {
  try {
    localStorage.setItem(HINT, '1')
  } catch {
    // Private windows may refuse. The hint then simply stays.
  }
}
export type WorldEvents = {
  pick?: (p?: Place, pin?: string, at?: [number, number]) => void
  touch?: () => void
  // Hold whatever moves by itself.
  wait?: () => void
  jump?: (y: number) => void
  // A place to face, kept until the globe is there to turn.
  aim?: { lon: number; lat: number; zoom: number }
  turn?: () => void
  tell?: (p: Place) => string
  over?: (p?: Place) => void
}
export const bridge: WorldEvents = {}

// What is known about each trading place shown for this date.
function Trade({ year }: { year: number }) {
  const [list, set] = useState<Awaited<ReturnType<typeof trading>>>([])
  useEffect(() => {
    let live = true
    trading(year).then(
      (l) => live && set(l),
      () => {},
    )
    return () => {
      live = false
    }
  }, [year])
  return (
    <ul className="finds">
      {list.map((f) => (
        <li key={f.id}>
          <b>{f.title}</b>
          {f.detail!.replace(
            / · (.)/,
            (_, c: string) => '. ' + c.toUpperCase(),
          )}{' '}
          <a href={f.url}>Source</a>
        </li>
      ))}
    </ul>
  )
}

export function World() {
  const route = useRoute(),
    wanted = wantedBy(route),
    // An address without a year is the opening.
    intro = wanted === undefined,
    code = !intro && route.parts[1] ? Number(route.parts[1]) : undefined,
    event = intro ? undefined : moment(route.query.get('event')),
    tour = event && tourOf(route.query.get('tour')),
    { year, geometry, loading, failed, sheet, ready, close } = useDirector(),
    [playing, play] = useState(intro && !still.matches),
    // What history tells right now. It stays when it is paused.
    [step, tell] = useState<number>(),
    // The globe has come to it.
    [reached, reach] = useState<number>(),
    [held, hold] = useState(false),
    clock = useRef({ step: -1, left: 0 }),
    [menu, setMenu] = useState(false),
    [unrolls, setFlat] = useState(false),
    // Without WebGL there is only the flat map.
    flat = unrolls || sheet,
    [on, setOn] = useState<Set<Extra>>(new Set(['cities'])),
    [missing, setMissing] = useState<string[]>([]),
    [fresh, setFresh] = useState(() => !learned()),
    scene = useRef<Scene>(undefined),
    [rider, ride] = useState<{ by: string; up: boolean; n: number }>(),
    tools = useRef<HTMLDivElement>(null),
    {
      value: cities,
      failed: noCities,
      retry: moreCities,
    } = useRecord<Cities>('cities')
  // Another address asks for another map before that one is on its way.
  const fits = geometry?.year === year && (intro || wanted === year),
    place = fits ? geometry.places.find((p) => p.gwcode === code) : undefined,
    // A thing stays open only while it stands on the shelf of this date.
    thing =
      intro || event
        ? undefined
        : findsAt(year).find((f) => f.id === route.query.get('thing')),
    // One panel at a time: a place, an event, a thing or one of two lists.
    side =
      intro || event || thing || code !== undefined
        ? undefined
        : (['events', 'places'] as const).find(
            (s) => s === route.query.get('show'),
          ),
    coming = loading && !fits,
    open =
      !!event ||
      !!thing ||
      side === 'events' ||
      // The globe stays aside while the map of a list or a place loads.
      (side === 'places' && (fits || coming)) ||
      (code !== undefined && (!!place || coming)),
    kept = step !== undefined && beats[step].year === wanted ? step : undefined,
    // It makes way for a closer look at the map.
    beat = kept !== undefined && (playing || !close) ? beats[kept] : undefined,
    // Nothing else moves or asks for attention then.
    calm = playing && !!beat && !open,
    // A pause on the way there shows it too.
    there = !!beat && !loading && (reached === step || !calm),
    period = periodOf(year),
    headline = around(year, 1)[0]
  useWindow()

  // Settle the scene once when it opens.
  useEffect(() => {
    clear()
    document.title = 'Earth Through Time'
    const { lon, lat, zoom } = bridge.aim ?? { lon: 42, lat: 24, zoom: 1 }
    setTimeout(() => (bridge.aim = undefined))
    // The opening places the globe itself.
    if (!intro) void pose({ lon, lat, zoom, tilt: lean(zoom), ...home() })
    return () => {
      clear()
      curtain(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useLayoutEffect(() => curtain(intro), [intro])
  // The large year belongs to what is told: an open event, or one that history
  // has come to.
  const spoken = event?.year ?? beat?.m?.year ?? (calm ? year : undefined)
  useLayoutEffect(() => speak(spoken), [spoken])
  // The name in the corner leads back to the opening, also from here. Start,
  // Forward or a link to a year leave it again.
  const [was, setWas] = useState({ intro, open })
  if (was.intro !== intro || was.open !== open) {
    setWas({ intro, open })
    if (was.intro !== intro) {
      play(intro && !still.matches)
      setMenu(false)
      tell(undefined)
      if (intro) {
        setFlat(false)
        // The next traveller begins its own way.
        ride(undefined)
      }
    } else if (open) {
      // History waits for whoever reads.
      play(false)
      setMenu(false)
    }
  }
  useEffect(() => {
    if (wanted === undefined) return
    const { year, failed } = current()
    // Another page may have lent the map its own colours.
    if (wanted !== year || failed === year || !worn(wanted)) void go(wanted)
  }, [wanted])
  useEffect(() => {
    // Whoever asks for less movement while it runs gets it at once.
    const calm = () => still.matches && play(false)
    still.addEventListener('change', calm)
    return () => still.removeEventListener('change', calm)
  }, [])
  useEffect(() => {
    document.title = (intro ? '' : say(year) + ' · ') + 'Earth Through Time'
  }, [year, intro])
  const start = useCallback(() => {
    hush()
    enter(at(current().year))
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [])
  // Opening something from the bare map is a step that Back takes again. From
  // one thing to the next it stays the same step.
  const reveal = useCallback(
      (hash: string) => (intro || !open ? enter : note)(hash),
      [intro, open],
    ),
    dismiss = useCallback(() => shut(at(current().year)), [])
  const show = useCallback((s: Scene, up: boolean) => {
    scene.current = s
    // It keeps going while it sinks, and the next one comes up in its place.
    ride((r) => (up ? { by: s.by, up, n: (r?.n ?? 0) + 1 } : r && { ...r, up }))
  }, [])
  // Under the map nobody rides. Its last traveller sinks first.
  useEffect(() => {
    if (intro) return
    const t = setTimeout(() => ride(undefined), 400)
    return () => clearTimeout(t)
  }, [intro])
  const travel = useCallback(
    (y: number, x?: number, c?: number) => {
      // Whoever moves along the timeline while history plays stays with it.
      if (calm && c === undefined) tell(startOf(y))
      else {
        play(false)
        tell(undefined)
        planet?.rotate(0)
      }
      if (intro) enter(at(y, c))
      else if (c !== undefined) note(at(y, c))
      // An open list stays open and shows the new date.
      else if (side) note(at(y) + '?show=' + side)
      else shut(at(y))
      void go(y, x === undefined ? undefined : { x, y: innerHeight - 60 })
    },
    [intro, side, calm],
  )
  // Play goes on where it was paused, or starts with the map in view.
  const run = useCallback(() => {
    if (playing) return play(false)
    const from =
        kept === beats.length - 1 ||
        (kept === undefined && year === stops.at(-1))
          ? 0
          : (kept ?? startOf(year)),
      y = beats[from].year
    tell(from)
    if (y !== year) void go(y)
    shut(at(y))
    play(true)
  }, [playing, kept, year])
  // Where the planet stands, as a globe or as a flat map.
  const stand = (open = false) => (flat ? unrolled(open) : home(open))
  const world = (level = flat) =>
    level
      ? { zoom: 1, tilt: 0, lat: 0, lon: 11, ...unrolled() }
      : { zoom: 1, tilt: 0, lat: 24, ...home() }
  // The space bar plays and pauses, as it does for films. Where it presses a
  // button or scrolls a list it does only that.
  useEffect(() => {
    if (intro) return
    const key = (e: KeyboardEvent) => {
      if (
        e.key !== ' ' ||
        e.repeat ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        open ||
        !(e.target as Element).matches('body, #main, .sphere')
      )
        return
      e.preventDefault()
      run()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [intro, open, run])
  // The screen of a phone stays awake while history plays.
  useEffect(() => {
    if (!calm) return
    let live = true,
      lock: { release: () => Promise<void> } | undefined
    navigator.wakeLock?.request('screen').then(
      (l) => {
        lock = l
        if (!live) void l.release()
      },
      () => {},
    )
    return () => {
      live = false
      void lock?.release()
    }
  }, [calm])
  // The globe turns until the place looks at the reader.
  useEffect(() => {
    if (!calm || !ready) return
    let live = true
    const m = beat?.m,
      v = planet?.view,
      to = m && {
        lon: m.at[0],
        // The card stands above the place and needs the room there.
        lat: clamp(m.at[1] + 7, -30, 42),
      },
      way = to && v ? distance([v.lon, v.lat], [to.lon, to.lat]) : 0.6
    planet?.rotate(0)
    void pose(flat ? world() : { ...world(), ...to }, 1300 + way * 500).then(
      () => {
        if (!live) return
        reach(step)
        // It keeps turning a little, where the drawing is fast enough to stay
        // sharp.
        if (!flat && planet?.swift) planet.rotate(1.4)
      },
    )
    return () => {
      live = false
      planet?.rotate(0)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calm, step, ready, flat])
  // And then to the next one. A map that did not load holds everything up until
  // somebody tries again.
  const ticking = calm && there && !held && failed === undefined
  useEffect(() => {
    if (!ticking) return
    const c = clock.current
    if (c.step !== step) {
      c.step = step!
      c.left = stay(beats[step!])
    }
    const began = performance.now(),
      next = beats[step! + 1],
      t = setTimeout(() => {
        if (!next) return play(false)
        tell(step! + 1)
        if (next.year === year) return
        void go(next.year)
        note(at(next.year))
      }, c.left)
    return () => {
      clearTimeout(t)
      c.left = Math.max(2200, c.left - (performance.now() - began))
    }
  }, [ticking, step, year])
  // Selection drives the camera.
  useEffect(() => {
    planet?.select(place?.gwcode)
    if (!place) return
    const view = frame(place, stand(true), 5)
    void pose(flat ? { ...view, zoom: view.zoom! * CLOSER, tilt: 0 } : view)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place?.gwcode, year])
  // An event turns the globe to where it happened.
  useEffect(() => {
    if (!event || !ready) return
    learn()
    const [lon, lat] = event.at
    void pose(
      {
        lon,
        lat,
        zoom: flat ? 2.1 * CLOSER : 2.1,
        tilt: flat ? 0 : lean(2.1),
        ...stand(true),
      },
      1500,
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event, ready])
  // An object turns it to the part of the world it comes from.
  useEffect(() => {
    if (!thing || !ready) return
    learn()
    void pose(
      {
        lon: thing.lon,
        lat: flat ? 0 : Math.max(-40, Math.min(48, thing.lat)),
        zoom: 1,
        tilt: 0,
        ...stand(true),
      },
      1500,
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thing?.id, ready])
  useEffect(() => {
    if (!ready || place || event || thing || intro) return
    shift(stand(open), 900)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, place, event, thing?.id, ready, intro])
  useResize(() => {
    if (!intro) seat(stand(open))
  })
  // The flat map shows all of itself from the start.
  useEffect(() => {
    if (sheet && !intro && !open) void pose(world())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheet])
  // Leaving the opening pulls back until the whole globe is in sight.
  const near = useRef(intro)
  useEffect(() => {
    const s = scene.current
    if (near.current && !intro && s && !place && !event && !thing)
      void pose(
        flat ? world() : { ...world(), lon: s.lon, lat: clamp(s.lat, -8, 24) },
        1900,
      )
    near.current = intro
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intro])
  useEffect(() => {
    if (intro || calm) {
      overlay?.set({ pins: [], lines: [], names: !intro })
      return
    }
    let live = true
    void collect(on, year, cities).then(({ pins, lines, missing }) => {
      if (!live) return
      overlay?.set({
        pins: [
          // First in the list, first to be named. The open event always has its
          // pin, even when an address asks for it on another date.
          ...[...new Set([...(event ? [event] : []), ...onMap(year)])]
            // The one that history has told has its card.
            .filter((m) => open || m !== beat?.m)
            .map((m) => ({
              id: 'event/' + m.id,
              at: m.at,
              // Without the day, which its page tells.
              label: `${m.title}, ${when({ ...m, day: undefined })}`,
              kind: m === event ? ('here' as const) : ('event' as const),
              // The headline beside the globe has a name already.
              quiet: !close && m !== event,
            })),
          ...pins.map((p) => ({
            ...p,
            quiet: !close && (p.kind === 'city' || p.kind === 'capital'),
          })),
        ],
        names: true,
        lines,
      })
      setMissing(missing)
    })
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, year, cities, ready, event, close, intro, calm, open, beat?.m])
  const choose = useCallback(
    (p?: Place) => {
      play(false)
      setMenu(false)
      if (!p) return dismiss()
      learn()
      setFresh(false)
      reveal(at(current().year, p.gwcode))
    },
    [dismiss, reveal],
  )
  // Escape closes the panel, wherever the keyboard is on this page.
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]'))
        dismiss()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [open, dismiss])
  useEffect(() => {
    bridge.pick = (p, pin) => {
      const told = pin?.startsWith('event/') && moment(pin.slice(6))
      if (told) {
        play(false)
        reveal(link(told))
      } else if (pin?.startsWith('city/'))
        visit(
          '#/compare?tab=places&place=' + pin.slice(5) + '&x=' + current().year,
        )
      // Ports and markets have a label but no page of their own.
      else if (!pin) choose(p)
    }
    bridge.touch = () => {
      if (intro) return start()
      // A hand on the globe takes over.
      play(false)
      if (!fresh) return
      // Whoever has turned the globe needs no hint about it.
      learn()
      setFresh(false)
    }
    bridge.wait = () => play(false)
    bridge.jump = (y) => travel(y)
    bridge.turn = () => {
      const { lon, lat, zoom } = bridge.aim!
      bridge.aim = undefined
      // Leaving the opening must not turn the globe back to its last scene.
      near.current = false
      play(false)
      if (intro) start()
      else dismiss()
      planet?.rotate(0)
      void pose({
        lon,
        lat,
        zoom,
        tilt: flat ? 0 : lean(zoom),
        ...(flat ? unrolled() : home()),
      })
    }
    return () => {
      bridge.pick =
        bridge.touch =
        bridge.wait =
        bridge.jump =
        bridge.turn =
          undefined
    }
  }, [choose, dismiss, flat, fresh, intro, reveal, start, travel])
  // The list of layers closes like any menu.
  useEffect(() => {
    if (!menu) return
    const out = (e: PointerEvent) => {
        if (!tools.current?.contains(e.target as Node)) setMenu(false)
      },
      key = (e: KeyboardEvent) => {
        if (e.key !== 'Escape') return
        setMenu(false)
        tools.current
          ?.querySelector<HTMLElement>('[aria-expanded=true]')
          ?.focus()
      }
    addEventListener('pointerdown', out)
    addEventListener('keydown', key)
    return () => {
      removeEventListener('pointerdown', out)
      removeEventListener('keydown', key)
    }
  }, [menu])
  const count = onMap(year).length,
    options = extras.filter((x) => x.when(year)),
    layers = !!missing.length || (noCities && on.has('cities')),
    unroll = () => {
      const next = !flat
      learn()
      setFresh(false)
      planet?.rotate(0)
      setFlat(next)
      void pose(world(next))
    }
  return (
    <main
      id="main"
      className={
        'world' +
        (close ? ' close' : '') +
        (open ? ' open' : '') +
        (flat ? ' flat' : '') +
        (beat?.m ? ' told' : '') +
        (intro ? ' intro' : '')
      }
      tabIndex={-1}
    >
      {!intro && <div className="sill" aria-hidden="true" />}
      {rider && (
        <Traveller
          key={rider.n}
          by={rider.by}
          up={rider.up && intro}
          halt={!playing}
        />
      )}
      {intro ? (
        <Opening start={start} show={show} playing={playing} play={play} />
      ) : (
        <div className="around">
          <h1 className="hidden">The world, {say(year)}</h1>
          {/* The card on the globe names the event that history tells. */}
          {headline && !beat?.m && (
            <a href={headline.href}>
              <b>{headline.title}</b>
              <span>
                {headline.when}
                <i>, {headline.detail}</i>
              </span>
            </a>
          )}
          {beat?.m && there && !flat && roomy() && (
            <Gist key={beat.m.id} m={beat.m} />
          )}
          {!calm && (
            <button
              className="text"
              onClick={() => reveal(at(year) + '?show=events')}
            >
              {count > 1 ? count + ' events around this time' : 'All events'}
            </button>
          )}
        </div>
      )}
      <p className="hidden" role="status">
        {/* The opening changes by itself, so it stays quiet here. */}
        {intro
          ? ''
          : loading
            ? 'Loading map'
            : calm && beat?.m
              ? there && `${when(beat.m)}: ${beat.m.title}`
              : geometry &&
                `${say(year)}, ${geometry.places.length} mapped areas`}
      </p>
      {!intro && !open && beat?.m && there && (
        <Teller
          key={beat.m.id}
          m={beat.m}
          time={stay(beat)}
          running={ticking}
          hold={hold}
        />
      )}
      {!intro && !open && !close && !calm && (
        <Finds
          year={year}
          flat={flat}
          pick={(id) => reveal(thingAt(id, year))}
        />
      )}
      {!intro && fresh && !open && !close && !beat && (
        <p className="hint" style={{ left: (flat ? spread() : rest()).x }}>
          {flat ? 'Drag to move the map.' : 'Drag to turn the globe.'}{' '}
          {matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click'} a coloured
          area to see who ruled it.
        </p>
      )}
      {!intro && !open && (
        <div className="tools" ref={tools}>
          {menu && (
            <div className="popover plate" role="group" aria-label="Map tools">
              <div className="views">
                <button className="key" onClick={() => zoomAt(1.6)}>
                  <Icon name="plus" />
                  Closer
                </button>
                <button className="key" onClick={() => zoomAt(1 / 1.6)}>
                  <Icon name="minus" />
                  Further
                </button>
                {!sheet && (
                  <button className="key" onClick={unroll}>
                    <Icon name={flat ? 'globe' : 'sheet'} />
                    {flat ? 'Globe' : 'Flat map'}
                  </button>
                )}
              </div>
              {layers && (
                <p role="alert">
                  {[...(noCities ? ['Cities on record'] : []), ...missing].join(
                    ' and ',
                  )}{' '}
                  did not load.{' '}
                  <button
                    className="text"
                    onClick={() => {
                      if (noCities) moreCities()
                      setOn(new Set(on))
                    }}
                  >
                    Try again
                  </button>
                </p>
              )}
              {options.length ? (
                options.map((x) => (
                  <Fragment key={x.id}>
                    <label>
                      <input
                        type="checkbox"
                        checked={on.has(x.id)}
                        onChange={() => {
                          // Roman roads need a closer look to be read.
                          if (x.id === 'roman' && !on.has(x.id) && !flat)
                            void pose({ lon: 17, lat: 40, zoom: 2.5 })
                          setOn((s) => {
                            const n = new Set(s)
                            if (!n.delete(x.id)) n.add(x.id)
                            return n
                          })
                        }}
                      />
                      <span>
                        {x.name}
                        <small>{x.text}</small>
                      </span>
                    </label>
                    {x.id === 'markets' && on.has(x.id) && (
                      <Trade year={year} />
                    )}
                  </Fragment>
                ))
              ) : (
                <p>No extra layers for this date.</p>
              )}
              <button
                className="text"
                disabled={!fits}
                onClick={() => reveal(at(year) + '?show=places')}
              >
                {fits
                  ? `List of ${geometry.places.length} places`
                  : 'No map for this date'}
              </button>
              <button
                className="text"
                onClick={() => reveal(at(year) + '?show=events')}
              >
                List of all events
              </button>
              <a className="text" href={'#/time/' + period.id}>
                More about this time
              </a>
              <a
                className="text"
                href="#/compare?tab=maps"
                onClick={(e) => {
                  // Keep the reader's own view for the comparison.
                  const v = planet?.view
                  e.currentTarget.href =
                    '#/compare?tab=maps&x=' +
                    (year === MODERN ? 1914 : year) +
                    '&y=' +
                    MODERN +
                    (v
                      ? '&c=' +
                        [v.lon, v.lat, Math.max(1.2, v.zoom)]
                          .map((n) => +n.toFixed(2))
                          .join(',')
                      : '')
                }}
              >
                Compare this map with today’s
              </a>
              <a className="text" href="#/numbers">
                See the world in numbers
              </a>
            </div>
          )}
          {/* These come out once the map is close enough to need them. */}
          {close && !menu && (
            <>
              <button
                className="square"
                onClick={() => zoomAt(1.6)}
                aria-label="Zoom in"
              >
                <Icon name="plus" />
              </button>
              <button
                className="square"
                onClick={() => zoomAt(1 / 1.6)}
                aria-label="Zoom out"
              >
                <Icon name="minus" />
              </button>
              <button
                className="square"
                onClick={() =>
                  void pose({
                    zoom: 1,
                    tilt: 0,
                    ...stand(),
                  })
                }
                aria-label="Show the whole world"
                title="Show the whole world"
              >
                <Icon name="globe" />
              </button>
            </>
          )}
          <button
            className="open"
            aria-pressed={menu}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
            aria-label="Map tools"
          >
            <Icon name="layers" />
            <span>Map tools</span>
          </button>
        </div>
      )}
      {!intro && (
        <div className="river">
          <div className="keys">
            <Step
              className="step"
              way="left"
              label="Earlier date"
              end={year === stops[0]}
              go={() => travel(stops[stops.indexOf(year) - 1])}
            />
            <button
              className="square"
              onClick={run}
              aria-label={playing ? 'Pause' : 'Play history'}
            >
              <Icon name={playing ? 'pause' : 'play'} />
            </button>
            <Step
              className="step"
              way="right"
              label="Later date"
              end={year === stops.at(-1)}
              go={() => travel(stops[stops.indexOf(year) + 1])}
            />
          </div>
          <River year={year} go={(y, x) => travel(y, x)} />
        </div>
      )}
      {place && geometry && (
        <Polity
          key={place.gwcode}
          place={place}
          year={year}
          geometry={geometry}
          close={dismiss}
          go={(y, c) => travel(y, undefined, c)}
        />
      )}
      {event && !place && (
        <Event
          m={event}
          tour={tour}
          year={year}
          close={dismiss}
          step={(m) => note(link(m, tour?.id))}
        />
      )}
      {side === 'events' && <Chronicle year={year} close={dismiss} />}
      {side === 'places' && fits && (
        <Roster geometry={geometry} year={year} close={dismiss} pick={choose} />
      )}
      {thing && (
        <Thing
          id={thing.id}
          year={year}
          close={dismiss}
          step={(id) => note(thingAt(id, year))}
        />
      )}
      {failed !== undefined && (
        <div className="alert plate" role="alert">
          The map for {say(failed)} did not load.
          <button className="text" onClick={() => void go(failed)}>
            Try again
          </button>
        </div>
      )}
      {code !== undefined && fits && !place && (
        <div className="alert plate" role="status">
          That territory is not on this map.
          <button className="text" onClick={dismiss}>
            Clear
          </button>
        </div>
      )}
    </main>
  )
}
export { label }
