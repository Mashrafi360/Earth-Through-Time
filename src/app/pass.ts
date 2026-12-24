import { flushSync } from 'react-dom'
import { still } from './director'
import { passing, type Way } from './route'

// From one page to another. The night and the words at the top stay where they
// are. The old page goes quickly and the new one comes out of the dark. The
// movement is in app.css. Older browsers and readers who ask for less movement
// get the new page at once.
let last: ViewTransition | undefined
passing((change: () => void, way: Way) => {
  const root = document.documentElement
  if (!document.startViewTransition || still.matches || document.hidden)
    return change()
  root.dataset.pass = way
  const next = document.startViewTransition(() => flushSync(change))
  last = next
  // The browser may skip it, for one when another step follows at once.
  next.ready.catch(() => {})
  void next.finished
    .catch(() => {})
    .then(() => {
      if (last === next) delete root.dataset.pass
    })
})
