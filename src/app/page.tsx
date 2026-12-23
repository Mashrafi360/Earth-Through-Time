import { lazy, useState, type ComponentType } from 'react'

type Load<P> = () => Promise<{ default: ComponentType<P> }>
const waiting: (() => Promise<unknown>)[] = []

// The atlas may have been updated since it was opened. Its older files are gone
// then, and only the new version can open the page. It is tried once.
const RENEWED = 'ett-renewed'
async function renew(e: unknown): Promise<never> {
  try {
    if (Date.now() - Number(sessionStorage.getItem(RENEWED)) < 60_000) throw e
    const { ok } = await fetch(location.pathname, { cache: 'no-store' })
    if (!ok) throw e
    sessionStorage.setItem(RENEWED, String(Date.now()))
  } catch {
    // Without a connection a reload would lose the pages that are here.
    throw e
  }
  location.reload()
  return new Promise(() => {})
}

// The code of a page comes when someone goes there, or before that while they
// look at another one. What is here already opens at once, without an empty
// moment in between.
export function page<P extends object = object>(load: Load<P>) {
  let own: ComponentType<P> | undefined
  const get: Load<P> = async () => {
      const m = await load()
      own = m.default
      return m
    },
    Later = lazy(() => get().catch(renew))
  waiting.push(get)
  return function Page(props: P) {
    // It stays the same one for as long as it is open.
    const [Own] = useState<ComponentType<P>>(
      () => own ?? (Later as unknown as ComponentType<P>),
    )
    return <Own {...props} />
  }
}
// Fetches the other pages one by one, whenever there is nothing else to do.
let busy = false
export async function ahead() {
  const { connection } = navigator as { connection?: { saveData?: boolean } }
  if (busy || connection?.saveData) return
  busy = true
  for (let next; (next = waiting.shift());) {
    await new Promise<unknown>((go) =>
      'requestIdleCallback' in window
        ? requestIdleCallback(go, { timeout: 2000 })
        : setTimeout(go, 200),
    )
    // Without a connection the page itself will ask again, and say so.
    await next().catch(() => {})
  }
  busy = false
}
