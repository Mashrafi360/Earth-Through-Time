import { useLayoutEffect, useRef, type ComponentProps } from 'react'
import Lookup from '../Lookup'
import { PageBar } from '../shell/PageBar'
import { libraryTabs } from './tabs'

/** Browse profiles, settlements and map records without leaving a pop-up open. */
export function Directory({
  close,
  ...lookup
}: { close: () => void } & Omit<ComponentProps<typeof Lookup>, 'modal'>) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => ref.current?.focus(), [])
  return (
    <div
      className="reader"
      role="main"
      ref={ref}
      tabIndex={-1}
      aria-label="Historical directory"
      onKeyDown={(e) => {
        if (e.key === 'Escape') close()
      }}
    >
      <PageBar
        section="Library"
        close={close}
        tabs={libraryTabs}
        current="Directory"
      />
      <div className="directoryPage">
        <h1>Directory</h1>
        <p>Empires, civilizations, countries, cities and map records.</p>
        <Lookup modal="directory" {...lookup} />
      </div>
    </div>
  )
}
