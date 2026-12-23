import { useState } from 'react'
import { useCover, wear } from '../app/director'
import { Lost } from '../app/Lost'
import { Outline } from '../app/Outline'
import { page } from '../app/page'
import { useRoute } from '../app/route'
import { Hall, Tile } from '../explore/Frame'
import { Dots } from '../time/Dots'
import { Cut } from '../world/things'
import { best, type Game } from './best'
import { games } from './games'
import { dayOf } from './daily'
import { page as diary } from './diary'
import { dressed } from './Parts'
import '../explore/explore.css'
import './play.css'

const Where = page(() => import('./Where')),
  Year = page(() => import('./Year')),
  Order = page(() => import('./Order')),
  Size = page(() => import('./Size')),
  Daily = page(() => import('./Daily'))

// A small moving picture of how each game works.
const pictures: Record<Game, React.ReactNode> = {
  where: (
    <Dots
      at={[
        [-72.5, -13.2],
        [103.9, 13.4],
      ]}
      joined
    />
  ),
  year: (
    <span className="guess display">
      {['1', '4', '9', '?'].map((c, i) => (
        <i key={i}>{c}</i>
      ))}
    </span>
  ),
  order: (
    <span className="queue">
      <Cut id="oi-a2e34048ebfb8377" eager />
      <Cut id="oi-5d2877fbd6840887" eager />
      <Cut id="oi-2fcaa8339158eb3e" eager />
    </span>
  ),
  size: (
    <span className="pair">
      <Outline id="mongol" />
      <Outline id="rome" />
    </span>
  ),
}
const months =
  'January February March April May June July August September October November December'.split(
    ' ',
  )
function Hub() {
  const [now] = useState(() => new Date()),
    { picks, row } = diary(dayOf(now)),
    score = (g: Game) => {
      const n = best(g)
      return n && 'Best: ' + games[g].count(n)
    }
  useCover('Play', 'night')
  return (
    <Hall title="Play">
      <ul className="tiles arcade">
        <Tile
          kind="today"
          href="#/play/today"
          paint={wear(1812)}
          name="Today’s five"
          text="Five quick questions, new every day."
          note={
            picks.length === 5
              ? `Done for today${row > 1 ? `, ${row} days in a row` : ''}`
              : picks.length
                ? `${5 - picks.length} to go`
                : row
                  ? `${row} ${row === 1 ? 'day' : 'days'} in a row so far`
                  : 'Start here'
          }
        >
          <span className="display">{now.getDate()}</span>
          <b>{months[now.getMonth()]}</b>
        </Tile>
        {(Object.keys(games) as Game[]).map((g) => (
          <Tile
            key={g}
            kind={g}
            href={'#/play/' + g}
            paint={dressed(g)}
            name={games[g].name}
            text={games[g].short}
            note={score(g)}
          >
            {pictures[g]}
          </Tile>
        ))}
      </ul>
    </Hall>
  )
}
export default function Play() {
  const which = useRoute().parts[0]
  return which === undefined || which === '' ? (
    <Hub />
  ) : which === 'where' ? (
    <Where />
  ) : which === 'year' ? (
    <Year />
  ) : which === 'order' ? (
    <Order />
  ) : which === 'size' ? (
    <Size />
  ) : which === 'today' ? (
    <Daily />
  ) : (
    <Lost title="No such game">
      <p>There is nothing to play under that name.</p>
      <a className="solid" href="#/play">
        See all games
      </a>
    </Lost>
  )
}
