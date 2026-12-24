import { useCover } from '../app/director'
import { periods } from '../time/periods'
import { Sky } from '../world/Sky'
import { Hall } from './Frame'
import { Night, views } from './Night'
import { paint } from './spans'
import './explore.css'

const list = new Intl.ListFormat('en')
// The first page of the Library: seven times under one sky of real stars, each
// lit the way it lit its nights.
export default function Explore() {
  useCover('Times', 'hall')
  return (
    <Hall
      here="Times"
      after={
        <p className="shown-here">
          The seven night views are drawings made for this atlas. They show{' '}
          {list.format(periods.map((p) => views[p.id][1]))}.
        </p>
      }
    >
      <div className="over-all" aria-hidden="true">
        <Sky />
      </div>
      <ol className="times">
        {periods.map((p) => (
          <li key={p.id} style={paint(p)}>
            <a href={'#/time/' + p.id}>
              <Night of={p.id} />
              <span className="words">
                <h2>{p.name}</h2>
                <span className="when-it-was">{p.dates}</span>
                <span className="gist">
                  {/^.+?\.(?= |$)/.exec(p.text)?.[0] ?? p.text}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </Hall>
  )
}
