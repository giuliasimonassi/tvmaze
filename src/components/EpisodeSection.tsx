import { useId, useMemo, useState } from 'react'
import { episodeCache, getEpisodes } from '../api/tvmaze'
import { useResource } from '../hooks/useResource'
import { filterEpisodes, groupBySeason, isSpecial, seasonName } from '../lib/episodes'
import { EpisodeItem } from './EpisodeItem'
import { Spinner, StatusMessage } from './StatusMessage'

type SeasonChoice = 'all' | number

export function EpisodeSection({ showId }: { showId: number }) {
  const episodes = useResource(String(showId), (signal) => getEpisodes(showId, signal), episodeCache)
  const [seasonChoice, setSeasonChoice] = useState<SeasonChoice>('all')
  const [includeSpecials, setIncludeSpecials] = useState(false)
  const selectId = useId()
  const toggleId = useId()

  const all = episodes.status === 'success' ? episodes.data : null
  const specialCount = useMemo(() => (all ? all.filter(isSpecial).length : 0), [all])
  const groups = useMemo(
    () => (all ? groupBySeason(filterEpisodes(all, includeSpecials)) : []),
    [all, includeSpecials],
  )

  // A season that only holds specials disappears when specials are hidden; fall back to all seasons.
  const effectiveSeason: SeasonChoice =
    seasonChoice !== 'all' && groups.some((group) => group.season === seasonChoice) ? seasonChoice : 'all'
  const visibleGroups = effectiveSeason === 'all' ? groups : groups.filter((group) => group.season === effectiveSeason)
  const visibleCount = visibleGroups.reduce((total, group) => total + group.episodes.length, 0)

  return (
    <section aria-labelledby="episodes-heading" className="mt-10">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="episodes-heading" className="text-xl font-semibold text-white">
            Episodes
          </h2>
          {all && all.length > 0 && (
            <p role="status" className="mt-1 text-sm text-slate-400">
              {visibleCount} {visibleCount === 1 ? 'episode' : 'episodes'}
              {effectiveSeason === 'all' ? ` across ${groups.length} ${groups.length === 1 ? 'season' : 'seasons'}` : ''}
            </p>
          )}
        </div>

        {all && all.length > 0 && (
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label htmlFor={selectId} className="text-sm text-slate-400">
                Season
              </label>
              <select
                id={selectId}
                value={effectiveSeason === 'all' ? 'all' : String(effectiveSeason)}
                onChange={(event) =>
                  setSeasonChoice(event.target.value === 'all' ? 'all' : Number(event.target.value))
                }
                className="rounded-lg border border-white/10 bg-slate-900 py-2 pl-3 pr-8 text-sm text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <option value="all">All seasons</option>
                {groups.map((group) => (
                  <option key={group.season} value={group.season}>
                    {seasonName(group.season)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                id={toggleId}
                type="button"
                role="switch"
                aria-checked={includeSpecials}
                disabled={specialCount === 0}
                onClick={() => setIncludeSpecials((value) => !value)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-40 ${
                  includeSpecials ? 'bg-accent' : 'bg-slate-700'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    includeSpecials ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
              <label htmlFor={toggleId} className="text-sm text-slate-300">
                Include specials{' '}
                <span className="text-slate-500">({specialCount})</span>
              </label>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6">
        {episodes.status === 'loading' && <Spinner label="Loading episodes…" />}

        {episodes.status === 'error' && (
          <StatusMessage tone="error" title="Episodes could not be loaded" onRetry={episodes.retry}>
            {episodes.message}
          </StatusMessage>
        )}

        {all && all.length === 0 && (
          <StatusMessage title="No episodes listed">TVmaze has no episode information for this show yet.</StatusMessage>
        )}

        {all && all.length > 0 && visibleGroups.length === 0 && (
          <StatusMessage title="Only specials are listed for this show">
            Turn on “Include specials” to see them.
          </StatusMessage>
        )}

        <div className="flex flex-col gap-8">
          {visibleGroups.map((group) => (
            <section key={group.season} aria-labelledby={`season-${showId}-${group.season}`}>
              <h3
                id={`season-${showId}-${group.season}`}
                className="mb-3 flex items-baseline gap-3 text-sm font-semibold uppercase tracking-wider text-slate-300"
              >
                {seasonName(group.season)}
                <span className="text-xs font-normal normal-case tracking-normal text-slate-500">
                  {group.episodes.length} {group.episodes.length === 1 ? 'episode' : 'episodes'}
                </span>
              </h3>
              <ol className="flex flex-col gap-2">
                {group.episodes.map((episode) => (
                  <EpisodeItem key={episode.id} episode={episode} />
                ))}
              </ol>
            </section>
          ))}
        </div>
      </div>
    </section>
  )
}
