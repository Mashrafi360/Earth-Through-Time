import { alone } from '../dates'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { planet } from '../app/director'
import { clamp } from '../planet/camera'
import { link, useWords, when, type Moment } from '../time/moments'
import { ceiling } from './seat'

// What happened, in a sentence or two, for pages with room beside the globe.
export function Gist({ m }: { m: Moment }) {
  const { words } = useWords()
  return words ? <p className="gist">{words[m.id].what}</p> : null
}
// The event that history tells right now: a card on the map, held by a pin at
// the place where it happened. It goes with the globe and stays inside the
// window.
export function Teller({
  m,
  time,
  running,
  hold,
}: {
  m: Moment
  time: number
  running: boolean
  // Somebody points at the card or has reached it with the keyboard.
  hold: (held: boolean) => void
}) {
  const flag = useRef<HTMLDivElement>(null),
    card = useRef<HTMLAnchorElement>(null),
    room = useRef({ top: 0, w: 0, h: 0 })
  useEffect(() => () => hold(false), [hold])
  // Measured here and not for every frame. The map page draws itself again when
  // the window changes, and this with it.
  useLayoutEffect(() => {
    const { offsetWidth: w, offsetHeight: h } = card.current!
    room.current = { top: ceiling(), w, h }
  })
  useLayoutEffect(() => {
    return planet?.on((f) => {
      const el = flag.current
      if (!el) return
      const p = f.project(...m.at),
        { top, w, h } = room.current,
        half = w / 2 + 10,
        x = clamp(p.x, half, Math.max(half, f.stage.w - half)),
        // Without room above, it hangs below the place.
        under = p.y - h - 34 < top
      el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`
      el.style.setProperty('--aside', (x - p.x).toFixed(1) + 'px')
      el.classList.toggle('under', under)
      el.classList.toggle('gone', !p.front)
    })
  }, [m])
  return (
    <div className="flag gone" ref={flag}>
      <span className="spot" aria-hidden="true" />
      <a
        ref={card}
        href={link(m)}
        onPointerEnter={(e) => e.pointerType === 'mouse' && hold(true)}
        onPointerLeave={() => hold(false)}
        onFocus={(e) => e.target.matches(':focus-visible') && hold(true)}
        onBlur={() => hold(false)}
      >
        <span className="display">{alone(when(m))}</span>
        <b>{m.title}</b>
        <i
          aria-hidden="true"
          style={{
            animationDuration: time + 'ms',
            animationPlayState: running ? 'running' : 'paused',
          }}
        />
      </a>
    </div>
  )
}
