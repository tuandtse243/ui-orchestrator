# studio-starter

Starter kit for studio builds: Next.js 15 (App Router) + React 19 + TypeScript + SCSS modules,
Radix primitives styled only with design tokens, and QA tooling (`shoot`, `gates`) that gives the
same result on every run. Every project site (`projects/<slug>/site/`) starts as a copy of this folder.

## Setup

Requires Node ≥ 20.9 (tested on Node 24, npm 11).

```bash
cd studio-starter
npm ci                              # or: npm install
npx playwright install chromium     # browser for shoot, gates and e2e tests
```

## Run

```bash
npm run dev          # http://localhost:3000 (PORT=4000 npm run dev for another port)
npm run build        # production build
npm run start        # serve the build on http://localhost:3000 (npm run start -- -p 4000)
npm run typecheck    # tsc --noEmit
```

Routes:

| Route | Purpose |
|---|---|
| `/` | kit page: hero, Radix primitives, token preview, sample table |
| `/__states?state=default\|loading\|empty\|error\|many` | sample data table in every app state (fake data) |
| `/__fixtures/bad` | deliberately broken page used to prove the gates fail (low contrast, 600px element, motion ignoring reduced-motion) |

`shoot` and `gates` need a running server. Use the production server for stable numbers:
`npm run build && npm run start`, then in a second terminal run the commands below.

## Shoot (screenshots)

```bash
npm run shoot -- --iter 1                 # qa/shoot.config.json → qa/iter-01/
npm run shoot -- --out qa/output/try      # any folder
npm run shoot -- --url https://example.com --url https://example.org/pricing --out /abs/path/refs
npm run shoot -- --base-url http://localhost:4000 --routes /,/about --viewports 1440,375
npm run shoot -- --help
```

- Config (`qa/shoot.config.json`): `baseUrl`, `routes` (string paths, absolute URLs, or objects
  `{ name, path|url, sections, states, stateParam, interactions, waitFor }`), `viewports`
  (default `[1440, 768, 375]`), `sections` (default selector, e.g. `[data-section]`), `hide`
  (selectors hidden before shooting, e.g. cookie banners), `timeoutMs`, `concurrency`.
- `states: ["empty", "error"]` opens `?state=empty` etc. `interactions:
  [{ "name": "cta", "selector": "…", "action": "hover" | "focus" }]` saves a cropped shot of that state.
- Output: `<out>/<target>[--<state>]/<width>/full.png`, `section-<name>.png`, `hover-<name>.png`,
  `focus-<name>.png`, plus `<out>/manifest.json`.
- External sites: navigation errors, timeouts, HTTP errors and captcha/bot walls are recorded in
  `manifest.json` (`status: ok | http-error | blocked | timeout | error`) instead of crashing.
  A partial screenshot is still saved when the page rendered. Exit code is 0 unless `--strict`.
- `--iter N` writes to `qa/iter-NN/`; earlier rounds are kept.
- `--out`, `--config` and other relative paths resolve from `studio-starter/`. When driving it
  from elsewhere (e.g. `npm --prefix studio-starter run shoot -- …`), pass absolute paths.

## Gates (pass/fail)

```bash
npm run gates                             # qa/gates.config.json, incl. Lighthouse (3 runs)
npm run gates -- --no-lighthouse          # fast
npm run gates -- --url http://localhost:4000/ --url http://localhost:4000/shop --out /abs/gates.json
npm run gates -- --only contrast,overflow --url http://localhost:3000/__fixtures/bad
npm run gates -- --help
```

Writes `qa/output/gates.json` (or `--out`) shaped as
`{ "pass": bool, "gates": { "<gate>": { "pass", "skipped?", "details" } }, "meta": {…} }`
and exits `1` when any gate fails (`2` on bad usage). A failed gate is never offset by another.

| Gate | Check |
|---|---|
| `axe` | axe-core WCAG 2.x A/AA; fails on `serious`/`critical` (color-contrast reported separately) |
| `contrast` | axe `color-contrast` (WCAG AA); any violation fails |
| `focus-visible` | Tab through the page; each focused element must show an outline or change box-shadow/border/background |
| `overflow` | `scrollWidth > clientWidth` fails, at 375/768/1440 (offending elements listed) |
| `reduced-motion` | with `prefers-reduced-motion: reduce`, after load + scroll: any running or declared animation > 10ms on a non-essential element fails; motion transitions, autoplay video and text left at opacity < 0.1 are warnings. Mark essential motion with `data-motion="essential"` (also exempt: `role=progressbar`, `aria-busy=true`) |
| `lighthouse` | performance category, mobile by default, 3 runs, median ≥ budget (default 0.7). `--lh-runs`, `--lh-budget`, `--lh-form-factor desktop` |

Config (`qa/gates.config.json`): `baseUrl`, `routes`, `a11yViewports`, `overflowViewports`,
`axe.failImpacts`, `axe.exclude`, `focus.maxTabs`, `lighthouse.{runs,budget,formFactor,routes}`.

## Tests

```bash
npm run test:e2e                                    # builds + starts a server on :3100, runs qa/tests
E2E_BASE_URL=http://localhost:3000 npm run test:e2e # reuse a running server
```

`qa/tests/keyboard.spec.ts` drives every primitive with Tab, arrows, Enter, Space, Escape.

## Tokens

All raw values live in `styles/tokens/tokens.css` (one `:root` block of CSS custom properties,
imported first in `app/layout.tsx`). Components and `styles/_mixins.scss` only use `var(--…)`.
The exact format and the 55 required names are in [`styles/tokens/FORMAT.md`](styles/tokens/FORMAT.md).

```bash
npm run tokens:check -- styles/tokens/examples/alt.css
npm run tokens:use   -- styles/tokens/examples/alt.css      # swap theme (then rebuild / dev reloads)
npm run tokens:use   -- styles/tokens/examples/default.css  # back to default
```

## App states

`lib/states.ts` parses `?state=` (`default | loading | empty | error | many`); fake data lives in
`lib/fixtures/`. Any page can follow the `/__states` pattern so critique can screenshot each state
without a backend (`states` in the shoot config).

## Layout

```
app/                    routes (+ %5F%5Fstates → /__states, %5F%5Ffixtures → /__fixtures)
components/ui/          Button + Radix wrappers: Dialog, DropdownMenu, Tabs, Popover, Select
components/data-table/  OrdersTable (all app states)
lib/                    states.ts, fixtures/
styles/                 tokens/ (tokens.css, FORMAT.md, examples/), _mixins.scss
qa/                     shoot.ts, gates.ts, *.config.json, lib/, tests/
scripts/tokens.ts       token check/use
```

Rules: no Tailwind; no hard-coded colors or font sizes outside token files (the `/__fixtures/bad`
fixture is the one intentional exception).
