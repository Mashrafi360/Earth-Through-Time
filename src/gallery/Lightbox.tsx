import { useEffect, useRef } from 'react'
import { Icon } from '../app/Icon'
import { entity } from '../library/records'
import type { Work } from '../visual/catalog'
import { srcset } from '../world/art'

// One work, as large as it goes, with who made it and when kept apart from
// what it shows and when it was photographed.
export function Lightbox({
  list,
  id,
  show,
  close,
}: {
  list: Work[]
  id: string
  show: (id: string) => void
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null),
    i = list.findIndex((w) => w.id === id),
    w = list[i]
  useEffect(() => {
    const d = ref.current!
    if (!d.open) d.showModal()
    return () => d.close()
  }, [])
  useEffect(() => {
    // Have the neighbours ready.
    for (const n of [list[i + 1], list[i - 1]])
      if (n) {
        const image = new Image()
        image.sizes = '100vw'
        image.srcset = srcset(n)
      }
  }, [i, list])
  if (!w) return null
  const big = w.variants.at(-1)!,
    p = entity(w.entity)
  const step = (n: number) => list[i + n] && show(list[i + n].id)
  return (
    <dialog
      ref={ref}
      className="sheet lightbox"
      aria-label={w.title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
    >
      <figure>
        <div className="view">
          <img
            key={w.id}
            srcSet={srcset(w)}
            sizes="(max-width: 960px) 100vw, 70vw"
            src={'/visual/' + big.file}
            width={big.w}
            height={big.h}
            style={{ maxWidth: Math.max(big.w * 1.15, 420) }}
            alt={w.alt}
          />
        </div>
        <figcaption>
          <h2>{w.title}</h2>
          <p>{w.caption}</p>
          <dl>
            <dt>Made</dt>
            <dd>{w.date}</dd>
            {w.depicted &&
              w.depicted !== w.date &&
              !w.depicted.startsWith('Object period') && (
                <>
                  <dt>Shows</dt>
                  <dd>{w.depicted}</dd>
                </>
              )}
            <dt>Kind</dt>
            <dd>{w.kind}</dd>
            {w.location && (
              <>
                <dt>Place</dt>
                <dd>{w.location}</dd>
              </>
            )}
            <dt>Maker</dt>
            <dd>{w.creator || 'Not recorded'}</dd>
            <dt>Rights</dt>
            <dd>
              <a href={w.terms}>{w.license}</a>,{' '}
              <a href={w.source}>{w.provider}</a>
              {w.credit ? '. ' + w.credit : ''}
            </dd>
          </dl>
          <p className="fine">{w.note}</p>
          {p && (
            <a className="text" href={'#/profile/' + p.id} onClick={close}>
              More from {p.name}
            </a>
          )}
        </figcaption>
      </figure>
      <div className="flip">
        <button
          className="square"
          onClick={() => step(-1)}
          disabled={!list[i - 1]}
          aria-label="Previous work"
        >
          <Icon name="left" />
        </button>
        <span>
          {i + 1} of {list.length}
        </span>
        <button
          className="square"
          onClick={() => step(1)}
          disabled={!list[i + 1]}
          aria-label="Next work"
        >
          <Icon name="right" />
        </button>
        <button className="square" onClick={close} aria-label="Close work">
          <Icon name="close" />
        </button>
      </div>
    </dialog>
  )
}
