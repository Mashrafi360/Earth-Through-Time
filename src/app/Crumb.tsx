import { Icon } from './Icon'
// The way back up, at the top of every page behind Explore or Play.
export const Crumb = ({
  to,
  href = '#/' + to.toLowerCase(),
}: {
  to: string
  href?: string
}) => (
  <a className="crumb" href={href}>
    <Icon name="left" />
    {to}
  </a>
)
