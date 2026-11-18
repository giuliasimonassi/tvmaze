# Episode Guide

A web app for browsing TV shows and their episodes, using the [TVmaze API](https://www.tvmaze.com/api).

Search for a show, then select its title or poster to see every episode, grouped by season.

Built with React, TypeScript, Tailwind CSS and Vite. Data is fetched live from TVmaze in the browser, so there is no back end and no API key is needed.

## Features

- **Search:** results update as you type, after a 350 ms pause. They keep TVmaze's relevance order and show the poster, premiere year, network or streaming service, type and language, so shows with the same title can be told apart.
- **Show details:** poster, years, status, network, runtime, rating, genres, description and a link to the show's TVmaze page.
- **Episodes:**
  - Grouped by season, with an "All seasons" option and a season selector.
  - Specials are hidden by default. The "Include specials" toggle shows them without a new request.
  - Each episode shows its label (`S01 E01`, or `Special`), title, air date and runtime. Selecting an episode expands its summary and image.
- **Navigation:**
  - On desktop, a results sidebar sits next to a details panel. On mobile, the layout is a single column.
  - "Back to results" and the browser's back button both return to the search with the query and results intact.
  - The URL (`?q=…&show=…`) can be bookmarked or shared.
- **Reliability:**
  - Shows loading, empty and error states, with a retry button.
  - HTTP 429 responses are retried up to 3 times, honouring `Retry-After`.
  - Outdated requests are aborted, so a slow response can never replace newer data.
  - Searches, shows and episode lists are cached in memory.
  - Summaries are converted to plain text and never rendered as HTML.
  - Date-only air dates are formatted without timezone shifts.
- **Accessibility:** every control works with the keyboard and has a visible focus state and a label. The app announces status changes and moves focus to the opened show.

## Requirements

- Node.js 22.18 or newer. Vite needs 20.19+; the unit tests use Node's built-in TypeScript support, which needs 22.18+.
- npm 10 or newer.

## Installation

```bash
git clone <your-repository-url>
cd <repository-folder>
npm ci
```

`npm ci` installs the exact versions in `package-lock.json`. Use `npm install` if you want to update the lockfile.

## Local development

```bash
npm run dev
```

Open the URL Vite prints, usually <http://localhost:5173>. The page reloads automatically when you edit files.

## Production build

```bash
npm run build     # type-checks, then builds into dist/
npm run preview   # serves dist/ at http://localhost:4173
```

`dist/` is a static site. You can deploy it to any static host, such as GitHub Pages, Netlify, Vercel or S3. The app is served from the site root by default. To serve it from a sub-path, such as GitHub Pages at `/<repo>/`, build with `npx vite build --base=/<repo>/`.

## Other scripts

| Command | What it does |
| --- | --- |
| `npm test` | Runs unit tests for formatting, episode grouping and API retry logic (Node's built-in test runner) |
| `npm run lint` | Lints with oxlint |
| `npm run typecheck` | Type-checks without building |

## Project structure

```
src/
  api/          TVmaze client (fetch, 429 retries, errors, in-memory caches) and types
  hooks/        useDebouncedValue and useResource (abortable, cached, stale-safe loading)
  lib/          Pure helpers: HTML-to-text, date and runtime formatting, episode grouping
  components/   SearchPanel, ShowDetails, EpisodeSection, EpisodeItem, Poster, StatusMessage
  App.tsx       Layout, URL state and navigation
tests/          Unit tests (node:test)
```

## Data and attribution

Data is provided by [TVmaze](https://www.tvmaze.com) under its [API licence](https://www.tvmaze.com/api#licensing) (CC BY-SA). The app shows a "Data provided by TVmaze" link on every screen, plus a link to each show's TVmaze page.

## Known limitations

- The TVmaze public API is rate-limited (TVmaze guarantees at least 20 calls every 10 seconds per IP address). Very rapid use can still hit the limit after retries. When that happens, the app shows an error with a "Try again" button.
- Caches last only while the page is open. Reloading the page fetches the data again.
- Search returns at most the first 10 matches that TVmaze provides. The API has no paging for search.
