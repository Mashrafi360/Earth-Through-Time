import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { ArrowLeft, type LucideIcon } from 'lucide-react'
import type { Section } from './sections'

export type Tab = { name: string; href: string; Icon?: LucideIcon }

/** Shared page heading with the way back, section tabs and page actions. */
export function PageBar({
  section,
  close,
  tabs,
  current,
  heading = false,
  children,
}: {
  section: Section
  close?: () => void
  tabs: Tab[]
  current?: string
  /** Use the section name as the h1 when the page has no title of its own. */
  heading?: boolean
  children?: ReactNode
}) {
  const Title = heading ? 'h1' : 'strong'
  const list = useRef<HTMLElement>(null)
  // Narrow screens scroll the tabs sideways. Keep the open one in sight.
  useLayoutEffect(() => {
    const nav = list.current,
      tab = nav?.querySelector<HTMLElement>('[aria-current]')
    if (nav && tab)
      nav.scrollLeft = tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2
  }, [current])
  return (
    <div className="pageBar">
      <button className="pageBack" onClick={close}>
        <ArrowLeft size={17} /> Return to map
      </button>
      <Title className="pageTitle">{section}</Title>
      <nav className="pageTabs" aria-label={section + ' pages'} ref={list}>
        {tabs.map(({ name, href, Icon }) => (
          <a
            key={name}
            href={href}
            aria-current={name === current ? 'page' : undefined}
          >
            {Icon && <Icon size={17} />}
            {name}
          </a>
        ))}
      </nav>
      {children && <div className="pageActions">{children}</div>}
    </div>
  )
}
