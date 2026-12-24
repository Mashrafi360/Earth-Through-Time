import { alone } from '../dates'
import type { Work } from '../visual/catalog'
import { src, srcset } from '../world/art'
// Rows that fill the width without cropping a single work.
export function Wall({
  works,
  open,
  height = 280,
}: {
  works: Work[]
  open: (id: string) => void
  height?: number
}) {
  return (
    <ul
      className="wall"
      style={{ '--tall': height + 'px' } as React.CSSProperties}
    >
      {works.map((w) => {
        const v = w.variants.at(-1)!,
          r = v.w / v.h
        return (
          <li
            key={w.id}
            data-work={w.id}
            style={{ '--r': r } as React.CSSProperties}
          >
            <button
              onClick={() => open(w.id)}
              aria-label={`${w.title} ${alone(w.date)}`}
            >
              <img
                src={src(w, 360)}
                srcSet={srcset(w)}
                sizes={`(max-width: 720px) 90vw, ${Math.round(height * r * 1.3)}px`}
                width={v.w}
                height={v.h}
                alt={w.alt}
                loading="lazy"
                decoding="async"
              />
              <span>
                <b>{w.title}</b> {alone(w.date)}
              </span>
            </button>
          </li>
        )
      })}
      <li className="rest" aria-hidden="true" />
    </ul>
  )
}
