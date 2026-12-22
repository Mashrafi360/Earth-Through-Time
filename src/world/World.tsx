import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { Icon } from '../app/Icon'
import {
  clear,
  current,
  frame,
  go,
  label,
  lean,
  nearest,
  overlay,
  phone,
  planet,
  pose,
  still,
  useDirector,
} from '../app/director'
import { at, note, read, stops, useRoute, visit, yearOf } from '../app/route'
import { zoomAt } from '../app/Stage'
import { River } from '../time/River'
import { ageOf } from '../time/ages'
import { link, moment, onMap, tour as tourOf } from '../time/moments'
import { say, survey } from '../time/words'
import type { Cities } from '../library/records'
import { useRecord } from '../library/useRecord'
import type { Place } from '../planet/geometry'
import type { View } from '../planet/camera'
import { around } from './annals'
import { Chronicle, Event } from './Event'
import { collect, extras, trading, type Extra } from './extras'
import { Paints, Polity, Roster } from './Plate'

// The planet sits right of the year on wide screens and under it on phones.
export function home(open: boolean, intro = false): Partial<View> {
  const w = innerWidth,
    h = innerHeight,
    slim = phone(),
    // The band the planet may fill, between the numeral or menu and the river.
    // The opening has more words above it and no headline below.
    top = !slim ? 66 : open ? 56 : intro ? 236 : Math.min(190, h * 0.24),
    foot = !slim
      ? h - (open ? 184 : 98)
      : open
        ? h * 0.38
        : h - (intro ? 150 : 236),
    side = slim ? w * 0.56 : w * 0.36,
    r = Math.max(60, Math.min((foot - top) / 2, side)),
    plate = Math.min(440, Math.max(330, w * 0.34))
  return {
    x: slim ? 0 : open ? -plate / 2 / w : w > 1100 ? 0.125 : 0.1,
    y: (top + foot) / 2 / h - 0.5,
    fit: r / (0.41 * Math.min(w, h)),
  }
}
// The unrolled map keeps clear of the menu and the river.
export function unrolled(): Partial<View> {
  const w = innerWidth,
    h = innerHeight,
    // Wide screens keep a row for the headlines above the map.
    top = phone() || h < 640 ? 76 : 150,
    foot = h - (phone() ? 200 : 186),
    natural = Math.min((w * 0.94) / 2.056, h * 0.8)
  return {
    x: 0,
    y: (top + foot) / 2 / h - 0.5,
    fit: Math.min(1, (foot - top) / natural),
  }
}
type Side = 'list' | 'paint' | 'events' | undefined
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
  pick?: (p?: Place, pin?: string) => void
  touch?: () => void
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
    [flat, setFlat] = useState(false),
    [on, setOn] = useState<Set<Extra>>(new Set(['cities'])),
    [missing, setMissing] = useState<string[]>([]),
    tools = useRef<HTMLDivElement>(null),
    {
      value: cities,
      failed: noCities,
      retry: moreCities,
    } = useRecord<Cities>('cities')
  const fits = geometry?.year === year,
    place = fits ? geometry.places.find((p) => p.gwcode === code) : undefined,
    open = !!place || !!side || !!event

  // Settle the scene once when it opens.
  useEffect(() => {
    clear()
    document.title = 'Earth Through Time'
    const { lon, lat, zoom } = bridge.aim ?? { lon: 42, lat: 24, zoom: 1 }
    setTimeout(() => (bridge.aim = undefined))
    void pose({
      lon,
      lat,
      zoom,
      tilt: lean(zoom),
      flat: 0,
      ...home(false, intro),
    })
    return () => {
      clear()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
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
    if (event) setSide(undefined)
  }
  useEffect(() => {
    if (wanted !== undefined) {
      if (wanted !== current().year) void go(wanted)
      // Only a visit to the opening itself turns the planet back.
      return () => {
        if (read().scene === 'world' && !read().parts[0])
          void pose({
            lat: 24,
            zoom: 1,
            tilt: 0,
            flat: 0,
            ...home(false, true),
          })
      }
    }
  }, [wanted])
  useEffect(() => {
    document.title = (intro ? '' : say(year) + ' · ') + 'Earth Through Time'
  }, [year, intro])
  const settle = useCallback((y: number, c?: number) => {
    setIntro(false)
    note(at(y, c))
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
    planet?.rotate(playing && !open ? 3.4 : intro && !open ? 1.6 : 0)
  }, [playing, intro, open, ready])
  useEffect(() => {
    if (!playing || loading || !ready) return
    const i = stops.indexOf(year)
    if (i === stops.length - 1) {
      const t = setTimeout(() => {
        if (intro) void go(stops[0])
        else play(false)
      }, 4200)
      return () => clearTimeout(t)
    }
    const t = setTimeout(
      () => {
        void go(stops[i + 1])
        if (!intro) note(at(stops[i + 1]))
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
  useEffect(() => {
    if (!ready || place || event) return
    void planet?.fly(flat && !open ? unrolled() : home(open, intro), 900)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, place, event, ready, intro])
  useEffect(() => {
    const size = () =>
      planet?.seat(flat && !open ? unrolled() : home(open, intro))
    addEventListener('resize', size)
    return () => removeEventListener('resize', size)
  }, [open, flat, intro])
  useEffect(() => {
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
              quiet: phone() && m !== event,
            }),
          ),
          ...pins,
        ],
        lines,
      })
      setMissing(missing)
    })
    return () => {
      live = false
    }
  }, [on, year, cities, ready, event])
  const choose = useCallback(
    (p?: Place) => {
      play(false)
      setSide(undefined)
      setMenu(false)
      if (p) learn()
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
      if (intro) {
        play(false)
        settle(current().year)
      }
    }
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
        ...(flat ? unrolled() : home(false)),
      })
    }
    return () => {
      bridge.pick = bridge.touch = bridge.jump = bridge.turn = undefined
    }
  }, [choose, flat, intro, settle, travel])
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
  const news = around(year, phone() ? 1 : 4),
    more = onMap(year).length - news.length,
    info = survey(year),
    age = ageOf(year),
    options = extras.filter((x) => x.when(year))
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
      <div className="sill" aria-hidden="true" />
      {intro ? (
        <div className="lead">
          <h1>Earth Through Time</h1>
          <p>
            Five thousand years of world history on one globe. Choose a date,
            then click a country or an event to read about it.
          </p>
          <div className="acts">
            <button
              className="solid"
              onClick={() => {
                play(false)
                settle(year)
              }}
            >
              Explore the map
            </button>
            <a className="text" href={link(moment('writing')!, 'big')}>
              Take the tour
            </a>
          </div>
        </div>
      ) : (
        <div className="around">
          <h1 className="hidden">The world, {say(year)}</h1>
          {news.length > 0 && (
            <>
              <h2>What was happening</h2>
              <ul>
                {news.map((m) => (
                  <li key={m.id}>
                    <a href={m.href}>
                      <b>{m.title}</b>
                      <span>{m.detail}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
          <button
            className="text"
            onClick={() => {
              play(false)
              choose()
              setSide('events')
            }}
          >
            {more > 0 ? more + ' more, and all events' : 'All events'}
          </button>
          {!learned() && (
            <p className="hint">
              Drag to turn the globe. Click a coloured area to see who ruled it,
              or a dot to see what happened.
            </p>
          )}
        </div>
      )}
      <p className="hidden" role="status">
        {loading
          ? 'Loading map'
          : geometry &&
            `${say(year)}, ${geometry.places.length} mapped areas, ${info.source}`}
      </p>
      <div className="survey">
        <button
          className="text"
          disabled={!fits}
          onClick={() => {
            play(false)
            choose()
            setSide(side === 'list' ? undefined : 'list')
          }}
        >
          {fits
            ? geometry.places.length + ' places on this map'
            : failed === undefined
              ? 'Loading map'
              : 'No map loaded'}
        </button>
        <button
          className="text paint"
          onClick={() => {
            play(false)
            choose()
            setSide(side === 'paint' ? undefined : 'paint')
          }}
        >
          <i className="swatches" aria-hidden="true">
            {age.pigments.map((p) => (
              <i key={p.name} style={{ background: p.hex }} />
            ))}
          </i>
          <span>Painted in </span>
          {age.name}
        </button>
        <a
          className="text twice"
          href={`#/compare?tab=maps&x=${year}&y=${stops[Math.min(stops.length - 1, stops.indexOf(year) + 1)]}`}
        >
          Compare dates
        </a>
        <a className="text" href={info.url}>
          {info.source}
        </a>
      </div>
      {!open && (
        <div className="tools" ref={tools}>
          {menu && (
            <div className="popover plate" role="group" aria-label="Map layers">
              {(missing.length > 0 || (noCities && on.has('cities'))) && (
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
            </div>
          )}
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
          {!sheet && (
            <button
              className="square"
              aria-label={flat ? 'Show as globe' : 'Unroll into a flat map'}
              title={flat ? 'Show as globe' : 'Unroll into a flat map'}
              onClick={() => {
                const next = !flat
                bridge.touch?.()
                planet?.rotate(0)
                setFlat(next)
                void pose(
                  next
                    ? {
                        flat: 1,
                        zoom: 1,
                        tilt: 0,
                        lat: 8,
                        lon: 11,
                        ...unrolled(),
                      }
                    : {
                        flat: 0,
                        zoom: 1,
                        tilt: 0,
                        lat: 24,
                        ...home(false, intro),
                      },
                )
              }}
            >
              <Icon name={flat ? 'globe' : 'sheet'} />
            </button>
          )}
          <button
            className="square"
            aria-pressed={menu}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
            aria-label="Map layers"
            title="Map layers"
          >
            <Icon name="layers" />
          </button>
        </div>
      )}
      <div className="river">
        <div className="keys">
          <button
            className="square step"
            onClick={() => travel(stops[Math.max(0, stops.indexOf(year) - 1)])}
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
                if (!intro) note(at(from))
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
              travel(stops[Math.min(stops.length - 1, stops.indexOf(year) + 1)])
            }
            disabled={year === stops.at(-1)}
            aria-label="Later date"
          >
            <Icon name="right" />
          </button>
        </div>
        <River year={year} go={(y, x) => travel(y, x)} />
      </div>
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
      {side === 'paint' && (
        <Paints year={year} close={() => setSide(undefined)} />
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
