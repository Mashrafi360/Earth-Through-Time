import type { CSSProperties, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useDirector } from '../app/director'
import { useWindow } from '../app/size'
import { clamp } from '../planet/camera'
import { brim } from './seat'

// How people got from place to place in each age. These are drawings for the
// opening, not records: they carry no name and no claim. All of them face right
// on a sheet of 160 by 110, and stand on the line at 100.
// a: the accent of the age. b: its ink. c: cut out of either, in the ground.
const Wheel = ({
  x,
  y,
  r,
  spokes = 0,
  b,
}: {
  x: number
  y: number
  r: number
  spokes?: number
  b?: boolean
}) => (
  <g className="spin" style={{ transformOrigin: `${x}px ${y}px` }}>
    <circle className={b ? 'b' : 'a'} cx={x} cy={y} r={r} />
    {spokes ? (
      <>
        <circle className="hole" cx={x} cy={y} r={r * 0.76} />
        {Array.from({ length: spokes }, (_, i) => {
          const t = (i * Math.PI) / spokes
          return (
            <path
              key={i}
              className={b ? 'lb' : 'la'}
              strokeWidth={r * 0.13}
              d={`M${x - Math.cos(t) * r * 0.85} ${y - Math.sin(t) * r * 0.85}L${x + Math.cos(t) * r * 0.85} ${y + Math.sin(t) * r * 0.85}`}
            />
          )
        })}
        <circle className={b ? 'b' : 'a'} cx={x} cy={y} r={r * 0.22} />
      </>
    ) : (
      <>
        <path
          className="c"
          d={`M${x - r * 0.36} ${y - r * 0.82}V${y + r * 0.82}M${x + r * 0.36} ${y - r * 0.82}V${y + r * 0.82}`}
        />
        <circle className="hole" cx={x} cy={y} r={r * 0.17} />
      </>
    )}
  </g>
)
// Legs swing from the hip, the far pair against the near one.
const Leg = ({
  x,
  y,
  late,
  w = 5.5,
  back,
}: {
  x: number
  y: number
  late?: boolean
  w?: number
  back?: boolean
}) => {
  const h = 100 - y,
    k = back ? -0.1 : 0.05
  return (
    <path
      className={'a step' + (late ? ' late' : '')}
      style={{ transformOrigin: `${x}px ${y}px` }}
      d={`M${x - w} ${y}L${x + w} ${y}L${x + h * k + w * 0.45} ${y + h * 0.52}L${x + w * 0.42} ${y + h * 0.9}L${x + w * 0.9} 100H${x - w * 0.45}L${x - w * 0.42} ${y + h * 0.9}L${x + h * k - w * 0.45} ${y + h * 0.52}Z`}
    />
  )
}
const Equid = ({ x, ears }: { x: number; ears?: boolean }) => (
  <g transform={`translate(${x} 0)`}>
    <Leg x={15} y={66} late back />
    <Leg x={45} y={66} />
    <path
      className="a"
      d={
        ears
          ? 'M6 56C8 47 18 45 30 47C38 48 43 45 47 39C50 34 52 30 55 28L51 14L58 25L60 13L62 27C68 31 74 37 75 41C74 45 69 45 63 42C60 48 58 60 51 66C42 72 24 71 14 70C6 69 4 63 6 56Z'
          : 'M5 55C8 45 19 44 31 46C39 47 44 42 47 35C50 28 54 23 60 22L61 16L65 22C71 26 78 34 79 38C78 42 73 42 67 38C62 44 60 58 52 65C43 71 24 70 14 69C5 68 3 62 5 55Z'
      }
    />
    <path className="la" strokeWidth="4" d="M7 53C1 58 1 68 -1 78" />
    <Leg x={11} y={66} back />
    <Leg x={49} y={66} late />
  </g>
)

