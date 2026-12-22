import { Icon } from './Icon'
// A tick on things this reader has already opened.
export const Seen = () => (
  <span className="seen">
    <Icon name="tick" />
    <span className="hidden">Opened</span>
  </span>
)
