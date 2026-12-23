import { useCover } from '../app/director'
import { Hall, Tile } from '../explore/Frame'
import { paint } from '../explore/spans'
import { useSizes } from '../library/useSizes'
import { Dots } from '../time/Dots'
import { periods } from '../time/periods'
import { Cut } from '../world/things'
import crowd from './crowd.json'
import { href } from './model'

const on = (id: string) => paint(periods.find((p) => p.id === id)!)
// Three empires side by side, at the scale they share.
function Sizes() {
  const { rows } = useSizes(),
    three = ['mongol', 'rome', 'inca']
      .map((id) => rows?.find((r) => r[0] === id))
      .filter((r) => r !== undefined),
    gap = 60,
    wide = three.reduce((n, r) => n + r[2] + gap, -gap),
    tall = Math.max(...three.map((r) => r[3]))
  if (!three.length) return null
  return (
    <svg viewBox={`0 0 ${wide} ${tall}`}>
      {three.map((r, i) => {
        const x = three.slice(0, i).reduce((n, o) => n + o[2] + gap, 0)
        return (
          <path
            key={r[0]}
            d={r[5]}
            fillRule="evenodd"
            transform={`translate(${x} ${tall - r[3]})`}
          />
        )
      })}
    </svg>
  )
}
// Six ways to set things side by side.
export function Hub() {
  const bars = (crowd as [number, number, number][]).filter(([y]) => y >= 1000),
    most = bars.at(-1)![2]
  useCover('Compare', 'night')
  return (
    <Hall here="Compare">
      <ul className="tiles six">
        <Tile
          kind="photos"
          href={href('photos')}
          paint={on('modern')}
          name="Then and now"
          text="One place in two pictures, years apart"
        >
          <img src="/pairs/dubai0.webp" alt="" />
          <img src="/pairs/dubai1.webp" alt="" />
        </Tile>
        <Tile
          kind="maps"
          href={href('maps')}
          paint={on('exploration')}
          name="Two dates"
          text="Two maps of the world on one globe"
        >
          <span style={on('first')}>
            <Dots at={[[10, 44]]} near />
          </span>
          <span style={on('wars')}>
            <Dots at={[[10, 44]]} near />
          </span>
        </Tile>
        <Tile
          kind="societies"
          href={href('societies')}
          paint={on('ancient')}
          name="Two civilizations"
          text="Their lives, their lands and what they knew of each other"
        >
          <Cut id="oi-2d0e2d7d0d993306" eager />
          <Cut id="oi-f8d03dba00206630" eager />
        </Tile>
        <Tile
          kind="scale"
          href={href('scale')}
          paint={on('medieval')}
          name="One scale for all"
          text="How large the great empires really were"
        >
          <Sizes />
        </Tile>
        <Tile
          kind="alive"
          href={href('alive')}
          paint={on('wars')}
          name="Everyone alive"
          text="The people of the world, dot by dot"
        >
          <i />
        </Tile>
        <Tile
          kind="numbers"
          href="#/numbers"
          paint={on('revolutions')}
          name="World in numbers"
          text="Population, income, health and more"
        >
          {bars.map(([y, low, high]) => (
            <i
              key={y}
              style={{ height: ((low + high) / 2 / most) * 100 + '%' }}
            />
          ))}
        </Tile>
      </ul>
    </Hall>
  )
}
