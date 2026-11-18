export interface TvImage {
  medium: string | null
  original: string | null
}

export interface Country {
  name: string
  code: string
}

export interface Channel {
  id: number
  name: string
  country: Country | null
}

export interface Show {
  id: number
  url: string
  name: string
  type: string | null
  language: string | null
  genres: string[] | null
  status: string | null
  runtime: number | null
  averageRuntime: number | null
  premiered: string | null
  ended: string | null
  rating: { average: number | null } | null
  network: Channel | null
  webChannel: Channel | null
  image: TvImage | null
  summary: string | null
}

export interface SearchResult {
  score: number
  show: Show
}

export interface Episode {
  id: number
  url: string
  name: string | null
  season: number
  number: number | null
  type: string | null
  airdate: string | null
  runtime: number | null
  rating: { average: number | null } | null
  image: TvImage | null
  summary: string | null
}
