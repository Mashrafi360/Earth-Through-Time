import { wear } from '../app/director'
import { get, journeys } from '../discover/routes'
import { link, moment, type Tour } from '../time/moments'
import type { Work } from '../visual/catalog'
import { src, srcset } from '../world/art'
import { Cut, find, fit } from '../world/things'
import { casts, covers, mood } from './cast'

export const start = (t: Tour) => link(moment(t.ids[0])!, t.id)
// A tour of the globe: things of the time on a sheet in its colours.
export const TourCover = ({ t, i = 0 }: { t: Tour; i?: number }) => (
  <li style={{ '--i': i } as React.CSSProperties}>
    <a className="tour" href={start(t)}>
      <span
        className="poster"
        style={
          {
            ...wear(mood(t)),
            // Wide things get a smaller box, so all of them stay on the sheet.
            '--box': `min(84cqh, ${
              9000 /
              casts[t.id].reduce(
                (n, id) => n + fit(find(id).ratio, 100).width,
                0,
              )
            }cqw)`,
          } as React.CSSProperties
        }
      >
        {casts[t.id].map((id) => (
          <Cut key={id} id={id} />
        ))}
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
