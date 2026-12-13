import { Sheet } from './library/Panels'
import { Teaser } from './library/Library'
import { mapped } from './library/records'
import { caption, extra } from './library/extra'
import { MODERN } from './dates'
import { ArrowLeft, ChevronRight, Info, Landmark, X } from 'lucide-react'
import { source, statuses, type Territory } from './data/political'
import { nameOf, guides } from './data/names'
import type { AtlasState } from './useAtlas'
import type { Navigate } from './Timeline'
type Props = {
  atlas: AtlasState
  go: Navigate
  open: boolean
  toggle: () => void
  info: () => void
}
export function Attribution() {
  return (
    <>
      <h2>Political geography</h2>
      <Legend />
      <p>
        <a href={source.url}>CShapes 2.0 · ETH Zurich</a> · Schvitz, Rüegger,
        Girardin, Cederman, Weidmann & Gleditsch (2022). Adapted from the{' '}
        <a href={source.url + 'cshapes_2.0.tar.gz'}>GW archive</a> with
        simplified outlines and edited display names.{' '}
        <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
          CC BY-NC-SA 4.0
        </a>
        . Noncommercial use only. Share adaptations alike.
      </p>
      <p>
        {source.method} {source.limitations}
      </p>
      <p>
        Partial global coverage. No fill means no mapped record, without
        implications about habitation or sovereignty. A dashed line marks a
        territory with partly undefined boundaries. Solid lines follow the
        dataset’s convention and may still be disputed. The modern relief,
        waterways and shores can differ from historical conditions.
      </p>
      <p>
        Estimated boundaries, disputed claims and unresearched areas cannot be
        separated further where the source lacks flags. Colors distinguish
        units, not alliances or cultural influence.
      </p>
    </>
  )
}
export function Legend() {
  return (
    <div className="legend">
      <span>Mapped unit</span>
      <span>Partly undefined</span>
      <span>No record · relief only</span>
    </div>
  )
}
export function HistoryPanel({ atlas: a, go, open, toggle, info }: Props) {
  const { year, snapshot, territory: r } = a
  const extended = year && extra(year)
  const roman = !!extended && extended.source === 'awmc'
  const reconstruction = !!extended && extended.source === 'clio'
  const modern = year === MODERN
  const title = r
    ? nameOf(r, year!)
    : modern
      ? 'Modern world'
      : reconstruction
        ? 'Historical extents'
        : roman
          ? 'Roman world'
          : extended
            ? 'Regional Europe'
            : 'Political atlas'
  const ruler = snapshot?.rows.find((x) => String(x.gwcode) === r?.owner)
  const byName = (x: Territory, y: Territory) =>
    nameOf(x, year!).localeCompare(nameOf(y, year!))
  return (
    <>
      <button className="mobileIndex" onClick={toggle} aria-expanded={open}>
        <Landmark />
        {title}
        <ChevronRight />
      </button>
      {open && (
        <aside aria-label="Political atlas" key={r?.fid ?? year}>
          <Sheet title={title} />
          <button
            className="close"
            title="Close political atlas"
            onClick={toggle}
          >
            <X size={18} />
          </button>
          {!r && !reconstruction && !roman && (
            <div
              className="art"
              role="img"
              aria-label="AI-generated decorative mountain valley"
            />
          )}
          <div className="indexBody politicalBody">
            {r && (
              <button className="back" onClick={() => go(a.requested)}>
                <ArrowLeft size={16} />
                All territories
              </button>
            )}
            <small>
              {snapshot
                ? extended
                  ? caption(year!)
                  : '1 January ' + year
                : 'Political geography'}
            </small>
            <h1>{title}</h1>
            {a.loading ? (
              <p>Loading boundaries…</p>
            ) : a.error ? (
              <p>Snapshot unavailable.</p>
            ) : !year ? (
              <p>
                No supported political map. The terrain is a modern reference.
              </p>
            ) : r ? (
              <>
                <p>
                  {r.external?.type ??
                    (r.status !== 'external' ? statuses[r.status] : '')}
                  {ruler && ruler !== r && (
                    <>
                      {' '}
                      · Linked by the source to{' '}
                      <button
                        className="link inline"
                        onClick={() => go(a.requested, ruler.gwcode)}
                      >
                        {nameOf(ruler, year!)}
                      </button>
                    </>
                  )}
                </p>
                <Teaser p={mapped(year!, r.gwcode)} year={year!} />
                <a
                  className="studyLink"
                  href={
                    '#/compare?tab=maps&x=' +
                    a.requested +
                    '&left=' +
                    r.gwcode +
                    '&c=' +
                    r.center.join(',') +
                    ',5'
                  }
                >
                  Compare maps →
                </a>
                <p className="boundaryNote">
                  {r.external
                    ? reconstruction
                      ? 'Reconstructed extent · precision varies.'
                      : roman
                        ? 'Dashed · estimated extent.'
                        : modern
                          ? 'Generalized de facto boundaries. Claims differ.'
                          : 'European portion only.'
                    : r.b_def
                      ? 'Generalized legal boundary. Disputes and effective control may differ.'
                      : 'Partly undefined boundary.'}
                </p>
                <details className="recordDetails">
                  <summary>Boundary evidence</summary>
                  {r.external ? (
                    <p>
                      {r.external.note}{' '}
                      {r.b_def
                        ? 'Generalized outline.'
                        : !reconstruction && !roman
                          ? 'Dashed · disputed or indeterminate status.'
                          : ''}{' '}
                      {reconstruction
                        ? 'Cliopatria · CC BY 4.0'
                        : roman
                          ? 'AWMC · ODbL 1.0'
                          : modern
                            ? 'Source conventions may differ from other claims.'
                            : ''}{' '}
                      Record {r.external.key}.
                    </p>
                  ) : (
                    <>
                      {!r.b_def && (
                        <p>
                          Dashes apply to the whole outline because individual
                          uncertain segments are unknown.
                        </p>
                      )}
                      <p>
                        Dataset label (may be retrospective) · {r.country_name}
                        <br />
                        GW {r.gwcode} · Record {r.fid}
                      </p>
                      {guides[r.gwcode] && (
                        <a
                          href={
                            'https://history.state.gov/countries/' +
                            guides[r.gwcode]
                          }
                        >
                          Historical naming reference
                        </a>
                      )}
                    </>
                  )}
                </details>
              </>
            ) : (
              <>
                {reconstruction && (
                  <div className="mapLegend">
                    <span>Estimated reach</span>
                    <span>Group or culture</span>
                  </div>
                )}
                <p>
                  {modern
                    ? 'May 2022 edition · Generalized de facto boundaries. Claims differ.'
                    : extended
                      ? reconstruction
                        ? 'Partial coverage'
                        : roman
                          ? 'Estimated Roman extent · dashed. Unfilled areas lack coverage.'
                          : 'Selected European territories only. Blank areas lack data.'
                      : 'Partial global coverage'}{' '}
                  · Modern relief · {snapshot?.rows.length} units.
                </p>
                {extended ? (
                  <p>
                    {!reconstruction && 'Color separates units. '}
                    {modern
                      ? 'Dashed outlines flag disputed or indeterminate units.'
                      : ''}{' '}
                    Unfilled land has no record. Some names are retrospective.
                  </p>
                ) : (
                  <Legend />
                )}
              </>
            )}
            <button className="link cite" onClick={info}>
              <Info size={16} />
              {modern
                ? 'Natural Earth'
                : extended
                  ? reconstruction
                    ? 'Cliopatria'
                    : roman
                      ? 'AWMC · ODbL'
                      : 'CShapes-Europe'
                  : 'CShapes 2.0'}{' '}
              · Sources & legend
            </button>
            {!r && snapshot && (
              <div className="territories">
                <button
                  className="skip"
                  onClick={() =>
                    document.querySelector<HTMLElement>('.dateButton')?.focus()
                  }
                >
                  Skip list to timeline
                </button>
                {[...snapshot.rows].sort(byName).map((t) => (
                  <button key={t.fid} onClick={() => go(a.requested, t.gwcode)}>
                    {nameOf(t, year!)}
                    <ChevronRight size={15} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>
      )}
    </>
  )
}
