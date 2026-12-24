// An encyclopedia page goes by its title, any other source by who keeps it.
const keepers: Record<string, string> = {
  'britannica.com': 'Britannica',
  'worldhistory.org': 'World History Encyclopedia',
  'metmuseum.org': 'The Metropolitan Museum of Art',
  'images.metmuseum.org': 'The Metropolitan Museum of Art',
  'whc.unesco.org': 'UNESCO World Heritage',
  'pleiades.stoa.org': 'Pleiades, places of the ancient world',
  'history.state.gov': 'US Office of the Historian',
  'archives.gov': 'US National Archives',
  'iwm.org.uk': 'Imperial War Museums',
  'encyclopedia.ushmm.org': 'Holocaust Encyclopedia',
  'who.int': 'World Health Organization',
  'un.org': 'United Nations',
  'news.un.org': 'United Nations',
  'airandspace.si.edu': 'National Air and Space Museum',
  'mathshistory.st-andrews.ac.uk': 'MacTutor, history of mathematics',
  'nma.gov.au': 'National Museum of Australia',
}
const titled = (host: string, parts: string[]) =>
  host.endsWith('wikipedia.org')
    ? parts.at(-1)
    : host === 'britannica.com'
      ? parts[1]?.replaceAll('-', ' ')
      : host === 'worldhistory.org'
        ? parts.findLast((s) => !/^\d+$/.test(s) && s !== 'article')
        : undefined
export const cite = (u: string) => {
  const { hostname, pathname } = new URL(u),
    host = hostname.replace(/^(www|en)\./, ''),
    title = titled(host, pathname.split('/').filter(Boolean)),
    keeper = host === 'wikipedia.org' ? 'Wikipedia' : (keepers[host] ?? host)
  return title
    ? decodeURIComponent(title)
        .replaceAll('_', ' ')
        .replace(/^./, (c) => c.toUpperCase())
        // The article about the Prophet, and no other Muhammad.
        .replace(/^Muhammad$/, '$&\u00a0(Pbuh)') + ` (${keeper})`
    : keeper
}
