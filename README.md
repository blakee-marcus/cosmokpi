# TEG KPI Clarity · CosmoKPI

[![cOSmo KPI Quality Gate](https://github.com/blakee-marcus/cosmokpi/actions/workflows/ci.yml/badge.svg)](https://github.com/blakee-marcus/cosmokpi/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16.2.7-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.4-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node](https://img.shields.io/badge/Node-22.14.0-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Local First](https://img.shields.io/badge/data-localStorage_only-2E69FF)](#privacy-model)

A local-first leadership dashboard for The Escape Game GMITs. It turns Blake’s Obsidian
vault — the five Gs, store KPIs, and GM operating cadence — into a fast, private web app,
and still imports weekly cOSmo FLTM CSV exports for guide-level KPI review.

[Command Center](#command-center) · [Operating Cadence](#operating-cadence) · [Guides KPIs](#guides-kpis) · [Local Setup](#local-development)

---

## What it is

TEG KPI Clarity gives store leadership three views in one static Next.js app:

- **Command Center** (`/`) — the five things a GM owns, today’s cadence actions, a store KPI snapshot, and GMIT commitments.
- **Operating Cadence** (`/cadence`) — the weekly → annual cadence, row-for-row from the vault.
- **Guides KPIs** (`/dashboard`) — weekly cOSmo employee KPI CSV imports, local storage, store/employee KPI review, and a Frontline Newsletter PNG export.

Everything stays in the browser. No backend, no auth, no cloud sync, no employee data leaving the device.

## Why it exists

| Without | With |
|---|---|
| Vault notes checked one by one | 5 Gs, cadence, and commitments in one daily view |
| Manual spreadsheet KPI cleanup | Validated CSV import, normalized percentages, stored locally |
| Screenshot-and-crop newsletter tables | Canvas-generated PNG sized for the FLNL Store KPI Performance page |
| Guesswork about what changed week to week | Week-over-week progress, coaching focus, and biggest-win cards |

## Current routes

### Command Center

Landing view at `/`. Surfaces the 5 Gs (Guides, Guests, Games, Guardrails, Gold), today’s
cadence actions, a store KPI snapshot with vault-defined targets, GMIT commitments, key
dates, and recurring actions. The source of truth is `lib/gmit/`, which maps directly to
vault docs.

### Operating Cadence

Full cadence view at `/cadence`. Lists each weekday’s actions plus recurring weekly,
bi-weekly, monthly, quarterly, and annual actions, preserving the vault’s Action → Owner →
Deadline → Source shape.

### Guides KPIs

Dashboard at `/dashboard`. Reads reports saved under the `employee-kpi-dashboard:v1`
localStorage key and shows:

- Store-level totals and KPI rates
- Week-over-week progress
- Performance coaching focus and a copyable action plan
- Searchable, sortable employee table
- Newsletter-ready PNG export

> **Current wiring note:** the upload engine (`lib/homepage/*`, `lib/csv-parser.ts`,
> `components/homepage/*`) is unit-tested, but the upload UI is not wired into a page route
> in the current build. The dashboard empty state links to `/`, which today renders the
> Command Center. Re-connecting the upload flow is the next product step.

## Tech stack

- Next.js 16 App Router (static export)
- React 19
- TypeScript 5
- Tailwind CSS 4
- Geist + Geist Mono via `next/font/google`
- Browser `localStorage` for persistence
- Browser `canvas` for PNG export
- `@vercel/analytics` for privacy-safe workflow events only
- npm with checked-in `package-lock.json`

## Local development

The runtime source of truth is `.nvmrc` (Node `22.14.0`). `package.json` also declares
`node: ">=22 <23"` and `packageManager: "npm@10.9.2"`.

```bash
nvm use
npm ci
npm run dev
```

Open the app at `http://localhost:3000`.

Use the same lockfile and package manager in CI and locally. Do not switch to Yarn or pnpm
without updating the repository configuration.

## Quality commands

```bash
npm run test      # Vitest unit tests — 86 tests covering GMIT domain + cOSmo engine
npm run lint      # ESLint
npm run typecheck # tsc --noEmit
npm run build     # production static export
npm run check     # lint + typecheck + build (same sequence as CI)
```

`npm run check` is the fastest way to reproduce the CI gate locally.

## Architecture

Three logical layers:

1. **`lib/gmit/`** — pure, typed, fully-tested domain logic encoded from the Obsidian vault.
   No employee data, no network calls, no browser APIs. See
   [`docs/vault-to-code-map.md`](./docs/vault-to-code-map.md) for the vault → code trace.
2. **`lib/csv-parser.ts` + `lib/homepage/*`** — local-first CSV import, validation, storage
   write, and migration helpers.
3. **`lib/dashboard/*` + `components/dashboard/*`** — localStorage read, metrics, rankings,
   coaching model, table, and newsletter export.

The app is built as a static export (`output: 'export'` in `next.config.ts`) and ships no
backend, database, authentication, server actions, or remote logging.

## Privacy model

Employee KPI data stays on the device:

- CSV contents are parsed in the browser.
- Weekly reports are stored under `employee-kpi-dashboard:v1` in `localStorage`.
- No uploaded data goes to GitHub Actions, Vercel storage, custom analytics events, cookies, URLs, logs, or external services.
- `@vercel/analytics` tracks only route-level visits and privacy-safe workflow metadata; it never receives employee names, KPI values, search terms, week IDs, `localStorage` contents, or export contents.

Keep this model intact unless the product direction intentionally changes.

## Analytics events

Workflow events are tracked to understand dashboard adoption without exposing employee data:

- `KPI Report Upload Started`
- `KPI Report Upload Rejected` / `KPI Report Upload Failed`
- `KPI Report Validated` / `KPI Report Saved` / `KPI Report Import Canceled`
- `Dashboard View Mode Changed` / `Dashboard Period Changed`
- `Dashboard Search Used` / `Dashboard Sort Changed`
- `FLNL Export Downloaded`
- `Leadership Action Plan Copied`

Event properties are limited to safe metadata such as upload source, failure category, view mode, sort key, and export format.

## Project structure

```text
app/
  layout.tsx            Global metadata, Geist fonts, app shell
  page.tsx              Command Center (5 Gs, cadence snapshot, KPI snapshot)
  cadence/page.tsx      Full GM Operating Cadence view
  dashboard/page.tsx    Guide KPI dashboard, localStorage read path, export
  globals.css           Tailwind theme tokens and TEG brand colors

components/
  dashboard/            Dashboard cards, table, export, coaching UI
  homepage/             Upload UI components (currently not wired to a page)
  motion/               Motion provider
  ui/                   App header and shared chrome

lib/
  gmit/                 Vault-encoded domain logic (5 Gs, cadence, KPIs, commitments)
  csv-parser.ts         cOSmo CSV parsing and validation
  csv-detection.ts      Report-type detection
  csv-merger.ts         Employee row merging and store totals
  homepage/             Import session, storage write, migration helpers
  dashboard/            Storage read, metrics, coaching, table, export
  analytics.ts          Vercel Analytics event definitions
  brand.ts              TEG canvas / brand constants

.github/workflows/ci.yml    Lint, typecheck, build quality gate
.github/dependabot.yml      Weekly npm + GitHub Actions updates
docs/vault-to-code-map.md   Traceability from Obsidian vault to code
```

## CSV contract

Required cOSmo columns:

```ts
[
  "name",
  "storeName",
  "role",
  "totalGames",
  "guests",
  "replaysSold",
  "SUEs",
  "reviewsAsked",
  "sharedReplay",
  "afterGamePreviews",
  "replaysSoldPercent",
  "suePercent",
  "reviewsAskedPercent",
  "sharedReplayPercent",
  "previewsPercent",
]
```

Parser behavior:

- Standard CSV quoting, trimmed headers and cells, UTF-8 BOM stripped.
- Numeric KPI fields converted to numbers; missing values treated as `0`.
- Percent values normalized whether cOSmo sends `92` or `0.92`.
- Clear errors for missing columns or empty employee data.

## KPI rules

Current goals:

```ts
const KPI_GOALS = {
  replayPercent: 15,
  reviewsAskedPercent: 90,
  sharedReplayPercent: 90,
  previewsPercent: 90,
};
```

Store-level calculations:

```ts
replayPercent      = (replaysSold / guests) * 100;
reviewsAskedPercent = (reviewsAsked / totalGames) * 100;
sharedReplayPercent = (sharedReplay / totalGames) * 100;
previewsPercent    = (afterGamePreviews / totalGames) * 100;
```

Employee rows display the normalized percentage values provided by cOSmo. Rankings use a
minimum sample size of `5` games to avoid over-weighting tiny samples.

## Frontline Newsletter PNG export

The dashboard exports a newsletter-ready PNG from the browser canvas:

- Title: `FRONTLINE KPI SNAPSHOT` + store label + report week
- Columns: Team Member, # Games, # Guests, Replay %, Review Ask %, Preview %
- Goal-based color coding for KPI cells
- Summary cards for biggest win, biggest focus, games hosted, guests served
- Filename format: `flnl-kpi-{store-slug}-{week-start}.png`

Shared replay is excluded from the export because the current newsletter table format uses
Replay %, Review Ask %, and Preview %.

## CI / CD

GitHub Actions runs on pull requests, pushes to `main`, and manual workflow dispatches:

```bash
npm ci
npm run lint
npm run typecheck
npm run build
```

The pipeline validates source code only; it never uploads CSVs, handles export artifacts, or
touches employee KPI data.

Vercel Git is the assumed deployment path: pull requests create preview deployments, and
merges to `main` create production deployments. No `VERCEL_TOKEN` secrets are required for
that setup. The app is exported as static HTML, so confirm preview deployments do not
contain real employee data in logs or screenshots.

## Dependency updates

Dependabot checks npm packages and GitHub Actions weekly. Updates are grouped by Next.js,
React, tooling, and GitHub Actions.

## Product direction

Keep the app focused on weekly KPI review, leadership visibility, and Frontline Newsletter
export support.

Reasonable next steps:

- Re-connect the CSV upload UI to a route (likely `/` or `/dashboard`).
- Add week-to-week comparisons and clearer coaching/celebration signals.
- Improve empty states, validation messages, and export polish.
- Add safer local data migration handling if the storage shape ever changes.

Avoid:

- HR-style performance records
- Payroll logic
- Cloud sync or authentication
- KPI-specific analytics events that expose employee data
- Long-term employee recordkeeping
- Features that make the tool feel punitive

## License

This repository does not include a `LICENSE` file. It is a personal/internal portfolio project
by Blake Marcus and references operational workflows from The Escape Game. Keep any future
implementation aligned with the local-first privacy model and developer guardrails documented
in this README and `AGENTS.md`.
