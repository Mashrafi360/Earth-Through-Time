import { useEffect, useMemo, useRef, useState } from 'react'
import { nameOf, show, type Metric, type Scale } from './model'

export type Dot = { id: string; value: number }
// The height of a tag, as set in measure.css.
const TAG = 26
// Every country is one dot. They stack where values repeat, so the pile is
// also the shape of the world's distribution.
export function Swarm({
  m,
  s,
  dots,
  world,
  marked,
  over,
  hover,
  pick,
}: {
  m: Metric
  s: Scale
  dots: Dot[]
  world?: number
  marked: string[]
  over?: string
  hover: (id?: string) => void
  pick: (id: string) => void
}) {
  const box = useRef<HTMLDivElement>(null),
    [size, set] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const o = new ResizeObserver(([e]) =>
      set({ w: e.contentRect.width, h: e.contentRect.height }),
    )
    o.observe(box.current!)
    return () => o.disconnect()
  }, [])
  const r = size.w < 700 || size.h < 100 ? 3 : 4.1,
    // Room for the axis below and, where there is height, a label above.
    foot = size.h < 100 ? 28 : 34,
    head = size.h < 100 ? 18 : 26,
    base = size.h - foot,
    x = (v: number) => r + s.at(v) * (size.w - 2 * r)
  const placed = useMemo(() => {
    if (!size.w) return []
    const d = r * 2 + 1.2,
      stacks = new Map<number, number>(),
      list = dots
        .toSorted((a, b) => a.value - b.value || a.id.localeCompare(b.id))
        .map((o) => {
          const px = r + s.at(o.value) * (size.w - 2 * r),
            col = Math.round(px / d),
            n = stacks.get(col) ?? 0
          stacks.set(col, n + 1)
          return { ...o, x: Math.max(r, Math.min(size.w - r, col * d)), n }
        }),
      tall = Math.max(1, ...stacks.values()),
      // The highest dot stays below the label.
      pitch = Math.min(
        d,
        (size.h - foot - head - 2 * r - 3) / Math.max(1, tall - 1),
      )
    return list.map((o) => ({ ...o, y: size.h - foot - r - 3 - o.n * pitch }))
  }, [dots, size, s, r, foot, head])
  const near = (e: React.PointerEvent | React.MouseEvent) => {
    const b = box.current!.getBoundingClientRect(),
      [px, py] = [e.clientX - b.left, e.clientY - b.top]
    let best: string | undefined,
      least = 26
    for (const p of placed) {
      const k = Math.hypot(p.x - px, p.y - py)
      if (k < least) {
        least = k
        best = p.id
      }
    }
    return best
  }
  // A tag that would lie on another one goes above it.
  const taken: { l: number; r: number; t: number; b: number }[] = [],
    tagged = [...new Set([...marked, ...(over ? [over] : [])])].flatMap(
      (id) => {
        const p = placed.find((p) => p.id === id)
        if (!p) return []
        const wide = (show(m, p.value) + nameOf(id)).length * 8 + 26,
          side = p.x > size.w - 110 ? 1 : p.x < 110 ? 0 : 0.5,
          l = p.x - wide * side
        let b = p.y - r - 8
        for (const q of taken.toSorted((a, z) => z.b - a.b))
          if (l < q.r && l + wide > q.l && b > q.t && b - TAG < q.b) b = q.t - 3
        taken.push({ l, r: l + wide, t: b - TAG, b })
        return [{ ...p, side, y: b }]
      },
    )
  const marks = [
      s.low,
      ...s.cuts.filter((c) => c > s.low && c < s.high),
      s.high,
    ],
    beyond = dots.some((d) => d.value > s.high * 1.0001),
    under = dots.some((d) => d.value < s.low),
    words = marks.map(
      (c, i) =>
        show(m, c) +
        (!i && under
          ? ' or less'
          : i === marks.length - 1 && beyond
            ? ' or more'
            : ''),
    ),
    // About how wide a figure on the axis is, with a gap beside it.
    broad = (i: number) => words[i].length * 7.6 + 10,
    end = marks.length - 1,
    // Both ends are always named. Between them stands what has room.
    named = [0]
  let last = broad(0)
  for (let i = 1; i < end; i++) {
    const half = broad(i) / 2,
      px = x(marks[i])
    if (px - half < last || px + half > size.w - broad(end)) continue
    named.push(i)
    last = px + half
  }
  named.push(end)
  return (
    <div
      ref={box}
      className="swarm"
      onPointerMove={(e) => e.pointerType !== 'touch' && hover(near(e))}
      onPointerLeave={() => hover()}
      onClick={(e) => {
        const id = near(e)
        if (id) pick(id)
      }}
    >
      <svg width={size.w} height={size.h} aria-hidden="true">
        {world !== undefined && size.w > 0 && (
          <g
            className="whole"
            style={{ transform: `translateX(${x(world)}px)` }}
          >
            <line y1={4} y2={base} />
          </g>
        )}
        {placed.map((p) => (
          <circle
            key={p.id}
            r={marked.includes(p.id) || over === p.id ? r + 2.6 : r}
            className={marked.includes(p.id) || over === p.id ? 'on' : ''}
            style={{
              transform: `translate(${p.x}px, ${p.y}px)`,
              fill: s.tint(p.value),
            }}
          />
        ))}
        {size.w > 0 &&
          marks
            .slice(0, -1)
            .map((c, i) => (
              <rect
                key={c}
                x={x(c)}
                width={Math.max(0, x(marks[i + 1]) - x(c))}
                y={base}
                height={7}
                style={{ fill: s.tint(i ? c : (c + marks[1]) / 2) }}
              />
            ))}
        {size.w > 0 &&
          named.map((i) => (
            <text
              key={i}
              x={x(marks[i])}
              y={size.h - (foot > 30 ? 8 : 5)}
              textAnchor={!i ? 'start' : i === end ? 'end' : 'middle'}
            >
              {words[i]}
            </text>
          ))}
      </svg>
      {world !== undefined && size.w > 0 && (
        <p
          className="tag quiet"
          style={{
            transform: `translateX(${x(world)}px) translateX(${x(world) > size.w - 130 ? '-100%' : '0'})`,
          }}
        >
          World {show(m, world)}
        </p>
      )}
      {tagged.map((p) => (
        <p
          key={p.id}
          className="tag"
          style={{
            transform: `translate(${p.x}px, ${p.y}px) translate(${-100 * p.side}%, -100%)`,
          }}
        >
          <b>{show(m, p.value)}</b> {nameOf(p.id)}
        </p>
      ))}
    </div>
  )
}
