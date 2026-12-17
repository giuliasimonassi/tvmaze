# Episode Guide

A web app for browsing TV shows and their episodes, using the [TVmaze API](https://www.tvmaze.com/api).

**Live demo:** <https://giuliasimonassi.github.io/tvmaze/>. It is published automatically by
`.github/workflows/pages.yml` on every push to `main`.

<!-- Screenshot: run `npm run dev`, search for a show, open it, and save a screenshot as docs/screenshot.png -->
![Episode Guide showing a show's details and episodes](docs/screenshot.png)

## Purpose

Episode Guide lets you search for any TV show and see its details and every episode, grouped by
season. It is built with React, TypeScript, Tailwind CSS and Vite, and runs entirely in the
browser, so there is no back end and no API key.

## Data collection

All data comes live from the public [TVmaze REST API](https://www.tvmaze.com/api)
(`https://api.tvmaze.com`), which needs no key. The app calls three endpoints from the browser
with `fetch`:

| Endpoint | Used for |
| --- | --- |
| `GET /search/shows?q=…` | search results |
| `GET /shows/:id` | show details |
| `GET /shows/:id/episodes?specials=1` | the episode list, including specials |

The client is in `src/api/tvmaze.ts`. It retries HTTP 429 (rate limit) responses and turns the
API's HTML summaries into plain text.

## Data persistence

**Not applicable.** The app does not store data in a database or in the browser's storage. TVmaze
is always the up-to-date source, so a local copy would only go stale. Responses are cached
in memory while the page is open, to avoid repeating requests, and the cache is cleared on
reload. The current search and selected show are kept in the URL (`?q=…&show=…`), so a view can
be bookmarked or shared.

## User interaction

1. Type a show name in the search box. Results appear after a short pause.
2. Select a result's title or poster to open the show's details and episodes.
3. Pick a season, or "All seasons". Turn on "Include specials" to show specials too.
4. Select an episode to expand its summary and image.
5. Use "Back to results" or the browser's back button to return to the search.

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

## Setup

### Requirements

- Node.js 22.18 or newer. Vite needs 20.19+; the unit tests use Node's built-in TypeScript support, which needs 22.18+.
- npm 10 or newer.

### Installation

```bash
git clone <your-repository-url>
cd <repository-folder>
npm ci
```

`npm ci` installs the exact versions in `package-lock.json`. Use `npm install` if you want to update the lockfile.

### Run it locally

```bash
npm run dev
```

No configuration or environment variables are needed. Open the URL Vite prints, usually <http://localhost:5173>. The page reloads automatically when you edit files.

### Production build

```bash
npm run build     # type-checks, then builds into dist/
npm run preview   # serves dist/ at http://localhost:4173
```

`dist/` is a static site. You can deploy it to any static host, such as GitHub Pages, Netlify, Vercel or S3. The app is served from the site root by default. To serve it from a sub-path, such as GitHub Pages at `/<repo>/`, build with `npx vite build --base=/<repo>/`.

### Other scripts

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

## Learning

**What I learned**

- *Working with a REST API.* Searching, then fetching a show and its episodes by ID, is a typical
  pattern: one endpoint finds things, the others return details. Reading the API documentation
  first (rate limits, the `specials` parameter, the licence) saved guesswork.
- *Race conditions in the browser.* With search-as-you-type, an older, slower response can arrive
  after a newer one and overwrite it. Every request is given an `AbortController`, and outdated
  requests are cancelled, so only the latest answer is shown (`src/hooks/useResource.ts`).
- *Dates and timezones.* Turning an air date like `"2024-03-01"` into a JavaScript `Date` treats
  it as midnight UTC, which shows as the previous day in timezones behind UTC. Air dates are
  therefore formatted as plain strings (`src/lib/format.ts`).
- *Rate limits.* TVmaze answers too many requests with HTTP 429. The client waits for the time
  given in the `Retry-After` header and tries again, up to 3 times.
- *Untrusted HTML.* Summaries come from the API as HTML. They are converted to plain text
  instead of being inserted into the page, so the API's markup cannot run in the app.

**A challenge and how I approached it**

When I checked the repository against the submission requirements, the `main` branch held only a
one-line README. All the work was on the unmerged `feature/tvmaze-episode-guide` branch, so
anyone opening the repository would have seen an empty project. I merged it into `main`. I also
noticed that the README described features but not the course's required topics, such as where
the data comes from or what is stored, so I added those sections. The "Data persistence" section
explains why storage is not applicable, instead of leaving it out.

## Limitations and assistance

**Limitations**

- The TVmaze public API is rate-limited (TVmaze guarantees at least 20 calls every 10 seconds per IP address). Very rapid use can still hit the limit after retries. When that happens, the app shows an error with a "Try again" button.
- Caches last only while the page is open. Reloading the page fetches the data again.
- Search returns at most the first 10 matches that TVmaze provides. The API has no paging for search.
- Search, details and episodes only. There is no cast, schedule or watch-list feature.

**Assistance**

- **ChatGPT (prompt writing):** before starting this project, I described to ChatGPT what I
  wanted to achieve and asked it to turn that into a detailed prompt for Claude Code (Claude Opus
  5.5). The prompt set out the goal, the steps I wanted followed and the output I expected. I
  then used it to start the work in Claude Code.
- **Claude Code (building):** the app, tests and documentation were written with **Claude Code** (Anthropic's Claude),
  working from my instructions. The commits are marked with a `Co-Authored-By: Claude` trailer.
- **My role:** I described what to build (first to ChatGPT, to prepare the prompt) and
  directed the work in Claude Code, checked the result
  against the course requirements, decided what to fix, and ran the publication audit (see
  `AUDIT.md`).
- **Libraries:** React, Vite, Tailwind CSS, TypeScript, oxlint, and the Inter font from Fontsource.
- **Data:** TVmaze, under its CC BY-SA licence, credited in the app and in "Data and attribution" above.
- **No code was copied from tutorials.**
