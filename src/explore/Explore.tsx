import { useCover } from '../app/director'
import { periods } from '../time/periods'
import { Cut } from '../world/things'
import { heroes } from './cast'
import { Hall } from './Frame'
import { paint } from './spans'
import './explore.css'

// The first page of the Library: seven times, each an arch with a lamp in it.
export default function Explore() {
  useCover('Times', 'hall')
  return (
    <Hall here="Times">
      <ol className="times">
        {periods.map((p, i) => (
          <li
            key={p.id}
            style={{ ...paint(p), '--i': i } as React.CSSProperties}
          >
            <a href={'#/time/' + p.id}>
              <span className="arch">
                {/* Only the wide arch of a narrow screen has room for three. */}
                {heroes[p.id].slice(0, i ? 1 : 3).map((id) => (
                  <Cut key={id} id={id} eager />
                ))}
              </span>
              <span className="when-it-was">{p.dates}</span>
              <h2>{p.name}</h2>
              <span className="gist">
                {/^.+?\.(?= |$)/.exec(p.text)?.[0] ?? p.text}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </Hall>
  )
}
