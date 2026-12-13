import { useState } from 'react'
import pairs from '../../research/pairs.json'
import { href, type Options, type Change } from './model'
import { url } from '../library/records'
export function Photos({
  o,
  set,
  embedded = false,
}: {
  o: Options
  set: Change
  embedded?: boolean
}) {
  const pair = pairs.find((p) => p.id === o.pair) ?? pairs[0]
  const [split, slide] = useState(
      Math.max(1, Math.min(99, Number(o.split) || 50)),
    ),
    [side, toggle] = useState(o.view === 'side')
  const [previous, remember] = useState(o.view + ':' + o.split + ':' + pair.id)
  const current = o.view + ':' + o.split + ':' + pair.id
  if (previous !== current) {
    remember(current)
    slide(Math.max(1, Math.min(99, Number(o.split) || 50)))
    toggle(o.view === 'side')
  }
  const [failed, fail] = useState<string[]>([])
  const swipe = pair.aligned && !side
  const [a, b] = pair.images
  return (
    <section className="cpPhotos">
      {!embedded && (
        <div className="cpControls">
          <select
            aria-label="Image pair"
            value={pair.id}
            onChange={(e) => {
              slide(50)
              toggle(false)
              set({ pair: e.target.value, view: '', split: '' })
            }}
          >
            {pairs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          {pair.aligned && (
            <button
              onClick={() => {
                toggle(!side)
                if (!embedded) set({ view: side ? '' : 'side' }, true)
              }}
            >
              {swipe ? 'Side by side' : 'Swipe'}
            </button>
          )}
        </div>
      )}
      <small>
        {pair.aligned
          ? 'Satellite sequence · shared frame'
          : 'Photographs · different viewpoints'}
      </small>
      <h2>{pair.title}</h2>
      <p>{pair.story}</p>
      <div
        className={swipe ? 'cpSwipe' : 'cpTwo'}
        style={{ '--split': split + '%' } as React.CSSProperties}
      >
        {pair.images.map((i) => (
          <div key={i.id} className="cpPhoto">
            {failed.includes(i.id) ? (
              <p>Image unavailable · {i.description}</p>
            ) : (
              <img
                src={'/pairs/' + i.id + '.webp'}
                alt={pair.title + ' · ' + i.description}
                onError={() => fail((f) => [...f, i.id])}
              />
            )}
            <b>{'observed' in i ? String(i.observed) : i.year}</b>
          </div>
        ))}
        {swipe && (
          <input
            type="range"
            aria-label="Image divider"
            value={split}
            min="1"
            max="99"
            onChange={(e) => slide(+e.target.value)}
            onPointerUp={(e) => {
              if (!embedded) set({ split: e.currentTarget.value }, true)
            }}
            onKeyUp={(e) => {
              if (!embedded) set({ split: e.currentTarget.value }, true)
            }}
          />
        )}
      </div>
      <div className="cpTwo cpCaptions">
        {[a, b].map((i) => (
          <p key={i.id}>
            <strong>{'observed' in i ? String(i.observed) : i.year}</strong> ·{' '}
            {i.description}
            <br />
            <a href={i.source}>{i.creator} →</a> ·{' '}
            <a href={i.terms}>{i.license}</a>
          </p>
        ))}
      </div>
      {pair.place && !embedded && (
        <a href={href('places', { place: pair.place })}>Follow this place →</a>
      )}{' '}
      {pair.entity && <a href={url(pair.entity)}>Explore the profile →</a>}
      <details>
        <summary>About these views</summary>Resized WebP reproductions.{' '}
        {pair.aligned
          ? 'Satellite views show the same region. Season, sensor and processing may change colors. The divider supports visual inspection only. NASA imagery used for factual illustration without endorsement.'
          : 'The camera positions differ. Compare the subject without inferring geometric change.'}
      </details>
    </section>
  )
}
