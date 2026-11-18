import type { Show } from '../api/types'

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
}

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    if (entity[0] === '#') {
      const hex = entity[1] === 'x' || entity[1] === 'X'
      const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10)
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match
  })
}

/**
 * Converts a TVmaze HTML summary to plain text. Tags are stripped rather than rendered,
 * so the result is always safe to display as a React text node.
 */
export function htmlToText(html: string | null | undefined): string {
  if (!html) return ''
  const text = html
    .replace(/<\s*(script|style)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*br\s*\/?\s*>/gi, '\n')
    .replace(/<\s*\/\s*(p|div|li|h[1-6])\s*>/gi, '\n\n')
    .replace(/<[^>]*>/g, '')
  return decodeEntities(text)
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Formats a date-only string (YYYY-MM-DD) without passing through Date, so no timezone shift can occur. */
export function formatAirDate(date: string | null | undefined): string | null {
  if (!date) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (!match) return null
  const [, year, month, day] = match
  const monthName = MONTHS[Number(month) - 1]
  if (!monthName) return null
  return `${Number(day)} ${monthName} ${year}`
}

export function yearOf(date: string | null | undefined): string | null {
  const match = date ? /^(\d{4})/.exec(date) : null
  return match ? match[1] : null
}

export function showYears(show: Pick<Show, 'premiered' | 'ended' | 'status'>): string | null {
  const start = yearOf(show.premiered)
  if (!start) return null
  const end = yearOf(show.ended)
  if (end) return end === start ? start : `${start}–${end}`
  if (show.status === 'Running' || show.status === 'In Development') return `${start}–present`
  return start
}

/** Network or streaming service, with the country code when one exists. */
export function showChannel(show: Pick<Show, 'network' | 'webChannel'>): string | null {
  const channel = show.network ?? show.webChannel
  if (!channel) return null
  return channel.country?.code ? `${channel.name} (${channel.country.code})` : channel.name
}

export function formatRuntime(minutes: number | null | undefined): string | null {
  if (!minutes || minutes <= 0) return null
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} h ${rest} min` : `${hours} h`
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

/** Uses the https form of an image URL so it loads on secure pages. */
export function secureUrl(url: string | null | undefined): string | null {
  if (!url) return null
  return url.replace(/^http:\/\//, 'https://')
}
