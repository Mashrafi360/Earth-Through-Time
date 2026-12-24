import { useEffect, useMemo } from 'react'
import pairs from '../../research/pairs.json'
import { clear, go, overlay, pose, useDirector } from '../app/director'
import { Foot } from '../app/Foot'
import { note, useRoute } from '../app/route'
import { low, useSize } from '../app/size'
import { settle } from '../world/seat'
import { cities, entity, type Cities } from '../library/records'
import { useRecord } from '../library/useRecord'
import { MODERN, timeline } from '../dates'
import { amid, say, survey } from '../time/words'
import { nearest, stacked } from '../app/director'

// Every recorded name of a place, so any of them finds it.
const names = [
  ...cities
    .reduce(
      (m, [id, name]) => m.set(id, [...(m.get(id) ?? []), name]),
      new Map<string, string[]>(),
    )
    .entries(),
]
  .map(([id, l]) => [id, l.join(' / ')])
  .sort((a, b) => a[1].localeCompare(b[1]))
const chosen = [
  'istanbul',
  'beijing',
  'dhaka',
  'kyoto',
  'accra',
  'mexico-city',
  'rome',
  'site-petra',
].filter((id) => names.some(([k]) => k === id))
export function City() {
  const { query } = useRoute(),
    { ready, year, geometry, failed: noMap } = useDirector(),
    size = useSize(),
    { value: all, failed, retry } = useRecord<Cities>('cities'),
    id = names.some(([k]) => k === query.get('place'))
      ? query.get('place')!
      : 'istanbul',
    rows = useMemo(
      () =>
        [...(all?.[id] ?? [])].sort(
          (a, b) => (a.year || MODERN) - (b.year || MODERN),
        ),
      [all, id],
    ),
    want = Number(query.get('x')) || 0,
    row = rows.find((r) => (r.year || MODERN) === want) ?? rows[0],
    at = row?.year || MODERN,
    // Show the survey of the same date, or the closest one.
    map = at === MODERN || timeline.includes(at) ? at : nearest(at),
    pair = pairs.find((p) => p.place === id)
  useEffect(() => {
    clear()
    return clear
  }, [])
  useEffect(() => {
    if (row) document.title = row.name + ' · Earth Through Time'
  }, [row])
  useEffect(() => {
    if (row) void go(map)
  }, [row, map])
  const [lon, lat] = row?.point ?? []
  useEffect(() => {
    if (!ready || lon === undefined || !row) return
    const slim = stacked()
    void pose(
      settle({
        lon,
        lat,
        zoom: 4.2,
        tilt: 26,
        flat: 0,
        x: slim ? 0 : 0.24,
        // The middle of the strip between the tabs and the words.
        y: slim ? 0.28 + 81 / low() - 0.5 : 0.02,
        fit: 1,
      }),
      1700,
    )
    overlay?.set({
      pins: [{ id, at: [lon, lat], label: row.name, kind: 'here' }],
    })
  }, [ready, id, lon, lat, row, size])
  const choose = (place: string) => note('#/compare?tab=places&place=' + place)
  const p = entity(row?.entity)
  return (
    <>
      <section className="city">
        <label className="choose">
          <span className="hidden">City</span>
          <select value={id} onChange={(e) => choose(e.target.value)}>
            {names.map(([k, n]) => (
              <option key={k} value={k}>
                {n}
              </option>
            ))}
          </select>
        </label>
        {row ? (
          <>
            <h1
              key={row.name}
              style={
                {
                  '--n': Math.max(
                    ...row.name.split(/[ -]/).map((w) => w.length),
                  ),
                } as React.CSSProperties
              }
            >
              {row.name}
            </h1>
            <p className="lede">
              {row.capital ? 'Recorded as a capital' : 'Recorded settlement'},{' '}
              {say(at)}
              {p || row.country ? (
                <>
                  ,{' '}
                  {p ? <a href={'#/profile/' + p.id}>{p.name}</a> : row.country}
                </>
              ) : null}
              {'. '}
              {!/^GW/.test(row.note ?? '') && row.note}
            </p>
            <ol className="records">
              {rows.map((r) => {
                const y = r.year || MODERN
                return (
                  <li key={y}>
                    <button
                      aria-pressed={r === row}
                      onClick={() =>
                        note(`#/compare?tab=places&place=${id}&x=${y}`)
                      }
                    >
                      <b>{say(y)}</b>
                      <span>
                        {r.name}
                        {entity(r.entity) || r.country
                          ? ', ' + (entity(r.entity)?.name ?? r.country)
                          : ''}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
            <p className="fine">
              {/^GW/.test(row.note ?? '') && row.note + '. '}
              Each line is a separate record. The years between them are not
              covered, and the point is approximate.
              {pair && (
                <>
                  {' '}
                  <a href={'#/compare?tab=photos&pair=' + pair.id}>
                    See {pair.title} then and now
                  </a>
                  .
                </>
              )}
            </p>
            <p className="globe">
              {geometry?.year === map && year === map
                ? `Map of ${amid(map)}, ${survey(map).source}` +
                  (map === at ? '' : `, the closest survey to ${amid(at)}`)
                : noMap === map
                  ? `The map of ${amid(map)} did not load`
                  : 'Loading the map of ' + amid(map)}
            </p>
          </>
        ) : failed ? (
          <p role="alert">
            The city records did not load.{' '}
            <button className="text" onClick={retry}>
              Try again
            </button>
          </p>
        ) : (
          <p>Loading</p>
        )}
        {(row || failed) && (
          <>
            <h2>More cities</h2>
            <ul className="picks">
              {chosen
                .filter((k) => k !== id)
                .map((k) => (
                  <li key={k}>
                    <button className="text" onClick={() => choose(k)}>
                      {names.find(([n]) => n === k)![1]}
                    </button>
                  </li>
                ))}
            </ul>
          </>
        )}
      </section>
      {(row || failed) && <Foot />}
    </>
  )
}
