# Publication audit: tvmaze (Episode Guide)

The course's audit prompt was run with my coding assistant (Claude Code) from the project root,
on 25 November 2026. I reviewed the findings, fixed the relevant issues, and ran the audit
again. This file is sanitized: it contains no secret values or personal data.

## What was checked

- Git status, tracked files, branches and the full commit history of every branch.
- Secrets and credentials (API keys, tokens, private keys, passwords) in files and in history.
- Personal or sensitive data in files and in commit metadata.
- Files that should be excluded (`node_modules/`, `dist/`, `.env*`, logs, coverage, editor
  folders) and whether `.gitignore` covers them.
- Dependencies (`package.json` and the lockfile), the Node version requirement, setup and run
  instructions, and whether configuration is needed.
- README coverage of the required sections.
- How untrusted API content (HTML summaries) is handled.

## Round 1: findings

**Confirmed issues to resolve before publishing**

| # | Issue | Location | Action needed? |
|---|---|---|---|
| 1 | All the code was on the unmerged branch `feature/tvmaze-episode-guide`. `main` held only a one-line README. | branch `main` | **Yes.** The submission would look empty. |
| 2 | The README covered features and setup but lacked the required sections Purpose, Data collection, Data persistence, User interaction, Learning, and Limitations and assistance (it had "Known limitations" only), and had no screenshot. | `README.md` | **Yes.** These are required. |

**Checked and found fine (no action)**

- No secrets in files or history. The TVmaze API needs no key, and the app needs no environment
  variables.
- `.gitignore` covers `node_modules`, `dist`, `.env`/`.env.*`, logs, coverage, `*.tsbuildinfo`
  and editor files. After `npm ci` and `npm run build`, `node_modules/` and `dist/` are ignored
  and not tracked.
- `package-lock.json` is committed, so `npm ci` installs exact versions. The Node 22.18+
  requirement is documented in the README and in `package.json` `engines`.
- API summaries are converted to plain text and never inserted into the page as HTML.

**Possible concerns (not confirmed)**

- None beyond the API rate limit, which is a usage limitation rather than a publication risk.

## Fixes made

1. Fast-forward merged `feature/tvmaze-episode-guide` into `main`.
2. Rewrote the README around the required sections. Data persistence is marked "Not applicable"
   with the reason. Added Learning, and Limitations and assistance, including AI use.

## Round 2: re-audit after the fixes

- `main` contains the full project. `npm ci`, `npm test` (13 passing), `npm run lint` and
  `npm run build` all succeed.
- Secret scan of the working tree and of all history: 0 matches. No personal email in files or
  in commit metadata.
- The README contains all seven required sections.
- **Remaining issue (resolved 12 December 2026):** the README referenced `docs/screenshot.png`
  before it existed. The screenshot was later taken from the live GitHub Pages site and added,
  cropped to the app only, so no browser tabs or other personal content are visible.

## Remaining limitations

- The app could not be tried against the live API from the audit environment. The tests
  cover formatting, episode grouping and the retry logic with mocked responses.

## Could not verify

- Repository settings on GitHub (visibility) are outside the files checked.
- Finding no issues does not prove the project is safe.

## Follow-up check: GitHub Pages workflow (25 November 2026)

A workflow was added to publish the project on GitHub Pages (`.github/workflows/pages.yml`).
I re-checked it for publication risks: it uses no repository secrets, its permissions are
limited to `contents: read`, `pages: write` and `id-token: write`, and only build output is
published. The published files are the `dist/` build. `npm test` runs before every deploy. No new issues were found.
