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
  nearest,
  overlay,
  planet,
  pose,
  still,
  useDirector,
} from '../app/director'
import { at, note, stops, useRoute, visit, yearOf } from '../app/route'
import { MODERN } from '../dates'
import { useSize } from '../app/size'
import { zoomAt } from '../app/Stage'
import { River } from '../time/River'
import { ageOf } from '../time/ages'
import { link, moment, onMap, tour as tourOf } from '../time/moments'
import { periodOf } from '../time/periods'
import { say } from '../time/words'
import type { Cities } from '../library/records'
import { useRecord } from '../library/useRecord'
import type { Place } from '../planet/geometry'
import { clamp } from '../planet/camera'
import { around } from './annals'
import { Chronicle, Event } from './Event'
import { collect, extras, trading, type Extra } from './extras'
import { Finds, Thing } from './Finds'
import { Opening } from './Opening'
import { Polity, Roster } from './Plate'
import './world.css'
import type { Scene } from './scenes'
import { Traveller } from './Traveller'
import { home, rest, unrolled } from './seat'
import { findsAt, thingAt } from './things'

type Side = 'list' | 'events' | undefined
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
    asked = Number(route.parts[0] || NaN),
    // A link to a year without its own survey opens the closest one.
    wanted =
      yearOf(route.parts[0]) ??
      (Number.isFinite(asked) ? nearest(asked) : undefined),
    code = route.parts[1] ? Number(route.parts[1]) : undefined,
    event = moment(route.query.get('event')),
    tour = event && tourOf(route.query.get('tour')),
    { year, geometry, loading, failed, sheet, ready, close } = useDirector(),
    [intro, setIntro] = useState(wanted === undefined),
    [playing, play] = useState(wanted === undefined && !still.matches),
    [side, setSide] = useState<Side>(),
    [menu, setMenu] = useState(false),
    [unrolls, setFlat] = useState(false),
    // Without WebGL there is only the flat map.
    flat = unrolls || sheet,
    [on, setOn] = useState<Set<Extra>>(new Set(['cities'])),
    [missing, setMissing] = useState<string[]>([]),
    [fresh, setFresh] = useState(() => !learned()),
    scene = useRef<Scene>(undefined),
    [rider, ride] = useState<{ by: string; up: boolean }>(),
    tools = useRef<HTMLDivElement>(null),
    {
      value: cities,
      failed: noCities,
      retry: moreCities,
    } = useRecord<Cities>('cities')
  const fits = geometry?.year === year,
    place = fits ? geometry.places.find((p) => p.gwcode === code) : undefined,
    // A thing stays open only while it stands on the shelf of this date.
    thing = event
      ? undefined
      : findsAt(year).find((f) => f.id === route.query.get('thing')),
    open = !!place || !!event || !!thing || !!side,
    period = periodOf(year),
    headline = around(year, 1)[0]
  useSize()

  // Settle the scene once when it opens.
  useEffect(() => {
    clear()
    document.title = 'Earth Through Time'
    const { lon, lat, zoom } = bridge.aim ?? { lon: 42, lat: 24, zoom: 1 }
    setTimeout(() => (bridge.aim = undefined))
    // The opening places the globe itself.
    if (!intro)
      void pose({ lon, lat, zoom, tilt: lean(zoom), flat: 0, ...home() })
    return () => {
      clear()
      curtain(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useLayoutEffect(() => curtain(intro), [intro])
  // The name in the corner leads back to the opening, also from here.
  const [before, setBefore] = useState(wanted)
  if (before !== wanted) {
    setBefore(wanted)
    if (wanted === undefined) {
      setIntro(true)
      play(!still.matches)
      setSide(undefined)
      setMenu(false)
      setFlat(false)
    } else if (intro) {
      // Forward, or a link to a year, leaves the opening again.
      setIntro(false)
      play(false)
    }
    if (event || route.query.has('thing')) setSide(undefined)
  }
  useEffect(() => {
    if (wanted !== undefined && wanted !== current().year) void go(wanted)
  }, [wanted])
  useEffect(() => {
    document.title = (intro ? '' : say(year) + ' · ') + 'Earth Through Time'
  }, [year, intro])
  const settle = useCallback((y: number, c?: number) => {
    setIntro(false)
    note(at(y, c))
  }, [])
  const begun = useRef(false)
  useEffect(() => {
    if (intro) begun.current = false
  }, [intro])
  const start = useCallback(() => {
    const y = current().year
    begun.current = true
    play(false)
    settle(y)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [settle])
  const show = useCallback((s: Scene, up: boolean) => {
    if (begun.current) return
    scene.current = s
    // It keeps going while it sinks, and the next one comes up in its place.
    ride((r) => (up ? { by: s.by, up } : r && { ...r, up }))
  }, [])
  const travel = useCallback(
    (y: number, x?: number, c?: number) => {
      play(false)
      planet?.rotate(0)
      settle(y, c)
      void go(y, x === undefined ? undefined : { x, y: innerHeight - 60 })
    },
    [settle],
  )
  // Turn slowly while history plays.
  useEffect(() => {
    if (!intro) planet?.rotate(playing && !open ? 3.4 : 0)
  }, [playing, intro, open, ready])
  useEffect(() => {
    if (intro || !playing || loading || !ready) return
    const i = stops.indexOf(year)
    if (i === stops.length - 1) {
      const t = setTimeout(() => play(false), 4200)
      return () => clearTimeout(t)
    }
    const t = setTimeout(
      () => {
        void go(stops[i + 1])
        note(at(stops[i + 1]))
      },
      ageOf(stops[i + 1]) === ageOf(year) ? 2100 : 2900,
    )
    return () => clearTimeout(t)
  }, [playing, year, loading, ready, intro])
  // Selection drives the camera.
  useEffect(() => {
    planet?.select(place?.gwcode)
    if (place)
      void pose({
        ...frame(place, home(true), 5),
        flat: flat ? 1 : 0,
        ...(flat && { tilt: 0 }),
      })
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
        zoom: 2.1,
        tilt: flat ? 0 : lean(2.1),
        flat: flat ? 1 : 0,
        ...home(true),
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
        lat: flat ? 8 : Math.max(-40, Math.min(48, thing.lat)),
        zoom: 1,
        tilt: 0,
        flat: flat ? 1 : 0,
        ...home(true),
      },
      1500,
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thing?.id, ready])
  useEffect(() => {
    if (!ready || place || event || thing || intro) return
    void planet?.fly(flat && !open ? unrolled() : home(open), 900)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, place, event, thing?.id, ready, intro])
  useEffect(() => {
    if (intro) return
    const size = () => planet?.seat(flat && !open ? unrolled() : home(open))
    addEventListener('resize', size)
    return () => removeEventListener('resize', size)
  }, [open, flat, intro])
  const world = (level = flat) =>
    level
      ? { flat: 1, zoom: 1, tilt: 0, lat: 8, lon: 11, ...unrolled() }
      : { flat: 0, zoom: 1, tilt: 0, lat: 24, ...home() }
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
    if (intro) {
      overlay?.set({ pins: [], lines: [], names: false })
      return
    }
    let live = true
    void collect(on, year, cities).then(({ pins, lines, missing }) => {
      if (!live) return
      overlay?.set({
        pins: [
          // First in the list, first to be named. The open event always has its
          // pin, even when an address asks for it on another date.
          ...[...new Set([...(event ? [event] : []), ...onMap(year)])].map(
            (m) => ({
              id: 'event/' + m.id,
              at: m.at,
              label: m.title,
              kind: m === event ? ('here' as const) : ('event' as const),
              // The headline beside the globe has a name already.
              quiet: !close && m !== event,
            }),
          ),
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
  }, [on, year, cities, ready, event, close, intro])
  const choose = useCallback(
    (p?: Place) => {
      play(false)
      setSide(undefined)
      setMenu(false)
      if (p) {
        learn()
        setFresh(false)
      }
      settle(current().year, p?.gwcode)
    },
    [settle],
  )
  useEffect(() => {
    bridge.pick = (p, pin) => {
      const told = pin?.startsWith('event/') && moment(pin.slice(6))
      if (told) {
        play(false)
        visit(link(told))
      } else if (pin?.startsWith('city/'))
        location.hash =
          '#/compare?tab=places&place=' + pin.slice(5) + '&x=' + current().year
      // Ports and markets have a label but no page of their own.
      else if (!pin) choose(p)
    }
    bridge.touch = () => {
      if (intro) start()
      else if (fresh) {
        // Whoever has turned the globe needs no hint about it.
        learn()
        setFresh(false)
      }
    }
    bridge.wait = () => play(false)
    bridge.jump = (y) => travel(y)
    bridge.turn = () => {
      const { lon, lat, zoom } = bridge.aim!
      bridge.aim = undefined
      choose()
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
  }, [choose, flat, fresh, intro, start, travel])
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
        (intro ? ' intro' : '')
      }
      tabIndex={-1}
    >
      {!intro && <div className="sill" aria-hidden="true" />}
      {rider && (
        <Traveller
          key={rider.by}
          by={rider.by}
          up={rider.up && intro}
          halt={!playing}
        />
      )}
      {intro ? (
        <Opening
          start={start}
          begun={begun}
          show={show}
          playing={playing}
          play={play}
        />
      ) : (
        <div className="around">
          <h1 className="hidden">The world, {say(year)}</h1>
          {headline && (
            <a href={headline.href}>
              <b>{headline.title}</b>
              <span>{headline.detail}</span>
            </a>
          )}
          <button
            className="text"
            onClick={() => {
              play(false)
              choose()
              setSide('events')
            }}
          >
            {count > 1 ? count + ' events around this time' : 'All events'}
          </button>
        </div>
      )}
      <p className="hidden" role="status">
        {/* The opening changes by itself, so it stays quiet here. */}
        {intro
          ? ''
          : loading
            ? 'Loading map'
            : geometry &&
              `${say(year)}, ${geometry.places.length} mapped areas`}
      </p>
      {!intro && !open && !close && (
        <Finds
          year={year}
          flat={flat}
          pick={(id) => {
            play(false)
            setSide(undefined)
            setMenu(false)
            note(thingAt(id, year))
          }}
        />
      )}
      {!intro && fresh && !open && !close && (
        <p className="hint" style={{ left: rest().x }}>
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
                onClick={() => {
                  play(false)
                  choose()
                  setSide('list')
                }}
              >
                {fits
                  ? `List of ${geometry.places.length} places`
                  : 'No map for this date'}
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
                    ...(flat ? unrolled() : home()),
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
            <button
              className="square step"
              onClick={() =>
                travel(stops[Math.max(0, stops.indexOf(year) - 1)])
              }
              disabled={year === stops[0]}
              aria-label="Earlier date"
            >
              <Icon name="left" />
            </button>
            <button
              className="square"
              onClick={() => {
                if (!playing) {
                  const from = year === stops.at(-1) ? stops[0] : year
                  if (from !== year) void go(from)
                  setSide(undefined)
                  note(at(from))
                }
                play(!playing)
              }}
              aria-label={playing ? 'Pause' : 'Play history'}
            >
              <Icon name={playing ? 'pause' : 'play'} />
            </button>
            <button
              className="square step"
              onClick={() =>
                travel(
                  stops[Math.min(stops.length - 1, stops.indexOf(year) + 1)],
                )
              }
              disabled={year === stops.at(-1)}
              aria-label="Later date"
            >
              <Icon name="right" />
            </button>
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
          close={() => choose()}
          go={(y, c) => travel(y, undefined, c)}
        />
      )}
      {event && !place && (
        <Event
          m={event}
          tour={tour}
          year={year}
          close={() => choose()}
          step={(m) => {
            play(false)
            note(link(m, tour?.id))
          }}
        />
      )}
      {side === 'events' && (
        <Chronicle year={year} close={() => setSide(undefined)} />
      )}
      {side === 'list' && fits && (
        <Roster
          geometry={geometry}
          year={year}
          close={() => setSide(undefined)}
          pick={choose}
        />
      )}
      {thing && (
        <Thing
          id={thing.id}
          year={year}
          close={() => choose()}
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
          <button className="text" onClick={() => choose()}>
            Clear
          </button>
        </div>
      )}
    </main>
  )
}
export { label }