const travellers: Record<string, ReactNode> = {
  nile: (
    <g className="rock">
      <path
        className="lb"
        strokeWidth="3"
        d="M80 12V86M80 14L22 74M80 14L140 72"
      />
      <path
        className="b"
        d="M40 24C66 18 98 18 124 24C130 40 130 54 124 70C98 64 66 64 40 70C48 54 48 40 40 24Z"
      />
      <path
        className="c"
        d="M46 39C72 34 100 34 128 39M47 55C72 50 100 50 128 55"
      />
      <path
        className="a"
        d="M6 50C14 52 18 60 24 70C36 82 56 82 80 82C108 82 128 82 138 68C143 60 146 50 156 46C153 56 153 66 148 76C140 92 118 101 80 101C42 101 20 92 13 76C9 67 9 58 6 50Z"
      />
      <path className="a" d="M96 68H118V84H96Z" />
      <path className="c" d="M30 88C60 94 102 94 132 87M103 72V80M111 72V80" />
      <path className="lb" strokeWidth="3.4" d="M34 66L14 100" />
    </g>
  ),
  trireme: (
    <g className="rock">
      <path
        className="lb"
        strokeWidth="3"
        d="M84 8V74M84 10L36 66M84 10L136 66"
      />
      <path
        className="b"
        d="M58 16H112C120 30 120 44 114 58C96 52 76 52 58 58C64 44 64 30 58 16Z"
      />
      <path className="c" d="M63 30H117M62 44H117" />
      {Array.from({ length: 11 }, (_, i) => (
        <path
          key={i}
          className="la row"
          strokeWidth="2.4"
          style={{ transformOrigin: `${38 + i * 8.6}px 80px` }}
          d={`M${38 + i * 8.6} 80L${28 + i * 8.6} 105`}
        />
      ))}
      <path
        className="a"
        d="M20 30C12 34 9 46 12 60C16 78 24 90 40 92H134L159 90L142 82C141 76 143 68 150 60C143 60 137 63 133 68H46C32 68 24 60 23 48C23 42 26 38 31 39C30 33 26 29 20 30Z"
      />
      <path className="c" d="M34 76H132" />
      <circle className="hole" cx="134" cy="78" r="3.4" />
    </g>
  ),
  camel: (
    <g className="walk">
      <Leg x={52} y={66} late back />
      <Leg x={101} y={66} />
      <path className="la" strokeWidth="3.4" d="M40 52C33 58 33 68 31 76" />
      <path
        className="a"
        d="M38 54C39 46 47 43 56 41C62 30 69 21 78 21C88 21 92 32 98 41C104 47 111 52 117 49C124 45 125 34 127 25C129 16 137 12 144 13C152 14 160 19 159 24C158 28 151 28 143 27C141 40 139 56 129 65C121 72 110 72 104 72C88 76 68 75 54 72C42 70 36 63 38 54Z"
      />
      <path className="a" d="M133 15L132 8L138 13Z" />
      <path
        className="b"
        d="M58 40C64 29 70 18 78 18C87 18 93 32 98 42L101 66C88 72 68 72 56 66Z"
      />
      <path
        className="c"
        d="M57 53C70 59 88 59 100 53M66 36C74 39 84 39 92 36"
      />
      <Leg x={46} y={66} back />
      <Leg x={107} y={66} late />
    </g>
  ),
  caravel: (
    <g className="rock">
      <path
        className="lb"
        strokeWidth="3"
        d="M38 26V66M72 4V70M112 14V68M132 64L158 46"
      />
      <path className="b" d="M20 58C28 44 38 30 52 22C54 36 52 48 48 58Z" />
      <path
        className="b"
        d="M54 12H92C99 28 99 42 94 58C80 53 68 53 54 58C60 42 60 28 54 12Z"
      />
      <path
        className="b"
        d="M99 22H126C132 34 132 46 128 58C118 54 108 54 99 58C104 46 104 34 99 22Z"
      />
      <path className="a" d="M72 4L52 0V9ZM112 14L96 10V18Z" />
      <path className="c" d="M59 34H97" />
      <path
        className="a"
        d="M12 50H36L40 66H108L116 58H144C140 66 138 72 136 82C132 95 122 102 106 102H46C28 102 22 88 19 72Z"
      />
      <path className="c" d="M22 66H36M26 80C60 86 100 86 134 78" />
      <circle className="hole" cx="54" cy="75" r="2.6" />
      <circle className="hole" cx="72" cy="75" r="2.6" />
      <circle className="hole" cx="90" cy="75" r="2.6" />
    </g>
  ),
  train: (
    <g>
      {[0, 1, 2, 3].map((i) => (
        <circle
          key={i}
          className="b puff"
          style={{ animationDelay: i * -0.6 + 's' }}
          cx="134"
          cy="2"
          r="7"
        />
      ))}
      <path className="b" d="M4 58H46L42 80H8Z" />
      <path className="b" d="M9 42H41C45 47 45 53 41 58H9C5 53 5 47 9 42Z" />
      <path className="c" d="M17 42V58M33 42V58" />
      <path className="lb" strokeWidth="4" d="M40 80H62" />
      <circle className="b" cx="57" cy="27" r="6" />
      <path
        className="b"
        d="M50 36C54 33 60 33 63 36L72 48L69 51L62 46V74H50Z"
      />
      <path className="a" d="M66 38H84V78H66Z" />
      <path
        className="a"
        d="M82 42H138C143 42 145 46 145 55C145 64 143 68 138 68H82Z"
      />
      <path className="a" d="M129 8H139V44H129ZM125 3H143L139 12H129Z" />
      <path className="c" d="M96 42V68M116 42V68" />
      <path className="a" d="M62 76H146V82H62Z" />
      <Wheel x={18} y={90} r={10.5} spokes={4} b />
      <Wheel x={38} y={90} r={10.5} spokes={4} b />
      <Wheel x={78} y={90} r={10.5} spokes={4} />
      <Wheel x={122} y={81} r={19.5} spokes={6} />
      <path className="lb" strokeWidth="4" d="M78 60L122 81" />
    </g>
  ),
  plane: (
    <g className="soar">
      <path
        className="lb"
        strokeWidth="2.6"
        d="M78 28L74 66M108 24L102 64M78 28L102 64"
      />
      <path className="lb" strokeWidth="3.2" d="M88 66L98 84L108 62" />
      <path
        className="a"
        d="M8 30C18 28 28 34 34 46L112 38C126 37 136 43 136 52C136 62 128 67 114 67H84C62 66 38 62 22 56C14 52 11 42 8 30Z"
      />
      <path className="a" d="M6 52L32 48L36 54L12 58Z" />
      <path
        className="b"
        d="M58 24L122 14C127 14 129 18 126 20L62 32C56 32 54 26 58 24Z"
      />
      <path
        className="b"
        d="M54 66L112 60C117 60 118 65 114 67L58 74C52 74 50 68 54 66Z"
      />
      <path className="b" d="M61 44C61 36 65 33 70 33C75 33 78 37 77 42Z" />
      <path className="b" d="M63 40C54 36 46 42 38 37C44 46 54 47 63 45Z" />
      <path className="c" d="M112 39V67M34 47L30 58" />
      <circle className="b" cx="98" cy="88" r="8.5" />
      <circle className="hole" cx="98" cy="88" r="3" />
      <ellipse className="b prop" cx="140" cy="52" rx="2.6" ry="24" />
      <path
        className="a"
        d="M135 45C142 46 146 49 146 52C146 55 142 58 135 59Z"
      />
    </g>
  ),
  satellite: (
    <g className="soar">
      <g transform="rotate(-16 80 55)">
        <path className="lb" strokeWidth="4" d="M44 55H116" />
        <path className="a" d="M4 38H52V72H4ZM108 38H156V72H108Z" />
        <path
          className="c"
          d="M4 55H52M16 38V72M28 38V72M40 38V72M108 55H156M120 38V72M132 38V72M144 38V72"
        />
        <path className="b" d="M64 32H96V80H64Z" />
        <path className="c" d="M64 46H96M64 66H96" />
        <path className="lb" strokeWidth="3" d="M80 80V94M80 32V18" />
        <path className="b" d="M62 88C70 98 90 98 98 88Z" />
        <circle className="a blink" cx="80" cy="16" r="4.5" />
      </g>
    </g>
  ),
  wagon: (
    <g>
      <path className="lb" strokeWidth="3.4" d="M60 74L96 58" />
      <circle className="b" cx="34" cy="26" r="6.5" />
      <path
        className="b"
        d="M24 38C28 32 40 32 43 37L62 46L60 50L44 47V70H25Z"
      />
      <path className="lb" strokeWidth="1.8" d="M61 48L126 42" />
      <path className="a" d="M4 60H60V44L70 34V82H4Z" />
      <path className="c" d="M4 71H70M60 52V80" />
      <Wheel x={18} y={86} r={14.5} b />
      <Wheel x={58} y={86} r={14.5} b />
      <g transform="translate(8 0)">
        <Equid x={74} ears />
      </g>
      <path className="lb" strokeWidth="4" d="M122 40L128 58" />
    </g>
  ),
  chariot: (
    <g>
      <path className="lb" strokeWidth="3" d="M34 16V62" />
      <path
        className="b"
        d="M2 24C8 8 22 3 34 3C46 3 60 8 66 24C46 17 22 17 2 24Z"
      />
      <circle className="b" cx="46" cy="32" r="6" />
      <path
        className="b"
        d="M38 43C42 38 50 38 54 42L70 50L68 54L55 51V70H37Z"
      />
      <path className="lb" strokeWidth="1.8" d="M69 52L136 40" />
      <path className="lb" strokeWidth="3.6" d="M50 74L118 58" />
      <path className="a" d="M12 54H20V62H56V56H64V76H12Z" />
      <Wheel x={36} y={81} r={19.5} spokes={7} />
      <Equid x={79} />
      <path className="lb" strokeWidth="4" d="M120 40L126 58" />
    </g>
  ),
  longship: (
    <g className="rock">
      <path
        className="lb"
        strokeWidth="3"
        d="M80 6V74M80 8L24 68M80 8L136 68"
      />
      <path
        className="b"
        d="M48 16H112C120 32 120 46 114 62C92 56 70 56 46 62C54 46 54 32 48 16Z"
      />
      <path
        className="c"
        d="M62 16C66 30 66 46 61 58M80 16C84 30 84 44 80 57M98 16C103 30 103 44 98 58"
      />
      <path
        className="a"
        d="M14 28C8 26 4 32 7 37C10 33 14 36 14 42C14 66 22 98 52 100H108C138 98 146 64 146 40C147 34 151 34 159 36C158 27 150 20 142 23C136 26 135 34 135 42C134 62 126 78 104 80H56C36 78 27 62 25 44C24 36 21 30 14 28Z"
      />
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <circle className="b" cx={48 + i * 13} cy="82" r="6.6" />
          <circle className="hole" cx={48 + i * 13} cy="82" r="1.8" />
        </g>
      ))}
    </g>
  ),
  elephant: (
    <g className="walk">
      <Leg x={52} y={68} late w={9} />
      <Leg x={98} y={68} w={9} />
      <path className="la" strokeWidth="3" d="M28 50C21 58 23 68 20 78" />
      <path
        className="a"
        d="M27 58C25 40 40 31 62 31C82 31 92 33 100 32C106 24 116 21 125 24C136 27 141 37 140 48C140 62 146 74 145 85C144 96 134 98 131 92C134 91 137 88 136 82C134 72 129 66 125 62C119 68 112 72 106 76C90 82 52 82 38 78C30 75 28 67 27 58Z"
      />
      <path
        className="b"
        d="M126 60C134 66 144 66 152 59C146 71 134 73 124 66Z"
      />
      <path className="c" d="M103 33C96 42 97 58 108 64C118 60 119 44 112 35" />
      <circle className="hole" cx="126" cy="40" r="2.2" />
      <path className="b" d="M44 30H86L90 66C76 72 56 72 40 66Z" />
      <path className="c" d="M42 56C58 61 74 61 89 56" />
      <path className="lb" strokeWidth="3" d="M48 30V12M82 30V12" />
      <path className="b" d="M42 13C48 1 82 1 88 13Z" />
      <path className="a" d="M46 22H84V32H46Z" />
      <Leg x={42} y={68} w={9.5} />
      <Leg x={106} y={68} late w={9.5} />
    </g>
  ),
  balloon: (
    <g className="float">
      <path
        className="lb"
        strokeWidth="2.4"
        d="M56 62L68 88M104 62L92 88M74 68L76 88M86 68L84 88"
      />
      <path
        className="a"
        d="M80 0C104 0 122 17 122 37C122 53 108 64 96 73H64C52 64 38 53 38 37C38 17 56 0 80 0Z"
      />
      <path
        className="b"
        d="M80 0C90 0 97 17 97 37C97 53 92 64 88 73H72C68 64 63 53 63 37C63 17 70 0 80 0Z"
      />
      <path
        className="c"
        d="M40 26C66 33 94 33 120 26M42 48C66 56 94 56 118 48"
      />
      <path className="b" d="M64 86H96L93 100H67Z" />
      <path className="c" d="M66 92H94" />
    </g>
  ),
  car: (
    <g className="bump">
      <path
        className="lb"
        strokeWidth="3"
        d="M34 22V56M96 22L104 56M66 22V52"
      />
      <path className="b" d="M26 16C46 10 80 10 100 17L102 23H26Z" />
      <circle className="b" cx="78" cy="33" r="5.8" />
      <path
        className="b"
        d="M70 44C74 40 82 40 85 44L94 50L92 53L85 51V62H70Z"
      />
      <path
        className="a"
        d="M22 40C28 38 32 42 33 52H60V60H72V56H104L142 54C147 54 148 58 148 64V80H20V54Z"
      />
      <path
        className="c"
        d="M104 56V80M60 60V80M114 60V76M122 60V76M130 60V76"
      />
      <circle className="b" cx="150" cy="60" r="5" />
      <path
        className="lb"
        strokeWidth="4"
        d="M18 70C24 62 40 60 50 74L60 82H108C112 66 132 64 146 72"
      />
      <Wheel x={38} y={85} r={15.5} spokes={6} b />
      <Wheel x={130} y={85} r={15.5} spokes={6} b />
    </g>
  ),
  jet: (
    <g className="soar">
      <g transform="rotate(-6 80 55)">
        <path className="b" d="M84 46L66 22H74L104 46Z" />
        <path
          className="a"
          d="M4 22H16L34 44H128C146 44 158 52 158 57C158 63 148 67 132 67H40C24 66 14 58 4 22Z"
        />
        <path className="b" d="M14 50L2 40H10L30 50Z" />
        <path className="b" d="M76 60H108L70 92H58Z" />
        <path
          className="b"
          d="M82 78H98C101 78 101 86 98 86H78C75 84 77 78 82 78Z"
        />
        <path className="c" d="M42 53H134" strokeDasharray="3 4" />
        <path className="c" d="M144 50L140 56H154" />
      </g>
    </g>
  ),
}

