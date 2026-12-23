import { useCover } from '../app/director'
import { periods } from '../time/periods'
import { Cut } from '../world/things'
import { heroes } from './cast'
import { Hall } from './Frame'
import { paint } from './spans'
import './explore.css'

// The first page of Explore: seven times, each a sheet of its own paint.
export default function Explore() {
  useCover('Times', 'night')
  return (
    <Hall here="Times">
      <ol className="times">
        {periods.map((p) => (
          <li key={p.id} style={paint(p)}>
            <a href={'#/time/' + p.id}>
              <span className="when-it-was">{p.dates}</span>
              <h2>{p.name}</h2>
              <span className="gist">{p.text.split(/(?<=\.) /)[0]}</span>
              <span className="cast">
                {heroes[p.id].slice(0, 3).map((id) => (
                  <Cut key={id} id={id} eager />
                ))}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </Hall>
  )
}
