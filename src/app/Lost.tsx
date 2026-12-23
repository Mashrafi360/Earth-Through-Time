import { type ReactNode } from 'react'
import { useCover } from './director'
// A page with only a message. The planet steps aside so the words can be read.
export function Lost({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  useCover(title)
  return (
    <main id="main" tabIndex={-1} className="lost">
      <h1>{title}</h1>
      {children}
    </main>
  )
}
