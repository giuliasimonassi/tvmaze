import type { SearchResult } from '../api/types'
import type { Resource } from '../hooks/useResource'
import { showChannel, yearOf } from '../lib/format'
import { Poster } from './Poster'
import { Spinner, StatusMessage } from './StatusMessage'

interface SearchPanelProps {
  query: string
  onQueryChange: (query: string) => void
  /** The query the shown results belong to (after debouncing). */
  searchedQuery: string
  results: Resource<SearchResult[]> & { retry: () => void }
  selectedId: number | null
  onSelect: (result: SearchResult) => void
}

const EXAMPLES = ['Breaking Bad', 'The Office', 'Severance', 'Doctor Who']

export function SearchPanel({ query, onQueryChange, searchedQuery, results, selectedId, onSelect }: SearchPanelProps) {
  const pending = query.trim() !== searchedQuery.trim()

  return (
    <div className="flex flex-col gap-5">
      <form role="search" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="show-search" className="mb-2 block text-sm font-medium text-slate-300">
          Search TV shows
        </label>
        <div className="relative">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="show-search"
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="e.g. Breaking Bad"
            autoComplete="off"
            spellCheck={false}
            className="w-full rounded-xl border border-white/10 bg-slate-900/80 py-3 pl-11 pr-4 text-base text-white placeholder:text-slate-500 focus:border-accent/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          />
        </div>
      </form>

      <div>
        <SearchResults
          query={query}
          pending={pending}
          searchedQuery={searchedQuery}
          results={results}
          selectedId={selectedId}
          onSelect={onSelect}
          onExample={onQueryChange}
        />
      </div>
    </div>
  )
}

function SearchResults({
  query,
  pending,
  searchedQuery,
  results,
  selectedId,
  onSelect,
  onExample,
}: {
  query: string
  pending: boolean
  searchedQuery: string
  results: SearchPanelProps['results']
  selectedId: number | null
  onSelect: (result: SearchResult) => void
  onExample: (query: string) => void
}) {
  if (!query.trim()) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/[0.02] px-5 py-6">
        <p className="font-semibold text-slate-100">Find a show to browse its episodes</p>
        <p className="mt-1.5 text-sm text-slate-400">Type a title above, or try one of these:</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => onExample(example)}
              className="rounded-full border border-white/10 px-3 py-1.5 text-sm text-slate-200 transition hover:border-accent/50 hover:text-white"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (results.status === 'loading' || (pending && results.status !== 'success')) {
    return <Spinner label="Searching…" />
  }

  if (results.status === 'error') {
    return (
      <StatusMessage tone="error" title="Search failed" onRetry={results.retry}>
        {results.message}
      </StatusMessage>
    )
  }

  if (results.status !== 'success') return null

  if (results.data.length === 0) {
    return (
      <StatusMessage title={`No shows match “${searchedQuery.trim()}”`}>
        Check the spelling or try a shorter title.
      </StatusMessage>
    )
  }

  return (
    <div className={pending ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      <p role="status" className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-500">
        {results.data.length} {results.data.length === 1 ? 'result' : 'results'} for “{searchedQuery.trim()}”
      </p>
      <ul className="flex flex-col gap-2">
        {results.data.map((result) => (
          <ResultItem
            key={result.show.id}
            result={result}
            selected={result.show.id === selectedId}
            onSelect={() => onSelect(result)}
          />
        ))}
      </ul>
    </div>
  )
}

function ResultItem({ result, selected, onSelect }: { result: SearchResult; selected: boolean; onSelect: () => void }) {
  const { show } = result
  const year = yearOf(show.premiered)
  const channel = showChannel(show)
  const details = [show.type, show.language].filter(Boolean).join(' · ')

  return (
    <li
      className={`group relative flex gap-4 rounded-xl border p-2.5 transition ${
        selected
          ? 'border-accent/50 bg-accent/10'
          : 'border-transparent hover:border-white/10 hover:bg-white/[0.04]'
      }`}
    >
      <Poster src={show.image?.medium} alt="" label={show.name} className="w-16 shrink-0" compact />
      <div className="min-w-0 flex-1 py-0.5">
        <h3 className="text-base font-semibold leading-snug text-white">
          <button
            id={`result-${show.id}`}
            type="button"
            onClick={onSelect}
            aria-current={selected ? 'true' : undefined}
            className="text-left after:absolute after:inset-0 after:rounded-xl after:content-[''] hover:text-accent focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-accent"
          >
            {show.name}
          </button>
        </h3>
        <p className="mt-1 text-sm text-slate-300">
          {year ?? 'Year unknown'}
          {channel && <span className="text-slate-400"> · {channel}</span>}
        </p>
        {details && <p className="mt-0.5 text-xs text-slate-500">{details}</p>}
      </div>
    </li>
  )
}
