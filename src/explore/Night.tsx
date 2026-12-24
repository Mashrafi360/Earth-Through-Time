import { useId } from 'react'

// Seven views of one night sky, each lit the way its time lit the dark. Drawn by
// hand for this atlas from what stood there then. They are drawings and no
// records, and the page says so. The ground is at 168 in a box of 360 by 220.
const G = 168
// Always the same luck, so nothing jumps from one drawing to the next.
const luck = (n: number) => {
  const x = Math.sin(n * 127.1 + 3.7) * 43758.5453
  return x - Math.floor(x)
}
const box = (x: number, y: number, w: number, h: number) =>
  `M${x.toFixed(1)} ${y.toFixed(1)}h${w}v${h}h${-w}z`
// Windows in rows. Only a share of them is lit.
const panes = (
  [x, y]: [number, number],
  [across, down]: [number, number],
  [dx, dy]: [number, number],
  [w, h]: [number, number],
  share = 1,
  seed = 1,
) =>
  Array.from({ length: across * down }, (_, i) =>
    luck(seed * 31 + i) < share
      ? box(x + (i % across) * dx, y + Math.floor(i / across) * dy, w, h)
      : '',
  ).join('')

// A light that fades into the dark around it.
function Glow({
  x,
  y,
  r,
  of = '#ffb54d',
  most = 0.42,
}: {
  x: number
  y: number
  r: number
  of?: string
  most?: number
}) {
  const id = useId()
  return (
    <>
      <radialGradient id={id}>
        <stop stopColor={of} stopOpacity={most} />
        <stop offset=".45" stopColor={of} stopOpacity={most * 0.3} />
        <stop offset="1" stopColor={of} stopOpacity="0" />
      </radialGradient>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </>
  )
}
function Flame({ x, y, r = 5 }: { x: number; y: number; r?: number }) {
  return (
    <g className="flame" style={{ '--n': luck(x + y) } as React.CSSProperties}>
      <Glow x={x} y={y} r={r * 4} most={0.75} />
      <path
        className="fire"
        d={`M${x} ${y - r * 0.8}q${r * 0.55} ${r * 0.7} 0 ${r * 1.1}q${-r * 0.55} ${-r * 0.4} 0 ${-r * 1.1}z`}
      />
    </g>
  )
}
// `fan` is the round head of a sugar palm. Without it the leaves hang.
function Palm({
  x,
  y,
  h,
  lean = 4,
  fan,
}: {
  x: number
  y: number
  h: number
  lean?: number
  fan?: boolean
}) {
  const tx = x + lean,
    ty = y - h,
    long = fan ? h * 0.2 : h * 0.42,
    leaves = Array.from(
      { length: fan ? 17 : 11 },
      (_, i, all = fan ? 17 : 11) => {
        const a =
            ((fan ? -215 : -196) + (i * (fan ? 250 : 212)) / (all - 1)) *
            (Math.PI / 180),
          l = long * (0.86 + luck(i + x) * 0.24),
          ex = tx + Math.cos(a) * l,
          ey = ty + Math.sin(a) * l * (fan ? 1 : 0.62) + (fan ? 0 : l * 0.34),
          mx = (tx + ex) / 2,
          my = (ty + ey) / 2 - (fan ? 0 : l * 0.3)
        return `M${tx} ${ty}Q${mx.toFixed(1)} ${(my - 1.1).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}Q${mx.toFixed(1)} ${(my + h * 0.045).toFixed(1)} ${tx} ${ty}z`
      },
    ).join('')
  return (
    <path
      className="near"
      d={`${leaves}M${x - h * 0.024} ${y}Q${x + lean * 0.2} ${y - h * 0.5} ${tx - h * 0.012} ${ty}h${h * 0.024}Q${x + lean * 0.2 + h * 0.05} ${y - h * 0.5} ${x + h * 0.03} ${y}z`}
    />
  )
}
// Light on water, in short strokes that grow wider towards us.
const ripples = (
  x: number,
  from: number,
  rows: number,
  wide: number,
  seed = 1,
) =>
  Array.from({ length: rows }, (_, i) => {
    const w = wide * (0.45 + luck(seed + i) * 0.8) * (0.7 + (i / rows) * 0.6)
    return `M${(x - w / 2 + (luck(seed * 7 + i) - 0.5) * wide * 0.5).toFixed(1)} ${(from + i * 3.1).toFixed(1)}h${w.toFixed(1)}`
  }).join('')

