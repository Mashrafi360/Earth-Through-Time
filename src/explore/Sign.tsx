import { useSeen } from '../app/opened'
import { Outline } from '../app/Outline'
import { Seen } from '../app/Seen'
import { brief, entity, type Summary } from '../library/records'
import type { Work } from '../visual/catalog'
import { pictures, src } from '../world/art'
import { Cut } from '../world/things'
import { made, strewn } from './shapes'
import { dawn } from './spans'

// A society by its largest mapped outline.
export function Sign({ id, works }: { id: string; works?: Work[] }) {
  if (made[id]) return <Cut id={made[id]} />
  const w = entity(id)?.maps.length ? undefined : pictures(works, id)[0]
  return w ? (
    <img src={src(w, 360)} alt="" loading="lazy" decoding="async" />
  ) : (
    <Outline id={id} main={strewn.includes(id)} />
  )
}
// A row of them, each with its name and its dates.
export function Signs({
  of,
  works,
  lit,
}: {
  of: Summary[]
  works?: Work[]
  // On the dark sheet each outline wears the colour of the time it began.
  lit?: boolean
}) {
  const seen = useSeen()
  return (
    <ul className="outlined come">
      {of.map((o, i) => (
        <li key={o.id} style={{ '--i': i } as React.CSSProperties}>
          <a href={'#/profile/' + o.id}>
            <span className="sign" style={lit ? { color: dawn(o) } : undefined}>
              <Sign id={o.id} works={works} />
            </span>
            <b>
              {o.name}
              {seen.has(`people/${o.id}`) && <Seen />}
            </b>
            <small>{brief(o)}</small>
          </a>
        </li>
      ))}
    </ul>
  )
}
