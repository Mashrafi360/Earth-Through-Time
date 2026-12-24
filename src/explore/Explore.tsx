import { useCover } from '../app/director'
import { periods } from '../time/periods'
import { Cut, find, fit } from '../world/things'
import { heroes } from './cast'
import { Hall } from './Frame'
import { paint } from './spans'
import './explore.css'

// How wide the first object of a sheet is, and the ones beside it together, in
// hundredths of the box they stand in.
const widths = (cast: string[]) => {
  const [star, ...rest] = cast.map((id) => fit(find(id).ratio, 100).width)
  return { '--star': star, '--rest': rest.reduce((a, b) => a + b, 0) }
}
// The first page of the Library: seven times, each a sheet of its own paint.
export default function Explore() {
  useCover('Times', 'night')
  return (
    <Hall here="Times">
      <ol className="times">
        {periods.map((p) => {
          const cast = heroes[p.id].slice(0, 3)
          return (
            <li key={p.id} style={{ ...paint(p), ...widths(cast) }}>
              <a href={'#/time/' + p.id}>
                <span className="when-it-was">{p.dates}</span>
                <h2>{p.name}</h2>
                <span className="gist">
                  {/^.+?\.(?= |$)/.exec(p.text)?.[0] ?? p.text}
                </span>
                <span className="cast">
                  {cast.map((id) => (
                    <Cut key={id} id={id} eager />
                  ))}
                </span>
              </a>
            </li>
          )
        })}
      </ol>
    </Hall>
  )
}
