// The large date for a stop, no more exact than the date on record.
// "15th century" stays a century. It never becomes "1450".
export type Dated = { pre?: string; main: string; post?: string }
const words: Record<string, string> = { first: '1st', fourth: '4th' }
export function dated(date: string, year: number): Dated {
  const text = date.replace(
      /\b(first|fourth)(?=[- ]century)/i,
      (w) => words[w.toLowerCase()],
    ),
    era = /BCE/.test(text) ? 'BCE' : year > 0 && year < 1000 ? 'CE' : '',
    pre = /^(before|after|from|begun)\b/i.exec(text)?.[1].toLowerCase()
  // A site used across eras. Show the later end and say so.
  if (/BCE/.test(text) && /\bCE/.test(text)) {
    const end = /(\d+(?:st|nd|rd|th))\D*$/.exec(text)?.[1]
    if (end) return { pre: 'up to the', main: end, post: 'century CE' }
  }
  const century =
    /(\d+(?:st|nd|rd|th))(?:(–| to early | to )(\d+(?:st|nd|rd|th)))?/.exec(
      text,
    )
  if (century) {
    const part = /\b(early|mid to late|mid|late)\b/i
      .exec(text)?.[1]
      .toLowerCase()
    return {
      pre: century[3]
        ? undefined
        : (part ?? (/\bc\. /.test(text) ? 'about the' : undefined)),
      main: century[3] ? century[1] + '–' + century[3] : century[1],
      post: (century[3] ? 'centuries' : 'century') + (era ? ' ' + era : ''),
    }
  }
  const digits = String(Math.abs(year)),
    decade = /^\d{4}s/.exec(text)?.[0]
  if (decade) return { main: decade }
  const range = /\d{3,4}–\d{2,4}/.exec(text)?.[0],
    loose = /\bc\. |\baround\b|estimated/i.test(text)
  if (range && (loose || !text.includes(digits) || /BCE/.test(text)))
    return {
      pre: loose ? 'about' : undefined,
      main: range,
      post: era || undefined,
    }
  const plain = pre === 'begun' ? undefined : pre
  return {
    pre: loose || (!plain && !text.includes(digits)) ? 'about' : plain,
    main: text.includes(digits)
      ? digits
      : (/\d{2,4}/.exec(text)?.[0] ?? digits),
    post: era || (year > 0 ? 'CE' : 'BCE'),
  }
}
