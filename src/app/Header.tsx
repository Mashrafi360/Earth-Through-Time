import { useEffect, useState } from 'react'
import { Icon } from './Icon'
import { mapped, useDirector } from './director'
import { door, useRoute, visit } from './route'
import { surprise } from './surprise'

// Three words hold the whole atlas, so they fit on every screen and nothing
// has to hide behind a menu button.
const doors = [
  ['Map', ''],
  ['Library', '#/explore'],
  ['Play', '#/play'],
]
// The globe from the browser tab, which stands in for the name on phones.
const Mark = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <g transform="rotate(-23 32 32)">
      <circle cx="32" cy="32" r="30" fill="#0f3352" />
      <path fill="#7a4186" d="M32 2a30 30 0 0 0 0 60Q66 32 32 2z" />
      <path fill="#a2c0a6" d="M32 2a30 30 0 0 0 0 60Q52 32 32 2z" />
      <path fill="#f2efe4" d="M32 2a30 30 0 0 0 0 60Q38 32 32 2z" />
      <path fill="#9e2a1c" d="M32 2a30 30 0 0 0 0 60Q24 32 32 2z" />
      <path fill="#cd6f3f" d="M32 2a30 30 0 0 0 0 60Q11 32 32 2z" />
      <path fill="#1b67a6" d="M32 2a30 30 0 0 0 0 60Q-2 32 32 2z" />
    </g>
  </svg>
)
export function Header({ search }: { search: () => void }) {
  const here = door(useRoute()),
    [scrolled, set] = useState(false),
    [rolls, roll] = useState(0)
  // The way to the map follows its date.
  useDirector()
  useEffect(() => {
    const f = () => set(scrollY > 24)
    f()
    addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  return (
    <div className={scrolled ? 'scrolled' : ''}>
      <header className="top">
        <a
          className="mark display"
          href="#/"
          aria-label="Earth Through Time, home"
        >
          <Mark />
          <span>Earth Through Time</span>
        </a>
        <nav aria-label="Main">
          {doors.map(([name, href]) => (
            <a
              key={name}
              href={href || mapped()}
              aria-current={name === here ? 'page' : undefined}
            >
              {name}
            </a>
          ))}
        </nav>
        <div className="ways">
          <button
            className="find"
            onClick={() => {
              roll(rolls + 1)
              visit(surprise())
            }}
            aria-label="Surprise me"
            title="Something from history at random"
          >
            <span className="die" key={rolls} data-rolled={rolls || undefined}>
              <Icon name="die" />
            </span>
            <span className="word">Surprise me</span>
          </button>
          <button
            className="find"
            onClick={search}
            aria-label="Search"
            title="Search ( / )"
          >
            <Icon name="search" />
            <span className="word">Search</span>
          </button>
        </div>
      </header>
    </div>
  )
}
