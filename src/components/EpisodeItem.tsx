import { useId, useState } from 'react'
import type { Episode } from '../api/types'
import { episodeLabel, isSpecial } from '../lib/episodes'
import { formatAirDate, formatRuntime, htmlToText } from '../lib/format'
import { Still } from './Poster'

export function EpisodeItem({ episode }: { episode: Episode }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const special = isSpecial(episode)
  const label = episodeLabel(episode)
  const title = episode.name?.trim() || 'Untitled episode'
  const airDate = formatAirDate(episode.airdate)
  const runtime = formatRuntime(episode.runtime)
  const summary = htmlToText(episode.summary)
  const rating = episode.rating?.average

  return (
    <li className="rounded-xl border border-white/[0.06] bg-white/[0.02] transition hover:border-white/10">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <span
          className={`w-24 shrink-0 font-mono text-xs font-medium tabular-nums ${
            special ? 'text-accent' : 'text-slate-400'
          }`}
        >
          {label}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-slate-100">{title}</span>
          <span className="mt-0.5 block text-xs text-slate-500">
            {[airDate ?? 'Air date unknown', runtime].filter(Boolean).join(' · ')}
          </span>
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="currentColor"
        >
          <path d="M5.2 7.2a.75.75 0 0 1 1.06 0L10 10.94l3.74-3.74a.75.75 0 1 1 1.06 1.06l-4.27 4.27a.75.75 0 0 1-1.06 0L5.2 8.26a.75.75 0 0 1 0-1.06Z" />
        </svg>
      </button>

      {open && (
        <div id={panelId} className="grid gap-4 px-4 pb-4 sm:grid-cols-[minmax(0,240px)_1fr]">
          <Still src={episode.image?.medium ?? episode.image?.original} alt={`Still from ${title}`} label={title} />
          <div className="text-sm leading-relaxed text-slate-300">
            {summary ? (
              <p className="whitespace-pre-line">{summary}</p>
            ) : (
              <p className="text-slate-500">No summary available for this episode.</p>
            )}
            {rating != null && <p className="mt-3 text-xs text-slate-500">Rated {rating.toFixed(1)} / 10 on TVmaze</p>}
          </div>
        </div>
      )}
    </li>
  )
}
