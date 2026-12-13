import { useId, useState, type ReactNode } from 'react'

// Keep the original wording, including dates and qualifications. Only fold
// at a full sentence break in the longer English catalogue paragraphs.
export function Excerpt({
  text,
  children,
  label = 'More context',
}: {
  text: string
  children?: ReactNode
  label?: string
}) {
  const id = useId()
  const [expanded, setExpanded] = useState(false)
  const end =
    text.length > 125 ? text.search(/(?<=[a-z]{2}[.!?]) (?=[A-Z])/) : -1
  if (end < 0 || text.length - end < 38)
    return (
      <p>
        {text} {children}
      </p>
    )
  return (
    <p className="excerpt">
      {text.slice(0, end)}
      <span id={id} hidden={!expanded}>
        {text.slice(end)}
      </span>{' '}
      <button
        type="button"
        className="readMore"
        aria-controls={id}
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? 'Show less' : label}
      </button>{' '}
      {children}
    </p>
  )
}
