import { alone } from '../dates'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from '../app/Icon'
import { enter, here, note, shut, useRoute } from '../app/route'
import { Step } from '../app/Step'
import { entity } from '../library/records'
import type { Work } from '../visual/catalog'
import { srcset } from '../world/art'

// The work a page shows large. It is part of the address, so Back closes it
// and a link can open it.
export function useWork() {
  const open = useRoute().query.get('work') ?? undefined
  return {
    open,
    show: (id: string) => (open ? note : enter)(here({ work: id })),
    close: () => shut(here({ work: undefined })),
  }
}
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
    { parts } = useRoute(),
    [broken, setBroken] = useState<string>(),
    i = list.findIndex((w) => w.id === id),
    w = list[i]
  // Closing before the page forgets it hands focus back to where it was.
  useLayoutEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
    return () => d?.close()
  }, [])
  // A link to a work that is not here opens the page without it.
  useEffect(() => {
    if (!w) close()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w])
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
      // Some browsers close it without asking first.
      onClose={close}
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
    >
      {/* First in the page, so the dialog does not open at a link far below. */}
      <div className="flip">
        <Step
          way="left"
          label="Previous work"
          end={!list[i - 1]}
          go={() => step(-1)}
        />
        <span>
          {i + 1} of {list.length}
        </span>
        <Step
          way="right"
          label="Next work"
          end={!list[i + 1]}
          go={() => step(1)}
        />
        <button className="square" onClick={close} aria-label="Close work">
          <Icon name="close" />
        </button>
      </div>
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
            onError={() => setBroken(w.id)}
          />
        </div>
        <figcaption>
          {broken === w.id && <p role="alert">The picture did not load.</p>}
          <h2>{w.title}</h2>
          <p>{w.caption}</p>
          <dl>
            <dt>Made</dt>
            <dd>{alone(w.date)}</dd>
            {w.depicted &&
              w.depicted !== w.date &&
              !w.depicted.startsWith('Object period') && (
                <>
                  <dt>Shows</dt>
                  <dd>{alone(w.depicted)}</dd>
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
            {w.facts && (
              <>
                <dt>Facts</dt>
                <dd>
                  <a href={w.facts[1]}>{w.facts[0]}</a>
                </dd>
              </>
            )}
          </dl>
          <p className="fine">{w.note}</p>
          {/* Its own story is the page below. */}
          {p && parts[0] !== p.id && (
            <a className="text" href={'#/profile/' + p.id}>
              More from {p.name}
            </a>
          )}
        </figcaption>
      </figure>
    </dialog>
  )
}
