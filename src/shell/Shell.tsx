import {
  BookImage,
  Bookmark,
  ChartNoAxesCombined,
  CircleQuestionMark,
  Columns2,
  Compass,
  LibraryBig,
  Search,
} from 'lucide-react'
import type { Section } from './sections'
import './shell.css'

/** Site-wide menu. It stays available while a page covers the atlas. */
export function Shell({
  section,
  year,
  home,
  map,
  compare,
  open,
}: {
  section: Section
  year?: number
  home: () => void
  map: () => void
  compare: () => void
  open: (dialog: 'search' | 'saved' | 'guide') => void
}) {
  const links = [
    { name: 'Library', href: '#/library', Icon: LibraryBig },
    { name: 'Stories', href: '#/discover', Icon: BookImage },
    {
      name: 'Compare',
      href: '#/compare?tab=maps&x=' + (year ?? 1914),
      Icon: Columns2,
      onClick: compare,
    },
    {
      name: 'Data',
      href: '#/study/world/WLD/' + (year ?? ''),
      Icon: ChartNoAxesCombined,
    },
  ]
  return (
    <header className="shell">
      <button className="brand" title="Earth Through Time home" onClick={home}>
        <img alt="" src="/favicon.svg" />
        <span>Earth Through Time</span>
      </button>
      <nav className="sections" aria-label="Main">
        <button
          aria-current={section === 'Map' ? 'page' : undefined}
          onClick={map}
        >
          <Compass />
          Map
        </button>
        {links.map(({ name, href, Icon, onClick }) => (
          <a
            key={name}
            href={href}
            onClick={onClick}
            aria-current={section === name ? 'page' : undefined}
          >
            <Icon />
            {name}
          </a>
        ))}
      </nav>
      <div className="utilities">
        <button
          className="search"
          title="Search places"
          onClick={() => open('search')}
        >
          <Search />
          <span>Search</span>
          <kbd>/</kbd>
        </button>
        <button title="Saved places" onClick={() => open('saved')}>
          <Bookmark />
        </button>
        <button title="Atlas guide" onClick={() => open('guide')}>
          <CircleQuestionMark />
        </button>
      </div>
    </header>
  )
}
