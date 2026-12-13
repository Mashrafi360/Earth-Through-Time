import { Sheet } from './library/Panels'
import { ArrowLeft, Bookmark, ChevronRight, X, Globe2 } from 'lucide-react'
import { places, type Place } from './places'
export function PlaceList({
  items,
  select,
}: {
  items: Place[]
  select: (p: Place) => void
}) {
  return (
    <div className="list">
      {items.map((p) => (
        <button key={p.name} onClick={() => select(p)}>
          <span
            style={{
              backgroundPosition:
                (p.lon + 180) / 3.6 + '% ' + (90 - p.lat) / 1.8 + '%',
            }}
          />
          {p.name}
          <ChevronRight size={16} />
        </button>
      ))}
    </div>
  )
}
type Props = {
  open: boolean
  toggle: () => void
  place?: Place
  select: (p?: Place) => void
  ocean: boolean
  switchTo: (v: boolean) => void
  saved: boolean
  save: () => void
}
export default function Index({
  open,
  toggle,
  place,
  select,
  ocean,
  switchTo,
  saved,
  save,
}: Props) {
  return (
    <>
      <button className="mobileIndex" onClick={toggle} aria-expanded={open}>
        <Globe2 />
        {place?.name ?? 'World overview'}
        <ChevronRight />
      </button>
      {open && (
        <aside aria-label="Geographic index">
          <Sheet title={place?.name ?? 'World overview'} />
          <button
            className="close"
            title="Close geographic index"
            onClick={toggle}
          >
            <X size={18} />
          </button>
          {place ? (
            <div className="detail">
              <button className="back" onClick={() => select()}>
                <ArrowLeft size={17} />
                World overview
              </button>
              <div
                className="crop"
                style={{
                  backgroundPosition:
                    (place.lon + 180) / 3.6 +
                    '% ' +
                    (90 - place.lat) / 1.8 +
                    '%',
                }}
              />
              <small>{place.ocean ? 'Ocean' : 'Geographic region'}</small>
              <h1>{place.name}</h1>
              <p>{place.detail}</p>
              <button className="primary" onClick={save}>
                <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
                {saved ? 'Remove from saved' : 'Save place'}
              </button>
            </div>
          ) : (
            <>
              <div
                className="art"
                role="img"
                aria-label="AI-generated illustration of a mountain valley"
                title="Decorative mountain valley · AI illustration"
              />
              <div className="indexBody">
                <h1>World overview</h1>
                <p>Choose a continent or ocean to explore the map.</p>
                <div className="tabs">
                  <button aria-pressed={!ocean} onClick={() => switchTo(false)}>
                    Continents
                  </button>
                  <button aria-pressed={ocean} onClick={() => switchTo(true)}>
                    Oceans
                  </button>
                </div>
                <PlaceList
                  items={places.filter((p) => !!p.ocean === ocean)}
                  select={select}
                />
              </div>
            </>
          )}
        </aside>
      )}
    </>
  )
}
