// An encyclopedia page goes by its title, any other source by its address.
export const cite = (u: string) => {
  const { hostname, pathname } = new URL(u)
  return hostname.endsWith('wikipedia.org')
    ? decodeURIComponent(pathname.split('/').at(-1)!).replaceAll('_', ' ') +
        ' (Wikipedia)'
    : hostname.replace(/^(www|en)\./, '')
}
