import { get, journeys } from '../discover/routes'
import { link, moment, type Tour } from '../time/moments'
import type { Work } from '../visual/catalog'
import { src, srcset } from '../world/art'
import { covers } from './cast'
import charts from './charts.json'

export const start = (t: Tour) => link(moment(t.ids[0])!, t.id)
const spots = charts as unknown as Record<string, [x: number, y: number][]>
// The places light up when their map comes into view, once.
const wake = (map: HTMLSpanElement | null) => {
  if (!map) return
  const eye = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return
      map.classList.add('lit-up')
      eye.disconnect()
    },
    { threshold: 0.4 },
  )
  eye.observe(map)
  return () => eye.disconnect()
}
// Two stops in one city are one light.
const places = (id: string) => [
  ...new Map(spots[id].map((p) => [p.join(), p])).values(),
]
// A tour of the globe: a relief map with a light at every place it goes to.
export const TourCover = ({ t, i = 0 }: { t: Tour; i?: number }) => (
  <li style={{ '--i': i } as React.CSSProperties}>
    <a className="tour" href={start(t)}>
      <span className="voyage" ref={wake}>
        <img
          src={`/tours/${t.id}.webp`}
          width="960"
          height="540"
          alt=""
          loading={i < 4 ? 'eager' : 'lazy'}
          decoding="async"
        />
        <svg viewBox="0 0 960 540" aria-hidden="true">
          <radialGradient id={'glow-' + t.id}>
            <stop stopColor="#ffd56a" stopOpacity="0.7" />
            <stop offset="0.5" stopColor="#ffd56a" stopOpacity="0.2" />
            <stop offset="1" stopColor="#ffd56a" stopOpacity="0" />
          </radialGradient>
          {places(t.id).map(([x, y], n) => (
            <g key={n} style={{ '--i': n } as React.CSSProperties}>
              <circle
                className="gleaming"
                cx={x}
                cy={y}
                r="46"
                style={{ fill: `url(#glow-${t.id})` }}
              />
              <circle cx={x} cy={y} r="13" />
            </g>
          ))}
        </svg>
      </span>
      <b>{t.title}</b>
      <span className="text">{t.text}</span>
      <small>{t.ids.length} stops</small>
    </a>
  </li>
)
// A tour in pictures: one of the pictures.
export function PictureCover({
  j,
  works,
  i,
}: {
  j: (typeof journeys)[number]
  works?: Work[]
  i: number
}) {
  const stop = get(covers[j.id]),
    w = works?.find((w) => w.id === stop?.art)
  return (
    <li style={{ '--i': i } as React.CSSProperties}>
      <a className="tour" href={'#/tours?path=' + j.id}>
        <span className="poster">
          {w && (
            <img
              className={'cover-' + j.id}
              src={src(w, 640)}
              srcSet={srcset(w)}
              sizes="(max-width: 720px) 46vw, (max-width: 1100px) 31vw, 23vw"
              alt=""
              loading="lazy"
              decoding="async"
            />
          )}
          {stop?.pair &&
            [0, 1].map((n) => (
              <img
                key={n}
                className={n ? 'since' : ''}
                src={`/pairs/${stop.pair}${n}.webp`}
                alt=""
                loading="lazy"
                decoding="async"
              />
            ))}
        </span>
        <b>{j.title}</b>
        <span className="text">{j.description}</span>
        <small>{j.ids.length} pictures</small>
      </a>
    </li>
  )
}