// Lengths of itself a traveller covers in a second, and how high it flies as a
// share of the page.
const pace: Record<string, [number, number?]> = {
  nile: [0.28],
  trireme: [0.42],
  camel: [0.3],
  caravel: [0.3],
  train: [0.62],
  plane: [0.95, 0.11],
  satellite: [0.5, 0.17],
  wagon: [0.34],
  chariot: [0.56],
  longship: [0.38],
  elephant: [0.24],
  balloon: [0.16, 0.05],
  car: [0.6],
  jet: [1.05, 0.15],
}
// Long enough for the turn of the globe and the rest after it.
const TIME = 9

// Someone small crosses the edge of the Earth, on the same sheet as the year, so
// that both rise from behind the globe and sink behind it again.
export function Traveller({
  by,
  up,
  halt,
}: {
  by: string
  up: boolean
  halt: boolean
}) {
  // It moves with the horizon it stands on.
  useWindow()
  const { sheet } = useDirector(),
    sky = document.getElementById('behind'),
    { x, y, r } = brim(sheet),
    w = clamp(Math.min(innerWidth * 0.17, innerHeight * 0.15), 58, 160),
    [speed, height = 0] = pace[by],
    far = Math.min(speed * w * TIME, innerWidth * 0.8),
    turn = (far / 2 / r) * (180 / Math.PI)
  if (!sky) return null
  return createPortal(
    <div
      className={'rider' + (up ? '' : ' down') + (halt ? ' halts' : '')}
      aria-hidden="true"
      style={
        {
          left: x,
          top: y,
          '--turn': turn + 'deg',
          '--time': TIME + 's',
          '--w': w + 'px',
          '--r': r + 'px',
          '--high': height * innerHeight + 'px',
        } as CSSProperties
      }
    >
      <div className="orbit">
        <svg viewBox="0 0 160 110">
          {/* An outline in the colour of the page keeps it clear of the year. */}
          <g className="rind">{travellers[by]}</g>
          <g>{travellers[by]}</g>
        </svg>
      </div>
    </div>,
    sky,
  )
}
