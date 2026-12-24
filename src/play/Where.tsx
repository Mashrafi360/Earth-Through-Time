import { alone } from '../dates'
import { useEffect, useRef, useState } from 'react'
import {
  clear,
  go,
  mapOf,
  overlay,
  planet,
  pose,
  seat,
  stacked,
  useDirector,
} from '../app/director'
import { Icon } from '../app/Icon'
import { mark } from '../app/opened'
import { useResize } from '../app/size'
import { zoomAt } from '../app/Stage'
import { trace } from '../app/trace'
import { get, journeys } from '../discover/routes'
import { between, distance } from '../planet/camera'
import { link, moment, useWords, when } from '../time/moments'
import { amid } from '../time/words'
import { src, srcset, useWorks } from '../world/art'
import { bridge } from '../world/World'
import { keep, shuffle } from './best'
import { Board, End } from './Parts'

type Spot = [lon: number, lat: number]
type Question = {
  id: string
  // A landmark shows a picture and no name. An event shows its title.
  landmark: boolean
  title: string
  place: string
  date: string
  year: number
  at: Spot
  art?: string
  text?: string
  href: string
}
// Buildings and sites people can recognise, by their stop in the picture tours.
const landmarks: Record<string, [name: string, place: string]> = {
    giza: ['The Great Pyramid', 'Giza, Egypt'],
    circle: ['Stonehenge', 'Wiltshire, England'],
    terrace: ['Persepolis', 'Near Shiraz, Iran'],
    gard: ['Pont du Gard', 'Southern France'],
    wall: ['Hadrian’s Wall', 'Northern England'],
    dome: ['Hagia Sophia', 'Istanbul, Turkey'],
    steps: ['Borobudur', 'Central Java, Indonesia'],
    spiral: ['The Great Mosque of Samarra', 'Samarra, Iraq'],
    angkor: ['Angkor Wat', 'Angkor, Cambodia'],
    bayon: ['The Bayon', 'Angkor, Cambodia'],
    bedrock: ['The rock churches of Lalibela', 'Lalibela, Ethiopia'],
    enclosure: ['Great Zimbabwe', 'Southern Zimbabwe'],
    bazaar: ['The temples of Hampi', 'Hampi, India'],
    ridge: ['Machu Picchu', 'Machu Picchu, Peru'],
    earth: ['The Tomb of Askia', 'Gao, Mali'],
    templo: ['The Templo Mayor', 'Mexico City'],
    marble: ['The Taj Mahal', 'Agra, India'],
    tower: ['Tower Bridge', 'London, England'],
    iron: ['The Eiffel Tower', 'Paris, France'],
    gate: ['The Golden Gate Bridge', 'San Francisco, USA'],
    opera: ['Sydney Opera House', 'Sydney, Australia'],
    padma: ['The Padma Bridge', 'Bangladesh'],
  },
  // Events whose titles do not give the country away.
  happenings =
    'writing hammurabi collapse kadesh buddha confucius caesar zero charlemagne magnacarta gutenberg columbus renaissance luther magellan copernicus newton steam vaccine railway darwin electric scramble flight sarajevo penicillin un dna gagarin smallpox web'.split(
      ' ',
    ),
  ROUNDS = 5,
  KM = 6371
function deal(): Question[] {
  const sites = shuffle(Object.keys(landmarks))
      .slice(0, 3)
      .map((id) => {
        const s = get(id)!,
          j = journeys.find((j) => j.ids.includes(id))
        return {
          id,
          landmark: true,
          title: landmarks[id][0],
          place: landmarks[id][1],
          date: s.date,
          year: s.year,
          at: s.point as Spot,
          art: s.art,
          text: s.text,
          href: `#/tours?${j ? `path=${j.id}&` : ''}item=${id}`,
        }
      }),
    told = shuffle(happenings)
      .slice(0, 2)
      .map((id) => {
        const m = moment(id)!
        return {
          id,
          landmark: false,
          title: m.title,
          place: m.place,
          date: when(m),
          year: m.year,
          at: m.at,
          art: m.art,
          href: link(m),
        }
      })
  // It opens with a picture, because that is the easier start.
  return [sites[0], told[0], sites[1], told[1], sites[2]]
}
const worth = (km: number, helped: boolean) =>
  Math.max(
    0,
    Math.round(km <= 150 ? 100 : 100 * Math.exp((150 - km) / 2000)) -
      (helped ? 20 : 0),
  )
