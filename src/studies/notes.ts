import { told } from '../dates'
import rows from './notes.json'

export const notes = rows.map((n) => ({
  ...n,
  q: told(n.q),
  text: told(n.text),
}))
