// Lazy entry shared by directory and historical search.
import { findHistory } from './searchHistory'
import { libraryMatches } from './library/search'
export { Catalogue } from './CatalogueResults'

export function preferredHistory(query: string) {
  return !libraryMatches(query).length ? findHistory(query)[0] : undefined
}