function Giza() {
  const stones = (
    <>
      <path className="far" d="M92 78 166 167 108 169z" />
      <path className="lit" d="M92 78 18 167 108 169z" />
      <path className="far" d="M302 118 346 167 311 168.500z" />
      <path className="lit" d="M302 118 258 167 311 168.500z" />
      <path className="far" d="M196 58 284 167 215 170z" />
      <path className="lit" d="M196 58 108 167 215 170z" />
    </>
  )
  return (
    <>
      <path className="haze" d="M0 160Q50 151 110 158T230 155T360 157V172H0z" />
      {stones}
      <path className="mid" d="M0 167Q90 163 180 167T360 165V178H0z" />
      <g className="mirror" transform="matrix(1 0 0 -.52 0 268)">
        {stones}
      </g>
      <path className="ripple" d={ripples(180, 184, 9, 210, 4)} />
      <path
        className="gleam"
        d={ripples(128, 181, 8, 9, 2) + ripples(238, 181, 8, 9, 5)}
      />
      <Flame x={128} y={171} r={4} />
      <Flame x={238} y={170} r={4} />
      <Flame x={70} y={171} r={2.6} />
      {/* A boat of papyrus. */}
      <g className="bob">
        <path
          className="near"
          d="M196 193Q203 200 222 200T250 191Q249 204 238 206H210Q199 204 196 193zM222 200V182h1.500v18zM214 200q0-8 4-8t4 8z"
        />
        <Flame x={239} y={193} r={2.6} />
      </g>
      <path
        className="near"
        d="M0 196Q50 186 96 200T176 220H0zM360 190Q318 190 292 204T250 220H360z"
      />
      <path className="near" d="M20 200V178H46V172H70V202z" />
      <path
        className="lamp"
        d={box(29, 187, 4.5, 9) + box(54, 180, 4, 4) + box(61, 189, 4, 9)}
      />
      <Palm x={86} y={204} h={58} lean={7} />
      <Palm x={8} y={206} h={74} lean={5} />
      <Palm x={318} y={204} h={70} lean={-8} />
      <Palm x={338} y={204} h={50} lean={6} />
    </>
  )
}
function Athens() {
  const houses = Array.from({ length: 34 }, (_, i) => {
    const x = -6 + i * 11.2,
      w = 10 + luck(i) * 8,
      y = 172 + luck(i * 3) * 16 - Math.abs(i - 17) * 0.2
    return { x, w, y, near: i % 3 !== 1 }
  })
  return (
    <>
      <path
        className="haze"
        d="M0 150Q40 128 78 134T150 146Q210 122 262 118T360 144V180H0z"
      />
      <path
        className="mid"
        d="M40 184Q64 172 76 160L86 136 92 122 100 116H268L278 124 286 142 296 160Q310 176 332 184z"
      />
      <path
        className="cliff"
        d="M100 118l-5 18 7 20-9 14h24l4-26-7-26zM140 118l6 22-8 28h30l-3-30 6-20zM206 118l-6 26 9 24h26l-6-28 4-22zM252 118l8 24-3 26h27l-9-24-5-24z"
      />
      <path className="far" d="M96 110H272L276 119H94z" />
      {/* Propylaia, Erechtheion and the Parthenon, seen from the west. */}
      <path
        className="stone dim"
        d="M98 111V95l12-5 12 5v16h-2.400V97.500h-3V111h-2.400V97.500h-3V111h-2.400V97.500h-3V111h-2.400V97.500h-3V111z"
      />
      <path
        className="stone dim"
        d="M244 111V97h20v14h-2.400v-11h-3v11h-2.400v-11h-3v11h-2.400v-11h-3v11z"
      />
      <Glow x={180} y={96} r={62} />
      <path className="lamp hall-light" d="M136 78h88v29h-88z" />
      <path
        className="stone"
        d={
          'M126 107h108v1.500h2v1.500h2v1.500H122V110h2v-1.500h2zM130 70h100v8H130zM127 69 180 50 233 69z' +
          Array.from(
            { length: 8 },
            (_, i) => `M${132.5 + i * 12.9} 78h6l-.8 2 .6 27h-5.600l.6-27z`,
          ).join('')
        }
      />
      <path className="far" d="M141 67 180 53.5 219 67z" />
      {[
        [246, 128],
        [262, 141],
        [240, 151],
        [214, 160],
        [118, 130],
        [104, 146],
      ].map(([x, y]) => (
        <Flame key={x} x={x} y={y} r={2.4} />
      ))}
      <path
        className="far"
        d={houses
          .filter((h) => !h.near)
          .map((h) => box(h.x, h.y - 4, h.w, 60))
          .join('')}
      />
      <path
        className="near"
        d={
          houses
            .filter((h) => h.near)
            .map(
              (h) => `M${h.x} 230V${h.y}l${h.w / 2}-3.5 ${h.w / 2} 3.500V230z`,
            )
            .join('') + 'M0 189H360V230H0z'
        }
      />
      <path
        className="lamp"
        d={houses
          .filter((_, i) => luck(i * 5) < 0.6)
          .map((h) =>
            box(h.x + 3 + luck(h.x) * 3, h.y + (h.near ? 5 : 1), 2.2, 3.2),
          )
          .join('')}
      />
      <path
        className="near"
        d="M24 206q-5-20 0-44 5 24 0 44zM34 206q-4-14 0-32 4 18 0 32zM326 206q-5-22 0-48 5 26 0 48zM340 206q-4-16 0-34 4 18 0 34zM313 206q-3-12 0-26 3 14 0 26z"
      />
    </>
  )
}
// A tower of Angkor: a lotus bud in tiers.
const bud = (x: number, y: number, w: number, h: number) => {
  const n = 9,
    side = Array.from({ length: n }, (_, i) => {
      const t = i / n,
        half = (w / 2) * Math.pow(Math.cos((t * Math.PI) / 2), 0.72)
      return [half, y - h * t, y - h * (t + 0.72 / n)] as const
    })
  return (
    `M${x - w / 2} ${y}` +
    side.map(([a, b, c]) => `L${x - a} ${b}L${x - a * 0.96} ${c}`).join('') +
    `L${x} ${y - h - h * 0.05}` +
    side
      .toReversed()
      .map(([a, b, c]) => `L${x + a * 0.96} ${c}L${x + a} ${b}`)
      .join('') +
    'z'
  )
}
function Angkor() {
  const temple = (
    <>
      <path
        className="haze"
        d={bud(100, 142, 22, 42) + bud(260, 142, 22, 42)}
      />
      <path className="far" d={bud(139, 140, 25, 56) + bud(221, 140, 25, 56)} />
      <path className="moonlit" d={bud(180, 136, 33, 84)} />
      <path
        className="far"
        d="M80 142l4-5H276l4 5v10H80zM154 137l5-6h42l5 6v10H154zM36 157l5-5H319l5 5v11H36zM60 153l8-8 8 8zM284 153l8-8 8 8zM164 150l16-15 16 15v18H164z"
      />
      <path
        className="lamp"
        d={
          panes([90, 144], [28, 1], [6.6, 1], [2.2, 4.5], 0.34, 3) +
          panes([42, 159.5], [18, 1], [6.7, 1], [2.4, 5.5], 0.6, 8) +
          panes([202, 159.5], [18, 1], [6.7, 1], [2.4, 5.5], 0.6, 5) +
          box(177, 153, 6, 15)
        }
      />
    </>
  )
  return (
    <>
      <Glow x={248} y={66} r={84} of="#dfe6ff" most={0.4} />
      <circle className="moon" cx="248" cy="66" r="15" />
      <path
        className="woods"
        d="M0 158q8-14 18-10 8-12 20-5 10-10 20 2 14-8 22 4H280q8-12 20-5 10-11 22-1 12-9 20 2 10-6 18 3V172H0z"
      />
      {temple}
      <Glow x={180} y={160} r={40} />
      <path className="near" d="M0 168H360V171H0z" />
      <g className="mirror deep" transform="matrix(1 0 0 -.62 0 275)">
        {temple}
      </g>
      <path className="ripple" d={ripples(180, 176, 11, 230, 6)} />
      <path className="gleam pale" d={ripples(248, 176, 10, 20, 9)} />
      <path className="near" d="M0 200Q60 194 120 206T230 214T360 198V230H0z" />
      <Palm x={26} y={206} h={96} lean={3} fan />
      <Palm x={48} y={206} h={70} lean={-3} fan />
      <Palm x={330} y={204} h={104} lean={-4} fan />
      <Palm x={350} y={204} h={74} lean={2} fan />
    </>
  )
}
function Sea() {
  return (
    <>
      <path className="sea" d="M0 152H360V230H0z" />
      <path
        className="ripple"
        d={
          ripples(180, 157, 20, 300, 2) +
          ripples(90, 159, 18, 90, 12) +
          ripples(290, 160, 18, 90, 15)
        }
      />
      <path
        className="gleam"
        d={ripples(116, 176, 13, 15, 3) + ripples(176, 178, 12, 26, 21)}
      />
      <g className="bob">
        <path
          className="rig"
          d="M178 46 118 118M178 46 216 132M178 60 150 140M219 66 270 106M219 66 196 142M219 66 178 80M139 68 116 118M178 48 139 72"
        />
        <path
          className="near"
          d="M176.8 44h2.400V146h-2.400zM217.8 64h2.200v72h-2.200zM138 66h2v56h-2zM236 128l38-24 1 1.5-37 27z"
        />
        {/* Sails full of wind, a little lit from below. */}
        <path
          className="sail"
          d="M153 81H202Q216 104 203 130Q180 124 156 130Q168 104 153 81zM160 54H196Q205 66 199 78Q180 74 161 78Q168 66 160 54zM203 92H236Q247 108 236 126Q220 121 205 126Q213 108 203 92zM207 71H232Q239 79 233 89Q220 86 207 89Q212 79 207 71zM120 116 146 66Q154 94 146 116Q133 111 120 116z"
        />
        <path
          className="pennant"
          d="M178 44q10-4 20 1-10 1-20 4zM219 64q8-3 15 1-8 0-15 3zM139 66q7-3 13 1-7 0-13 3z"
        />
        <path
          className="near"
          d="M110 112 144 116 146 134 152 145H206L211 132 246 126 243 140Q238 168 218 176H140Q118 166 114 140z"
        />
        <path
          className="plank"
          d="M116 134 146 138M117 142Q150 152 206 150L242 138M120 152Q160 162 214 160L238 150"
        />
        <path
          className="lamp"
          d={
            panes([117, 121], [4, 1], [6, 1], [3, 4], 1) +
            panes([152, 153], [7, 1], [9, 1], [2.2, 2.2], 1)
          }
        />
        <Flame x={110} y={107} r={5} />
        <Flame x={243} y={121} r={3} />
        <path className="foam" d="M100 176Q130 170 160 177T220 175T262 178" />
      </g>
      <path
        className="near swell"
        d="M0 196Q40 188 90 196T180 197T270 195T360 197V230H0z"
      />
    </>
  )
}
// Smoke that the wind takes along.
function Smoke({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g className="smoke" style={{ '--n': luck(x) } as React.CSSProperties}>
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          strokeWidth={(5 + i * 6) * s}
          d={`M${x} ${y}q${4 * s} ${-13 * s} ${20 * s} ${(-15 - i) * s}t${32 * s} ${(-9 - i * 2) * s}t${36 * s} ${-3 * s}`}
        />
      ))}
    </g>
  )
}
function Mills() {
  const stack = (x: number, top: number, w: number) =>
    `M${x - w / 2} ${G + 4}L${x - w * 0.3} ${top + 4}h${-w * 0.08}v-4h${w * 0.76}v4h${-w * 0.08}L${x + w / 2} ${G + 4}z`
  return (
    <>
      <Smoke x={22} y={104} s={0.7} />
      <Smoke x={148} y={92} s={0.7} />
      <Smoke x={282} y={100} s={0.7} />
      <path
        className="haze"
        d={
          stack(22, 104, 9) +
          stack(52, 116, 8) +
          stack(148, 92, 9) +
          stack(282, 100, 9) +
          stack(340, 112, 9) +
          'M0 140H40V132H66V144H130V136H170V146H262V134H300V142H360V174H0z'
        }
      />
      <Smoke x={76} y={66} />
      <Smoke x={240} y={46} s={1.15} />
      <path className="far" d={stack(76, 66, 14) + stack(318, 82, 12)} />
      <path
        className="mid"
        d={
          stack(240, 46, 17) +
          'M92 102H222V176H92zM92 102l6.5-7 6.5 7 6.5-7 6.5 7 6.5-7 6.5 7 6.5-7 6.5 7 6.5-7 6.5 7 6.5-7 6.5 7 6.5-7 6.5 7 6.5-7 6.5 7 6.5-7 6.5 7 6.5-7 6.5 7zM256 128H342V176H256zM256 128l14-8 15 8 14-8 15 8 14-8 14 8zM10 134H66V176H10zM10 134l28-11 28 11z'
        }
      />
      <Glow x={157} y={136} r={84} />
      <path
        className="lamp"
        d={
          panes([98, 108], [15, 5], [8.2, 12.5], [4.6, 7.5], 0.84, 2) +
          panes([263, 134], [9, 3], [8.6, 12], [4.6, 6.5], 0.6, 4) +
          panes([17, 141], [6, 2], [8.2, 12], [4, 6], 0.6, 6)
        }
      />
      <path
        className="near"
        d="M0 176V166l8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5V182H0zM248 182V166l8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5 8-5 8 5V182z"
      />
      {/* The night train crosses the viaduct. */}
      <g className="train">
        <Glow x={253} y={176} r={27} />
        <path
          className="near"
          d="M214 170h12v-6h11v8h13v-7h-1.500v-3h6v3h-1.500v7h3l2 4v7h-44zM162 168h48v15h-48zM110 168h48v15h-48zM58 168h48v15h-48zM6 168h48v15h-48zM206 180h12v2h-12z"
        />
        <path
          className="lamp"
          d={
            [6, 58, 110, 162]
              .map((x) => panes([x + 4, 171.5], [6, 1], [7, 1], [4.6, 5], 1))
              .join('') + box(228, 167, 5, 4)
          }
        />
        <circle className="fire" cx="257" cy="176" r="1.8" />
        <g className="smoke">
          <path strokeWidth="6" d="M251 160q-6-8-18-8t-26-5" />
          <path strokeWidth="10" d="M249 158q-10-8-22-7t-34-6" />
        </g>
      </g>
      <path
        className="near"
        d={
          'M0 183H360V230H0z' +
          Array.from(
            { length: 11 },
            (_, i) => `M${5 + i * 33} 230V204a12 12 0 0 1 24 0V230z`,
          ).join('')
        }
        fillRule="evenodd"
      />
      <path className="gleam" d={ripples(150, 208, 5, 130, 4)} />
    </>
  )
}
function London() {
  const id = useId()
  return (
    <>
      <linearGradient id={id} x1="0" x2="0" y1="1" y2="0">
        <stop stopColor="var(--accent)" stopOpacity=".62" />
        <stop offset=".55" stopColor="var(--accent)" stopOpacity=".2" />
        <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
      </linearGradient>
      {[
        [40, 100, 1],
        [112, 34, -1],
        [252, 330, 1],
        [322, 232, -1],
      ].map(([x, to, way]) => (
        <path
          key={x}
          className="beam"
          style={
            {
              '--way': way + 'deg',
              transformOrigin: `${x}px ${G}px`,
              '--n': luck(x),
            } as React.CSSProperties
          }
          fill={`url(#${id})`}
          d={`M${x - 1.5} ${G}L${to - 14} 0H${to + 14}L${x + 1.5} ${G}z`}
        />
      ))}
      {/* Barrage balloons on their cables. */}
      {[
        [150, 34, 1],
        [286, 58, 0.8],
        [66, 74, 0.7],
      ].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path className="rig" d={`M1 6 L4 ${(G - y) / s}`} />
          <path
            className="far"
            d="M-15 0Q-12-7 2-6.500T17 0Q12 6.5 0 6.500T-15 0zM-13-2l-9-6 2 7zM-13 2l-9 6 2-7zM-14 0l-9 1 9 2z"
          />
        </g>
      ))}
      <path
        className="haze"
        d="M0 146H22V138H40V148H60V140H86V150H110V142H132V150H230V140H252V148H276V136H300V146H330V140H360V176H0z"
      />
      <path className="ember" d="M0 170Q180 128 360 170z" />
      {/* St Paul's Cathedral. */}
      <path
        className="moonlit"
        d="M179.3 40h1.400v3h3v1.400h-3V50h-1.400v-5.600h-3V43h3zM176 50h8l1 4v9h-10v-9zM157 100C157 78 168 65 180 63C192 65 203 78 203 100zM153 100h54v4h-54zM156 104h48v17h-48zM150 121h60v5h-60zM128 126H232V178H128zM128 126V104l2-6h9l2 6v22zM219 126V104l2-6h9l2 6v22zM131 98q0-8 3.5-12 3.5 4 3.5 12zM222 98q0-8 3.5-12 3.5 4 3.5 12zM160 126l20-10 20 10z"
      />
      <path
        className="edge-light"
        d="M176 64Q165 76 165 100M180 63V100M184 64Q195 76 195 100M171 66Q159 78 158 100M189 66Q201 78 202 100M153 102h54M128 126H232M160 106v13M166 106v13M172 106v13M178 106v13M184 106v13M190 106v13M196 106v13M202 106v13M134 128v34M144 128v34M154 128v34M206 128v34M216 128v34M226 128v34"
      />
      <path
        className="near"
        d="M0 176V160H14V152H18V160H34V154H52V164H62V152L66 122 70 152V164H84V156H104V166H122V158H142V168H214V160H236V152H240V160H258V166H278V150L283 116 288 150V162H304V154H322V148H326V154H344V162H360V230H0z"
      />
      <path className="ripple" d={ripples(180, 192, 9, 260, 3)} />
      <path
        className="gleam cool"
        d={
          ripples(40, 192, 8, 10, 3) +
          ripples(112, 192, 8, 10, 6) +
          ripples(252, 192, 8, 10, 9) +
          ripples(322, 192, 8, 10, 12)
        }
      />
    </>
  )
}
function Shanghai() {
  const blocks: [number, number, number][] = [
      [-2, 124, 20],
      [20, 110, 16],
      [38, 130, 22],
      [62, 118, 15],
      [79, 136, 20],
      [146, 122, 18],
      [166, 104, 15],
      [262, 112, 17],
      [281, 128, 20],
      [303, 100, 15],
      [320, 120, 18],
      [340, 134, 22],
    ],
    towers = (
      <>
        <path
          className="haze"
          d="M0 140H12V128H30V142H52V126H70V138H96V120H112V140H150V112H164V134H184V118H206V138H270V124H290V136H312V116H326V134H350V126H360V174H0z"
        />
        <path
          className="mid"
          d={blocks.map(([x, y, w]) => box(x, y, w, G + 4 - y)).join('')}
        />
        <path
          className="lamp soft"
          d={blocks
            .map(([x, y, w], i) =>
              panes(
                [x + 2, y + 4],
                [Math.floor((w - 3) / 3.4), Math.floor((G - y - 6) / 5)],
                [3.4, 5],
                [1.8, 2.4],
                0.46,
                i + 2,
              ),
            )
            .join('')}
        />
        {/* Jin Mao, Shanghai Tower and the World Financial Center. */}
        <path
          className="far"
          d="M190 172V112h2v-8h2v-7h2.500v-6H198v-5l1.5-14 1.5 14v5h1.500v6h2.500v7h2v8h2v60z"
        />
        <path
          className="lit"
          d="M212 172Q210 100 218 46L232 38Q238 100 236 172z"
        />
        <path
          className="far"
          d="M240 172 243 58H255L258 172zM245.5 62 246.3 73H251.700L252.5 62z"
          fillRule="evenodd"
        />
        <path
          className="lamp soft"
          d={
            panes([193, 116], [4, 11], [3.7, 5], [2, 2], 0.6, 41) +
            panes([243.5, 80], [4, 18], [3.4, 5], [1.9, 2.2], 0.42, 44)
          }
        />
        <path
          className="neon"
          d="M218 46Q226 90 213 172M225 42Q236 100 224 172M232 38Q240 90 236 172"
        />
        {/* The Oriental Pearl. */}
        <path
          className="far"
          d="M126.6 40h1.800L129 66h-3zM125 68h5v66h-5zM121 98h2.400v40H121zM131.6 98h2.400v40h-2.400zM119 144l-9 28h4l8-24zM136 144l9 28h-4l-8-24zM125 146h5v26h-5z"
        />
        <Glow x={127.5} y={138} r={35} />
        <circle className="pearl" cx="127.5" cy="138" r="11.5" />
        <circle className="pearl" cx="127.5" cy="91" r="8" />
        <circle className="pearl" cx="127.5" cy="67" r="3.2" />
        <path
          className="edge-light"
          d="M116.5 135Q127.5 139.5 138.5 135M116.5 141Q127.5 145.5 138.5 141M120 89Q127.5 92 135 89M120 93.500Q127.5 96.5 135 93.5"
        />
      </>
    )
  return (
    <>
      {towers}
      <path className="near" d="M0 171H360V175H0z" />
      <path
        className="lamp"
        d={panes([4, 172], [44, 1], [8.1, 1], [1.6, 1.6], 0.9, 3)}
      />
      <g className="mirror deep" transform="matrix(1 0 0 -.4 0 244)">
        {towers}
      </g>
      <path className="ripple" d={ripples(180, 180, 14, 280, 5)} />
      <path
        className="gleam cool"
        d={ripples(127, 178, 14, 15, 5) + ripples(224, 178, 14, 14, 8)}
      />
      <path
        className="gleam"
        d={ripples(40, 178, 12, 14, 15) + ripples(300, 178, 12, 14, 18)}
      />
      <g className="bob">
        <path
          className="near"
          d="M48 200h54l-6 8H56zM56 200v-6h34l4 6zM62 194v-4h20v4z"
        />
        <path
          className="lamp"
          d={
            panes([59, 195.5], [7, 1], [4.5, 1], [2.6, 2.6], 1) +
            panes([64, 191], [4, 1], [4.5, 1], [2.4, 2], 1)
          }
        />
      </g>
    </>
  )
}
export const views: Record<
  string,
  [draw: () => React.ReactNode, what: string]
> = {
  first: [Giza, 'the pyramids of Giza'],
  ancient: [Athens, 'the Acropolis of Athens'],
  medieval: [Angkor, 'Angkor Wat'],
  exploration: [Sea, 'a ship on the open sea'],
  revolutions: [Mills, 'an English mill town'],
  wars: [London, 'London in the blackout'],
  modern: [Shanghai, 'Shanghai today'],
}
export function Night({ of }: { of: string }) {
  const id = useId(),
    [Draw] = views[of]
  return (
    <svg
      className="lights"
      viewBox="0 0 360 220"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <linearGradient id={id} x1="0" x2="0" y1="1" y2="0">
        <stop stopColor="var(--accent)" stopOpacity=".3" />
        <stop offset=".4" stopColor="var(--accent)" stopOpacity=".12" />
        <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
      </linearGradient>
      <path fill={`url(#${id})`} d={`M0 20H360V${G + 6}H0z`} />
      <Draw />
    </svg>
  )
}
