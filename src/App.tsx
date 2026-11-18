import { useCallback, useEffect, useRef, useState } from 'react'
import { getShow, searchCache, searchKey, searchShows, showCache } from './api/tvmaze'
import type { SearchResult } from './api/types'
import { SearchPanel } from './components/SearchPanel'
import { ShowDetails } from './components/ShowDetails'
import { useDebouncedValue } from './hooks/useDebouncedValue'
import { useResource } from './hooks/useResource'

const SEARCH_DEBOUNCE_MS = 350

interface UrlState {
  query: string
  showId: number | null
}

function readUrl(): UrlState {
  const params = new URLSearchParams(window.location.search)
  const show = Number(params.get('show'))
  return {
    query: params.get('q') ?? '',
    showId: Number.isInteger(show) && show > 0 ? show : null,
  }
}

function writeUrl(state: UrlState, mode: 'push' | 'replace') {
  const params = new URLSearchParams()
  if (state.query.trim()) params.set('q', state.query)
  if (state.showId !== null) params.set('show', String(state.showId))
  const search = params.toString()
  const url = `${window.location.pathname}${search ? `?${search}` : ''}`
  if (mode === 'push') window.history.pushState({ tvmazeDetail: true }, '', url)
  else window.history.replaceState(window.history.state, '', url)
}

export default function App() {
  const [initial] = useState(readUrl)
  const [query, setQuery] = useState(initial.query)
  const [showId, setShowId] = useState<number | null>(initial.showId)
  const lastSelectedRef = useRef<number | null>(initial.showId)

  const debouncedQuery = useDebouncedValue(query, SEARCH_DEBOUNCE_MS)
  const searchedQuery = debouncedQuery.trim() ? debouncedQuery : ''
  const results = useResource(
    searchedQuery ? searchKey(searchedQuery) : null,
    async (signal) => {
      const data = await searchShows(searchedQuery.trim(), signal)
      for (const { show } of data) showCache.set(String(show.id), show)
      return data
    },
    searchCache,
  )

  const show = useResource(
    showId !== null ? String(showId) : null,
    (signal) => getShow(showId as number, signal),
    showCache,
  )

  // Browser back/forward moves between the results and a show.
  useEffect(() => {
    const onPopState = () => {
      const state = readUrl()
      setQuery(state.query)
      setShowId(state.showId)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  // When returning to the results, put focus back on the show that was open.
  useEffect(() => {
    if (showId !== null || lastSelectedRef.current === null) return
    const button = document.getElementById(`result-${lastSelectedRef.current}`)
    button?.focus()
  }, [showId])

  const handleQueryChange = useCallback(
    (value: string) => {
      setQuery(value)
      writeUrl({ query: value, showId }, 'replace')
    },
    [showId],
  )

  const handleSelect = useCallback(
    (result: SearchResult) => {
      showCache.set(String(result.show.id), result.show)
      lastSelectedRef.current = result.show.id
      if (result.show.id === showId) return
      writeUrl({ query, showId: result.show.id }, showId === null ? 'push' : 'replace')
      setShowId(result.show.id)
      window.scrollTo({ top: 0 })
    },
    [query, showId],
  )

  const handleBack = useCallback(() => {
    if (window.history.state?.tvmazeDetail) {
      window.history.back()
    } else {
      writeUrl({ query, showId: null }, 'replace')
      setShowId(null)
    }
  }, [query])

  const hasShow = showId !== null

  return (
    <div className="min-h-screen bg-ink text-slate-100 lg:grid lg:grid-cols-[minmax(340px,420px)_1fr]">
      <aside
        className={`flex-col border-white/10 lg:sticky lg:top-0 lg:flex lg:h-screen lg:border-r ${
          hasShow ? 'hidden' : 'flex min-h-screen lg:min-h-0'
        }`}
      >
        <div className="flex-1 overflow-y-auto px-5 pb-8 pt-6 sm:px-8 lg:px-6">
          <Brand />
          <h2 className="sr-only">Search</h2>
          <div className="mt-6">
            <SearchPanel
              query={query}
              onQueryChange={handleQueryChange}
              searchedQuery={searchedQuery}
              results={results}
              selectedId={showId}
              onSelect={handleSelect}
            />
          </div>
        </div>
        <Attribution className="border-t border-white/10 px-5 py-4 sm:px-8 lg:px-6" />
      </aside>

      <main className={`${hasShow ? 'block' : 'hidden lg:block'} min-w-0`}>
        <div className="mx-auto max-w-4xl px-5 py-6 sm:px-8 lg:px-12 lg:py-10">
          {hasShow ? (
            <ShowDetails showId={showId} show={show} onBack={handleBack} />
          ) : (
            <EmptyDetails />
          )}
        </div>
        {hasShow && <Attribution className="border-t border-white/10 px-5 py-4 sm:px-8 lg:hidden" />}
      </main>
    </div>
  )
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-ink" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2.25">
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <path d="m8 2 4 4 4-4" />
        </svg>
      </span>
      <span className="text-lg font-semibold tracking-tight text-white">Episode Guide</span>
    </div>
  )
}

function EmptyDetails() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-slate-500" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="5" width="18" height="12" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      </div>
      <p className="mt-4 font-semibold text-slate-200">No show selected</p>
      <p className="mt-1 max-w-xs text-sm text-slate-500">Search for a show, then pick it to see every episode by season.</p>
    </div>
  )
}

function Attribution({ className = '' }: { className?: string }) {
  return (
    <footer className={`text-xs text-slate-500 ${className}`}>
      Data provided by{' '}
      <a
        href="https://www.tvmaze.com"
        target="_blank"
        rel="noopener noreferrer"
        className="rounded font-medium text-slate-300 underline decoration-white/20 underline-offset-2 hover:decoration-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        TVmaze
      </a>
    </footer>
  )
}
