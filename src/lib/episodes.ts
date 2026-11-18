import type { Episode } from '../api/types'
import { pad2 } from './format.ts'

/** TVmaze marks specials through the episode type, e.g. "significant_special" or "insignificant_special". */
export function isSpecial(episode: Pick<Episode, 'type'>): boolean {
  const type = episode.type?.toLowerCase() ?? ''
  return type.startsWith('special') || type.includes('_special') || type === 'special'
}

export function episodeLabel(episode: Pick<Episode, 'season' | 'number' | 'type'>): string {
  const hasSeason = Number.isFinite(episode.season) && episode.season > 0
  if (isSpecial(episode)) return 'Special'
  if (episode.number == null) return hasSeason ? `S${pad2(episode.season)}` : 'Unnumbered'
  return hasSeason ? `S${pad2(episode.season)} E${pad2(episode.number)}` : `E${pad2(episode.number)}`
}

export interface SeasonGroup {
  season: number
  episodes: Episode[]
}

/**
 * Groups episodes by season. Seasons are sorted numerically; within a season the
 * API's airing order is kept as received.
 */
export function groupBySeason(episodes: Episode[]): SeasonGroup[] {
  const groups = new Map<number, Episode[]>()
  for (const episode of episodes) {
    const season = Number.isFinite(episode.season) ? episode.season : 0
    const list = groups.get(season)
    if (list) list.push(episode)
    else groups.set(season, [episode])
  }
  return [...groups.entries()].sort(([a], [b]) => a - b).map(([season, list]) => ({ season, episodes: list }))
}

export function filterEpisodes(episodes: Episode[], includeSpecials: boolean): Episode[] {
  return includeSpecials ? episodes : episodes.filter((episode) => !isSpecial(episode))
}

export function seasonName(season: number): string {
  return season > 0 ? `Season ${season}` : 'Other episodes'
}
