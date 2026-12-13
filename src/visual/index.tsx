import { lazy, Suspense } from 'react'
const Room = lazy(() => import('./Room'))
export type Selection = {
  profile?: string
  event?: number
  place?: string
  mode:
    | 'archive'
    | 'profile'
    | 'timeline'
    | 'panel'
    | 'world'
    | 'shelf'
    | 'subject'
    | 'compare'
  close?: () => void
  subject?: number
}
export function Collection(props: Selection) {
  return (
    <Suspense
      fallback={
        props.mode === 'profile' ? (
          <span className="artOpening" role="status">
            Opening collection…
          </span>
        ) : props.mode === 'archive' ? (
          <span role="status">Opening collection…</span>
        ) : null
      }
    >
      <Room {...props} />
    </Suspense>
  )
}