// Where the globe rests, clear of the words beside or below it.
function place() {
  if (!stacked())
    return innerHeight < 600
      ? { x: 0.2, y: 0.06, fit: 0.92, tilt: 0, flat: 0 }
      : { x: 0.2, y: 0.03, fit: 1, tilt: 0, flat: 0 }
  // Right below the row with the points. The sheet covers some of the south.
  const fit = 0.86,
    r = 0.41 * fit * Math.min(innerWidth, innerHeight)
  return { x: 0, y: (110 + r) / innerHeight - 0.5, fit, tilt: 0, flat: 0 }
}

export default function Where() {
  const [n, again] = useState(0)
  return <Rounds key={n} again={() => again(n + 1)} />
}
function Rounds({ again }: { again: () => void }) {
  const [deck] = useState(deal),
    { ready, failed, close } = useDirector(),
    { works, failed: noArt, retry: moreArt } = useWorks(),
    { words } = useWords(),
    [at, setAt] = useState(0),
    [pin, setPin] = useState<Spot>(),
    [helped, help] = useState(false),
    [lost, lose] = useState<string>(),
    [results, setResults] = useState<{ km: number; points: number }[]>([]),
    [over, end] = useState<{ fresh: boolean }>(),
    title = useRef<HTMLHeadingElement>(null),
    q = deck[at],
    result = results[at],
    total = results.reduce((n, r) => n + r.points, 0),
    year = mapOf(q.year),
    art = works?.find((w) => w.id === q.art)
  useEffect(() => {
    document.title = 'Where was it? · Earth Through Time'
    clear()
    return clear
  }, [])
  // A fresh globe for every question, with nothing on it that helps.
  useEffect(() => {
    if (!ready || over) return
    clear()
    void go(year)
    overlay?.set({ names: false, pins: [], chain: [] })
    void pose({ lon: 20, lat: 14, zoom: 1, ...place() }, 900)
  }, [ready, year, at, over])
  useResize(() => {
    if (ready && !over) seat(place())
  })
  // The next question takes the keyboard along.
  useEffect(() => {
    if (at) title.current?.focus({ preventScroll: true })
  }, [at])
  useEffect(() => {
    if (over || result) return
    bridge.pick = (_, __, spot) => spot && setPin(spot)
    // Names would answer the question.
    bridge.tell = () => ''
    return () => {
      bridge.pick = bridge.tell = undefined
    }
  }, [over, result])
  useEffect(() => {
    if (!ready || over) return
    overlay?.set({
      pins: [
        ...(pin
          ? [
              {
                id: 'pin',
                at: pin,
                label: 'Your pin',
                kind: result ? ('stop' as const) : ('here' as const),
              },
            ]
          : []),
        ...(result
          ? [{ id: q.id, at: q.at, label: q.title, kind: 'here' as const }]
          : []),
      ],
    })
  }, [ready, pin, result, q, over])
  useEffect(() => {
    if (!result || !pin || over) return
    const apart = (distance(pin, q.at) * 180) / Math.PI,
      [lon, lat] = apart < 130 ? between(pin, q.at, 0.5) : q.at,
      zoom = Math.min(4.5, Math.max(1, 64 / Math.max(1, apart)))
    void planet?.fly({ lon, lat, zoom, tilt: 0 }, 1400)
    overlay?.set({ chain: [pin, q.at] })
    title.current?.focus({ preventScroll: true })
    return trace(0, 1, 1500)
  }, [result, pin, q, over])
  if (over)
    return (
      <End
        game="where"
        score={total}
        fresh={over.fresh}
        again={again}
        recap={deck.map((d, i) => ({
          id: d.id,
          href: d.href,
          title: d.title,
          note: `${d.place}, ${results[i].points} points`,
        }))}
      />
    )
  const answer = () => {
    if (!pin) return
    const km = Math.round(distance(pin, q.at) * KM)
    if (!q.landmark) mark(`event/${q.id}`)
    setResults([...results, { km, points: worth(km, helped) }])
  }
  const next = () => {
    if (at + 1 === ROUNDS) {
      clear()
      return end({ fresh: keep('where', total) })
    }
    setAt(at + 1)
    setPin(undefined)
    help(false)
  }
  return (
    <main
      id="main"
      tabIndex={-1}
      className={'game where-game' + (close ? ' close' : '')}
    >
      <Board at={at + 1} of={ROUNDS}>
        {total} points
      </Board>
      <section className={'question' + (result ? ' done' : '')} key={q.id}>
        {art && lost !== q.id ? (
          <img
            className={result || q.landmark ? 'big' : ''}
            src={src(art, 640)}
            srcSet={srcset(art)}
            sizes="(max-width: 960px) 92vw, 34vw"
            width={art.variants[0].w}
            height={art.variants[0].h}
            alt={result ? art.alt : 'The place in question'}
            onError={() => lose(q.id)}
          />
        ) : (
          // Without its picture this question makes no sense.
          q.landmark && (
            <div className="big blank">
              {noArt || lost === q.id ? (
                <p role="alert">
                  The picture did not load.{' '}
                  <button
                    className="text"
                    onClick={() => {
                      lose(undefined)
                      if (noArt) moreArt()
                    }}
                  >
                    Try again
                  </button>
                </p>
              ) : (
                <p>Loading the picture</p>
              )}
            </div>
          )
        )}
        <div className="says">
          <h1 ref={title} tabIndex={-1}>
            {q.landmark && !result ? 'Where does this stand?' : q.title}
          </h1>
          {!result ? (
            <>
              {!q.landmark && (
                <p>Where did this happen? The date is {q.date}.</p>
              )}
              {q.landmark && helped && (
                <p>
                  This is {q.title.replace(/^The /, 'the ')}. {alone(q.date)}.
                </p>
              )}
              {!q.landmark && helped && <p>{side(q.at)}</p>}
              <div className="acts">
                {pin ? (
                  <button className="solid" onClick={answer}>
                    This is my answer
                  </button>
                ) : (
                  <p className="cue">Pick a spot on the globe</p>
                )}
                <button
                  className="text"
                  onClick={() => {
                    const v = planet?.view
                    if (v)
                      setPin([
                        ((((v.lon + 180) % 360) + 360) % 360) - 180,
                        v.lat,
                      ])
                  }}
                >
                  Pin the middle of the globe
                </button>
                {!helped && (
                  <button className="text" onClick={() => help(true)}>
                    Hint, costs 20 points
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <p className="far" role="status">
                <b className="display">{result.km.toLocaleString('en')} km</b>{' '}
                away, {result.points} points
              </p>
              <p>
                {q.place}. {q.text ?? words?.[q.id]?.what}
              </p>
              <div className="acts">
                <button className="solid" onClick={next}>
                  {at + 1 === ROUNDS ? 'See your result' : 'Next place'}
                  <Icon name="right" />
                </button>
                <a className="text" href={q.href}>
                  Read more
                </a>
              </div>
            </>
          )}
          <p className="fine">
            {failed === year ? (
              <>
                The map did not load.{' '}
                <button className="text" onClick={() => void go(year)}>
                  Try again
                </button>
              </>
            ) : (
              <>
                Map of {amid(year)}, {result ? '' : 'names hidden, '}modern
                coasts.
                {art && result && (
                  <>
                    {' '}
                    Picture: {art.creator || art.provider},{' '}
                    <a href={art.terms}>{art.license}</a>.
                  </>
                )}
              </>
            )}
          </p>
        </div>
      </section>
      <Zoom />
    </main>
  )
}
// Half of the world, for a hint.
const side = ([lon, lat]: Spot) =>
  `It is ${Math.abs(lat) < 23.4 ? 'in the tropics' : lat > 0 ? 'north of the tropics' : 'south of the tropics'}, ${lon < -30 ? 'in the Americas' : lon < 60 ? 'in Europe, Africa or western Asia' : 'in central or eastern Asia or the Pacific'}.`
export const Zoom = () => (
  <div className="tools">
    <button className="square" onClick={() => zoomAt(1.6)} aria-label="Zoom in">
      <Icon name="plus" />
    </button>
    <button
      className="square"
      onClick={() => zoomAt(1 / 1.6)}
      aria-label="Zoom out"
    >
      <Icon name="minus" />
    </button>
  </div>
)
