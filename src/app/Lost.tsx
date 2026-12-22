import { useEffect, type ReactNode } from 'react'
import { veil } from './director'
// A page with only a message. The planet steps aside so the words can be read.
export function Lost({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  useEffect(() => {
    document.title = title + ' · Earth Through Time'
    veil(1)
    return () => veil(0)
  }, [title])
  return (
    <main id="main" tabIndex={-1} className="lost">
      <h1>{title}</h1>
      {children}
    </main>
  )
}
