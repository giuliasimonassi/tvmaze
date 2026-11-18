import { useEffect, useRef, useState } from 'react'
import type { Show } from '../api/types'
import type { Resource } from '../hooks/useResource'
import { formatRuntime, htmlToText, showChannel, showYears } from '../lib/format'
import { EpisodeSection } from './EpisodeSection'
import { Poster } from './Poster'
import { Spinner, StatusMessage } from './StatusMessage'

interface ShowDetailsProps {
  showId: number
  show: Resource<Show> & { retry: () => void }
  onBack: () => void
}

export function ShowDetails({ showId, show, onBack }: ShowDetailsProps) {
  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 rounded-lg px-2 py-1.5 -ml-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
          <path d="M12.8 4.2a.75.75 0 0 1 0 1.06L8.06 10l4.74 4.74a.75.75 0 1 1-1.06 1.06l-5.27-5.27a.75.75 0 0 1 0-1.06l5.27-5.27a.75.75 0 0 1 1.06 0Z" />
        </svg>
        Back to results
      </button>

      {show.status === 'loading' && <Spinner label="Loading show…" />}
      {show.status === 'error' && (
        <StatusMessage tone="error" title="This show could not be loaded" onRetry={show.retry}>
          {show.message}
        </StatusMessage>
      )}
      {show.status === 'success' && (
        <>
          <ShowHeader show={show.data} />
          <EpisodeSection key={showId} showId={showId} />
        </>
      )}
    </div>
  )
}

function ShowHeader({ show }: { show: Show }) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [expanded, setExpanded] = useState(false)
  const years = showYears(show)
  const channel = showChannel(show)
  const runtime = formatRuntime(show.averageRuntime ?? show.runtime)
  const summary = htmlToText(show.summary)
  const genres = show.genres ?? []
  const rating = show.rating?.average
  const longSummary = summary.length > 320

  // Move focus to the new show so keyboard and screen reader users land on it.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [show.id])

  return (
    <header className="flex flex-col gap-6 sm:flex-row sm:gap-8">
      <Poster
        src={show.image?.original ?? show.image?.medium}
        alt={`Poster for ${show.name}`}
        label={show.name}
        className="w-40 shrink-0 shadow-2xl shadow-black/50 sm:w-52"
      />
      <div className="min-w-0 flex-1">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-3xl font-bold tracking-tight text-white focus:outline-none sm:text-4xl"
        >
          {show.name}
        </h1>

        <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-300">
          {years && (
            <div>
              <dt className="sr-only">Years</dt>
              <dd>{years}</dd>
            </div>
          )}
          {show.status && (
            <div>
              <dt className="sr-only">Status</dt>
              <dd>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    show.status === 'Running' ? 'bg-emerald-400/10 text-emerald-300' : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {show.status}
                </span>
              </dd>
            </div>
          )}
          {channel && (
            <div>
              <dt className="sr-only">Network</dt>
              <dd>{channel}</dd>
            </div>
          )}
          {runtime && (
            <div>
              <dt className="sr-only">Runtime</dt>
              <dd>{runtime}</dd>
            </div>
          )}
          {rating != null && (
            <div>
              <dt className="sr-only">Rating</dt>
              <dd>
                <span aria-hidden="true" className="text-accent">★ </span>
                {rating.toFixed(1)}
                <span className="sr-only"> out of 10</span>
              </dd>
            </div>
          )}
        </dl>

        {genres.length > 0 && (
          <ul aria-label="Genres" className="mt-4 flex flex-wrap gap-2">
            {genres.map((genre) => (
              <li key={genre} className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
                {genre}
              </li>
            ))}
          </ul>
        )}

        {summary ? (
          <div className="mt-5 max-w-prose">
            <p className={`whitespace-pre-line leading-relaxed text-slate-300 ${expanded ? '' : 'line-clamp-4'}`}>
              {summary}
            </p>
            {longSummary && (
              <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                aria-expanded={expanded}
                className="mt-2 rounded text-sm font-medium text-accent hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {expanded ? 'Show less' : 'Read more'}
              </button>
            )}
          </div>
        ) : (
          <p className="mt-5 text-sm text-slate-500">No description available.</p>
        )}

        <a
          href={show.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-1.5 rounded text-sm font-medium text-slate-200 underline decoration-white/20 underline-offset-4 hover:decoration-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          View {show.name} on TVmaze
          <svg aria-hidden="true" viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="currentColor">
            <path d="M11 3h6v6h-1.5V5.56l-6.72 6.72-1.06-1.06 6.72-6.72H11V3Z" />
            <path d="M4.5 5.5H9V7H5v8h8v-4h1.5v4.5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z" />
          </svg>
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </header>
  )
}
