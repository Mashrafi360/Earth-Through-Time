import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './app/App'

// A picture that did not come leaves its room empty instead of showing the
// browser's own sign for it. The same picture element can load another one later.
for (const type of ['error', 'load'])
  document.addEventListener(
    type,
    (e) => {
      if (e.target instanceof HTMLImageElement)
        e.target.toggleAttribute('data-gone', type === 'error')
    },
    true,
  )

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
