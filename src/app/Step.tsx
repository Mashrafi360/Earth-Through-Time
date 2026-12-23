import { Icon } from './Icon'

// An arrow to the one before or after. At either end it goes quiet, but the
// keyboard keeps its place on it.
export const Step = ({
  way,
  label,
  end,
  go,
  className = '',
}: {
  way: 'left' | 'right'
  label: string
  end: boolean
  go: () => void
  className?: string
}) => (
  <button
    className={'square ' + className}
    aria-label={label}
    aria-disabled={end || undefined}
    onClick={() => end || go()}
  >
    <Icon name={way} />
  </button>
)
