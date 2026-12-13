import { useRef, useState, useEffect } from 'react'
import { ChevronDown, ChevronUp, X, MapPin } from 'lucide-react'
import { cities, entity, cityDate, type City } from './records'
import { Collection } from '../visual'
import { Teaser } from './Library'
import { MODERN } from '../dates'
export function Sheet({ title }: { title: string }) {
  const [step, set] = useState(1)
  const origin = useRef(0)
  const handle = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Keep native fling suppression from consuming the first tap after a swipe.
    // Scope this to movement on the grip so the sheet itself still scrolls.
    const grip = handle.current!
    const drag = (event: TouchEvent) => {
      if (event.cancelable && event.touches.length === 1) event.preventDefault()
    }
    grip.addEventListener('touchmove', drag, { passive: false })
    return () => grip.removeEventListener('touchmove', drag)
  }, [])
  return (
    <div
      ref={handle}
      className="grip"
      data-step={step}
      onPointerDown={(e) => {
        origin.current = e.clientY
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerUp={(e) => {
        const dy = origin.current - e.clientY
        if (Math.abs(dy) > 30)
          set(Math.max(0, Math.min(2, step + Math.sign(dy))))
      }}
    >
      <button
        disabled={!step}
        title="Collapse information"
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onClick={() => set(step - 1)}
      >
        <ChevronDown />
      </button>
      <button
        title="Expand information"
        disabled={step === 2}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onClick={() => set(step + 1)}
      >
        <ChevronUp />
      </button>
      <span>{title}</span>
      <span className="sr" aria-live="polite">
        {['Collapsed', 'Partially expanded', 'Fully expanded'][step]}
      </span>
    </div>
  )
}
export function CityPanel({
  c,
  open,
  toggle,
  clear,
  visit,
}: {
  c: City & { id: string }
  visit: (id: string, n: number) => void
  open: boolean
  toggle: () => void
  clear: () => void
}) {
  return (
    <>
      <button className="mobileIndex" aria-expanded={open} onClick={toggle}>
        <MapPin />
        {c.name}
      </button>
      {open && (
        <aside aria-label="City record">
          <Sheet title={c.name} />
          <button
            className="close"
            title="Close city information"
            onClick={toggle}
          >
            <X />
          </button>
          <div className="indexBody politicalBody">
            <button className="back" onClick={clear}>
              ← Back to atlas
            </button>
            <small>{cityDate(c.year)}</small>
            <h1>{c.name}</h1>
            <a
              className="studyLink"
              href={
                '#/compare?tab=places&place=' + c.id + '&x=' + (c.year || 10001)
              }
            >
              Follow through time →
            </a>
            <Collection
              mode="panel"
              place={c.source === 'site' ? c.raw.split(',')[0] : c.name}
            />
            <p>
              {c.capital ? '★ Capital observation' : '● Settlement'}
              {(c.entity || c.country) && ' · '}
              {entity(c.entity)?.name ?? c.country}
            </p>
            <details className="recordDetails">
              <summary>Approximate location</summary>
              <p>
                {c.point[1].toFixed(2)}° latitude, {c.point[0].toFixed(2)}°
                longitude. {c.note}
              </p>
            </details>
            {c.entity && (
              <Teaser
                illustrate={false}
                p={entity(c.entity)}
                year={c.year || MODERN}
              />
            )}
            {cities.filter((x) => x[0] === c.id).flatMap((x) => x[2]).length >
              1 && (
              <details>
                <summary>Other dated observations</summary>
                {cities
                  .filter((x) => x[0] === c.id)
                  .map(([, name, dates]) => (
                    <div key={name}>
                      {name}
                      <div className="chips">
                        {dates.map((n) => (
                          <button
                            key={n}
                            disabled={n === c.year}
                            onClick={() => visit(c.id, n)}
                          >
                            {n < 0 ? cityDate(n) : n || 'Modern'}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
              </details>
            )}
            <p>Source name · {c.raw}</p>
            {c.source === 'site' ? (
              <>
                <a href={c.credit}>UNESCO site history</a> ·{' '}
                <a href={c.locator}>Coordinate reference</a>
              </>
            ) : c.source === 'market' ? (
              <>
                <a href={c.credit}>Trade history →</a> · Natural Earth 5.1.2 ·
                public domain point
              </>
            ) : c.source === 'gw' ? (
              <a href="https://icr.ethz.ch/data/cshapes/">
                CShapes 2.0 · Schvitz et al. · CC BY-NC-SA 4.0
              </a>
            ) : c.source === 'ne' ? (
              <a href="https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-populated-places/">
                Natural Earth 5.1.2 · Public domain
              </a>
            ) : (
              <p>
                <a href={c.source}>Pleiades · {c.credit}</a> ·{' '}
                <a href="https://creativecommons.org/licenses/by/3.0/">
                  CC BY 3.0
                </a>{' '}
                · Representative point, edited label.
              </p>
            )}
          </div>
        </aside>
      )}
    </>
  )
}
export function ExtraSources({
  modern,
  roman,
  clio,
}: {
  modern: boolean
  clio?: boolean
  roman?: boolean
}) {
  if (clio)
    return (
      <section>
        <h2>Reconstructing the past</h2>
        <p>
          Colored areas are selected estimates on modern terrain. Dashes
          indicate political reach. Dotted outlines group settlements or
          cultural areas and do not imply unified rule. Blank areas have no
          record here.
        </p>
        <p>
          The source assigns each shape a range of years. Borders, labels and
          dates can be disputed. Overlaps can reflect different authorities or a
          transition within the year.
        </p>
        <p>
          <a href="https://doi.org/10.1038/s41597-025-04516-9">
            Bennett et al. (2025)
          </a>{' '}
          ·{' '}
          <a href="https://github.com/Seshat-Global-History-Databank/cliopatria">
            Seshat Cliopatria
          </a>{' '}
          · selected and simplified from revision 04b4e06 under{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
        </p>
      </section>
    )
  if (roman)
    return (
      <section>
        <h2>The Roman world</h2>
        <p>
          60 BCE · Republic. 117 and 200 CE · Empire. Dashed shading
          reconstructs approximate extent. No claim of uniform control. Blank
          regions have no coverage. Modern relief.
        </p>
        <p>
          <a href="https://github.com/AWMC/geodata">
            Ancient World Mapping Center
          </a>{' '}
          · Barrington Atlas and © OpenStreetMap contributors. Merged and
          simplified under{' '}
          <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a>.{' '}
          <a href="/maps/NOTICE.txt">Data credits</a>
        </p>
      </section>
    )
  return (
    <>
      <h2>{modern ? 'Modern political reference' : 'Regional Europe'}</h2>
      {modern ? (
        <p>
          <a href="https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries/">
            Natural Earth · Admin 0, 1:50m
          </a>{' '}
          · v5.1.1, May 2022. Public domain. Generalized de facto conventions.
          Includes dependencies and disputed units. This edition is a dated
          reference and omits competing claims. Dashes mark whole units flagged
          for dispute, indeterminacy or breakaway differences.
        </p>
      ) : (
        <p>
          <a href="https://icr.ethz.ch/data/cshapes/">
            CShapes-Europe · ETH Zurich
          </a>{' '}
          · Cederman, Girardin, Müller-Crepon & Pengl (2025). Selected European
          units only, annual intervals, generalized and clipped to the source
          area. No reconstruction of overseas rule. Approximate limits and rival
          claims are unresolved. Adapted under{' '}
          <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
            CC BY-NC-SA 4.0
          </a>
          . Noncommercial use only. Share adaptations alike.
        </p>
      )}
      <p>
        Colors separate records. A dark outline and diamond label mark
        selection. Unfilled areas lack coverage. Solid lines may also be
        contested.
      </p>
    </>
  )
}
