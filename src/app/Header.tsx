import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import type { Route } from './route'
export const sections: [Route['scene'][], string, string, string][] = [
  [['world'], '#/', 'Map', 'Turn the globe and see the world at any date'],
  [
    ['ages', 'profile'],
    '#/ages',
    'Timeline',
    'Every turning point and civilization, period by period',
  ],
  [
    ['journeys'],
    '#/discover',
    'Stories',
    'Guided tours of the map and short picture journeys',
  ],
  [
    ['gallery'],
    '#/archive',
    'Gallery',
    'Objects, buildings and photographs from every age',
  ],
  [
    ['compare'],
    '#/compare',
    'Compare',
    'Two dates, two places or two lives, side by side',
  ],
  [
    ['measure'],
    '#/study',
    'Data',
    'Population, health, energy and trade on the globe',
  ],
]
export function Header({
  scene,
  search,
}: {
  scene: Route['scene']
  search: () => void
}) {
  const sheet = useRef<HTMLDialogElement>(null),
    [scrolled, set] = useState(false)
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
          Earth Through Time
        </a>
        <nav aria-label="Main">
          {sections.map(([s, href, name]) => (
            <a
              key={name}
              href={href}
              aria-current={s.includes(scene) ? 'page' : undefined}
            >
              {name}
            </a>
          ))}
        </nav>
        <button className="find" onClick={search} title="Search ( / )">
          <Icon name="search" />
          <span>Search</span>
        </button>
        <button
          className="square menu"
          onClick={() => sheet.current?.showModal()}
          aria-label="Menu"
        >
          <Icon name="menu" />
        </button>
      </header>
      <dialog
        ref={sheet}
        className="sheet menuSheet"
        aria-label="Menu"
        onClick={(e) =>
          (e.target as Element).closest('a') && sheet.current?.close()
        }
      >
        <button
          className="square"
          onClick={() => sheet.current?.close()}
          aria-label="Close menu"
        >
          <Icon name="close" />
        </button>
        {sections.map(([s, href, name, text]) => (
          <a
            key={name}
            href={href}
            className="display"
            aria-current={s.includes(scene) ? 'page' : undefined}
          >
            {name}
            <small>{text}</small>
          </a>
        ))}
        <a href="#/about" className="display">
          About
          <small>Sources, methods and what this atlas cannot show</small>
        </a>
      </dialog>
    </div>
  )
}
