import type { Episode, SearchResult, Show } from './types'

export const API_BASE = 'https://api.tvmaze.com'

const MAX_RETRIES = 3
const BASE_DELAY_MS = 1000
const MAX_DELAY_MS = 5000

export class ApiError extends Error {
  readonly status: number | null

  constructor(message: string, status: number | null = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    function onAbort() {
      clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

/** Delay before the next attempt after an HTTP 429: honours Retry-After, else backs off exponentially. */
export function retryDelay(attempt: number, retryAfter: string | null): number {
  const seconds = retryAfter ? Number(retryAfter) : NaN
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(seconds * 1000, MAX_DELAY_MS)
  }
  return Math.min(BASE_DELAY_MS * 2 ** attempt, MAX_DELAY_MS)
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    let response: Response
    try {
      response = await fetch(`${API_BASE}${path}`, { signal })
    } catch (error) {
      if (isAbortError(error)) throw error
      throw new ApiError('Could not reach TVmaze. Check your connection and try again.')
    }

    if (response.status === 429 && attempt < MAX_RETRIES) {
      await sleep(retryDelay(attempt, response.headers.get('Retry-After')), signal)
      continue
    }

    if (!response.ok) {
      const message =
        response.status === 429
          ? 'TVmaze is receiving too many requests. Wait a moment and try again.'
          : response.status === 404
            ? 'TVmaze could not find this item.'
            : `TVmaze returned an error (HTTP ${response.status}).`
      throw new ApiError(message, response.status)
    }

    try {
      return (await response.json()) as T
    } catch (error) {
      if (isAbortError(error)) throw error
      throw new ApiError('TVmaze sent a response that could not be read.')
    }
  }
}

export function searchShows(query: string, signal?: AbortSignal): Promise<SearchResult[]> {
  return getJson<SearchResult[]>(`/search/shows?q=${encodeURIComponent(query)}`, signal)
}

export function getShow(showId: number, signal?: AbortSignal): Promise<Show> {
  return getJson<Show>(`/shows/${showId}`, signal)
}

export function getEpisodes(showId: number, signal?: AbortSignal): Promise<Episode[]> {
  return getJson<Episode[]>(`/shows/${showId}/episodes?specials=1`, signal)
}

/** In-memory caches, kept for the lifetime of the page. */
export const searchCache = new Map<string, SearchResult[]>()
export const showCache = new Map<string, Show>()
export const episodeCache = new Map<string, Episode[]>()

export function searchKey(query: string): string {
  return query.trim().toLowerCase()
}
