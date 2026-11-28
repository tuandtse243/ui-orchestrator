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
npm run start        # serve the build on http://localhost:3000 (npm run start -- -p 4000); QA routes 404
npm run start:qa     # same, with QA routes enabled (STUDIO_QA_ROUTES=1) — use this for shoot/gates/tests
npm run typecheck    # tsc --noEmit
```

Routes:

| Route | Purpose |
|---|---|
| `/` | kit page: hero, Radix primitives, token preview, sample table |
| `/__states?state=default\|loading\|empty\|error\|many` | sample data table in every app state (fake data) |
| `/__fixtures/bad` | deliberately broken page: low-contrast text, ~3.1:1 text on a gradient, ~1.1:1 focus ring, 600px element, CSS + rAF motion and text stuck at opacity 0 under reduced motion |
| `/__fixtures/no-tab` | interactive elements that Tab can never reach (focus-visible must fail) |
| `/__fixtures/sample-badge` | `SampleBadge` (components/shared) demo: sample values in a heading, stats, a quote and a narrow card; gates must pass under `npm run start:qa`, `meta.samples` lists S1..S6 |

QA routes (`/__states`, `/__fixtures/*`) are always available in `npm run dev`. In production they
return 404 unless the server runs with `STUDIO_QA_ROUTES=1` (`npm run start:qa`), so client sites
never ship them publicly.

`shoot` and `gates` need a running server. Use the production server for stable numbers:
`npm run build && npm run start:qa`, then in a second terminal run the commands below.

## Shoot (screenshots)

```bash
npm run shoot -- --iter 1                 # qa/shoot.config.json → qa/iter-01/ (refuses if it exists)
npm run shoot -- --iter 2 --qa-dir ../qa  # → ../qa/iter-02/ ; add --force to rewrite an existing round
npm run shoot -- --out qa/output/try      # any folder
npm run shoot -- --url https://example.com --url https://example.org/pricing --out /abs/path/refs
npm run shoot -- --base-url http://localhost:4000 --routes /,/about --viewports 1440,375
npm run shoot -- --url file:///abs/projects/x/directions/a/index.html --no-sections --out /abs/shots  # local page, no server
npm run shoot -- --help
```

- Config (`qa/shoot.config.json`): `baseUrl`, `routes` (string paths, absolute URLs, or objects
  `{ name, path|url, sections, states, stateParam, interactions, waitFor }`), `viewports`
  (default `[1440, 768, 375]`), `sections` (default selector, e.g. `[data-section]`), `hide`
  (selectors hidden before shooting, e.g. cookie banners), `timeoutMs`, `concurrency`.
- `states: ["empty", "error"]` opens `?state=empty` etc. and requires `[data-state="empty"]` on the page:
  missing → job status `state-missing` for routes on `baseUrl`; only a warning for absolute URLs
  (third-party apps rarely emit it). Override with `"assertState": true|false` per route.
  `interactions:
  [{ "name": "cta", "selector": "…", "action": "hover" | "focus" }]` saves a cropped shot of that state.
- Output: `<out>/<target>[--<state>]/<width>/full.png`, `section-<name>.png`, `hover-<name>.png`,
  `focus-<name>.png`, `viewport.png`, `capture-<name>.png`, plus `<out>/manifest.json`.
- Extra captures per route (all viewport-sized, at every viewport):
  - `"viewport": true` (route, or top-level for all routes, or `--first-screen`) → `viewport.png`, the first screen.
  - `"captures": [{ "name": "sticky-header", "scrollY": 1200 }]` → `capture-sticky-header.png` after scrolling
    1200px (sticky header, sticky add-to-cart bar…).
  - `"captures": [{ "name": "menu-open", "click": "[data-shoot=menu-toggle]" }]` → clicks first (mobile menu, FAQ
    item, cart drawer), shoots, then reloads the page so later captures start clean. `scrollY` + `click` combine;
    `waitMs` (default 400) waits after the scroll/click. `"viewports": [768, 375]` (also on `interactions`) limits it to those widths
    (skipped elsewhere with a manifest warning; a list with non-numbers or sharing no width with the shot widths is an issue) — use it when the clicked element is hidden at some widths, so `--strict` stays green.
  - Split routes by state in the config when captures differ: captures run on every state of a route. `--routes` replaces
    the config routes and drops `states`/`captures`; use the config for critique shoots.
  - `interactions[].scrollY` scrolls before the hover/focus shot (e.g. focus of a sticky CTA). Duplicate section names get `__2`, `__3` suffixes.
- `file://` URLs shoot self-contained local pages (direction HTML); spaces in the path may be raw or `%20`; the
  target folder is named after the last two path segments (`a-index.html`). `gates` accepts `file://` too.
- **Reveal mode** (default for third-party `http(s)` `--url` targets; never for `--base-url` routes, localhost or
  `file://`; force with `--reveal` / `--no-reveal`): emulates reduced motion, scrolls in 250ms steps to fire
  scroll-reveal observers, waits for the network (capped), closes covering popups (Escape, hides fixed layers
  over 40% of the viewport, undoes scroll locks), then forces still-invisible in-flow content to opacity 1. The
  manifest records `revealed` and warnings. It is for reference analysis only — critique of our own site must
  see real behaviour.
- Navigation waits for `DOMContentLoaded`; `load` is awaited separately for up to 15s (`loadTimedOut` in the
  manifest when it never fires), so slow third-party scripts no longer time out the job.
- Full-page shots are capped at `--max-height` px (default 15000): taller pages are clipped and the job records
  `truncated: true` and `pageHeight`. `--viewport-only` shoots just the first screen (`capture: "viewport"`) —
  useful for scrollytelling/WebGL pages whose full-page shot is mostly empty.
- `--hide` selectors never apply to `html`, `body` or `main` (broad patterns like `[class*=cookie]` would
  otherwise match `<body class="cookie-…">` and blank the shot).
- External sites: navigation errors, timeouts, HTTP errors and captcha/bot walls are recorded in
  `manifest.json` (`status: ok | http-error | blocked | timeout | error`) instead of crashing.
  A partial screenshot is still saved when the page rendered. Exit code is 0 unless `--strict`.
- Each job also lists `issues` (missing sections, `waitFor` not found, failed interaction or screenshot)
  and `warnings`. `--strict` exits 1 when any job failed or has issues.
- `--iter N` (positive integer) writes to `<qa-dir>/iter-NN/` (`--qa-dir`, default `qa`). An existing,
  non-empty round is never overwritten unless `--force` (which clears it first); exit code 2 otherwise.
- `--out`, `--config` and other relative paths resolve from `studio-starter/`. When driving it
  from elsewhere (e.g. `npm --prefix studio-starter run shoot -- …`), pass absolute paths.

## Gates (pass/fail)

```bash
npm run gates                             # qa/gates.config.json, incl. Lighthouse (3 runs)
npm run gates -- --no-lighthouse --allow-partial   # fast; partial runs need --allow-partial to pass
npm run gates -- --url http://localhost:4000/ --url http://localhost:4000/shop --out /abs/gates.json
npm run gates -- --only contrast,overflow --allow-partial --url http://localhost:3000/__fixtures/bad
npm run gates -- --help
```

Writes `qa/output/gates.json` (or `--out`) shaped as
`{ "pass": bool, "complete": bool, "gates": { "<gate>": { "pass", "skipped?", "details" } }, "meta": {…} }`
and exits `1` when `pass` is false (`2` on bad usage). A failed gate is never offset by another.

- A run with skipped gates (`--only`, `--no-lighthouse`) has `complete: false` and `pass: false`
  unless `--allow-partial` is given; then `pass` reflects the gates that ran (`ranGatesPass`).
- A target that does not load cleanly — HTTP ≥ 400, timeout, network error, bot wall — fails every
  gate, Lighthouse included.

| Gate | Check |
|---|---|
| `axe` | axe-core WCAG 2.x A/AA; fails on `serious`/`critical` (color-contrast reported separately). Runs after scrolling the whole page and finishing reveal animations |
| `contrast` | axe `color-contrast` (WCAG AA); any violation fails. Nodes axe cannot decide (gradients, images, overlap) are pixel-sampled: element screenshot with vs without text, background under the glyphs, 10th-percentile contrast must be ≥ 4.5:1 (3:1 large text); unresolvable nodes fail |
| `focus-visible` | Tab through the page; each focused element needs an indicator with ≥ 3:1 contrast — outline or box-shadow vs the adjacent background, or a border/background change (new vs old color). Fails if visible interactive elements exist but Tab reaches none |
| `overflow` | `scrollWidth > clientWidth` fails, at 375/768/1440 (offending elements listed) |
| `reduced-motion` | with `prefers-reduced-motion: reduce`, after load + scroll. FAIL: running or declared CSS/WAAPI animation > 10ms; JS/rAF motion (computed transform/opacity changes between two samples 300ms apart); text left at opacity < 0.1 (ignores aria-hidden, inert, `visibility:hidden`, `pointer-events:none`). WARN: motion transitions, autoplay video. Essential motion is exempt: `data-motion="essential"`, `role=progressbar`, `aria-busy=true` |
| `layout` | (a) at 375px (`layout.gutterViewport`) visible text and content boxes (img, video, svg, canvas, button, input, select, textarea, iframe ≥ 24px) must keep ≥ 12px (`layout.minGutter`) from both viewport edges; exempt: inside `[data-bleed]` (intentional full-bleed image/background), hidden/aria-hidden, fixed layers, horizontally scrolling or clipping containers. (b) the primary CTA (`layout.primaryCta` / `--primary-cta`, else `[data-primary-cta]` when the page has one) must be fully inside the first screen at 1440 and 375 (`layout.ctaViewports`); a configured selector missing on a page fails |
| `lighthouse` | performance category, mobile by default, 3 runs, median ≥ budget (default 0.7); needs ≥ ⌈runs/2⌉ successful runs. `--lh-runs`, `--lh-budget`, `--lh-form-factor desktop` |

Config (`qa/gates.config.json`): `baseUrl`, `routes`, `a11yViewports`, `overflowViewports`,
`axe.failImpacts`, `axe.exclude`, `focus.maxTabs`, `layout.{minGutter,gutterViewport,primaryCta,ctaViewports}`,
`lighthouse.{runs,budget,formFactor,routes}`. Mark the main CTA of each page with `data-primary-cta` and full-bleed
media/backgrounds with `data-bleed`.

## Verify (per-step checks of a /design project)

```bash
# from studio-starter/
cd studio-starter && npm run verify -- brief --project ../projects/<slug>
# from the repo root
npm --prefix studio-starter run verify -- brief --project projects/<slug>
npm run verify -- directions --project /abs/projects/<slug> --no-browser --allow-partial
npm run test:verify                                             # node:test: a pass and a fail case per rule
```

`--project` and `--out` are resolved against the directory you ran npm from (`INIT_CWD`), so a relative path means the
same thing with `--prefix` as with `cd`. `<step>` is one of `brief | research | directions | content | handoff`. The JSON
result goes to stdout (and to `--out`) as
`{ "step", "pass", "failures": [{ "rule", "file", "detail" }], "skipped?": [...] }`; one `FAIL`/`PASS` line per failure
is printed to stderr. Exit code `0` = pass, `1` = at least one failure, `2` = usage error (missing/unknown step,
missing `--project`, project directory not found) or a crash.

| Step | Rules (`rule` id) |
|---|---|
| `brief` | `brief-exists`; `sections`: the 12 sections of `brief.md` (a `## N.` heading or the section title; one heading satisfies one section only). **Section 7 (Current state) is required only when `input/current-site/` exists**; `requirements-source`: every table in section 4 has a Source column and every row a non-blank Source cell; `page-primary-action`: every P0/P1 row of the sitemap table has a primary action, or `?` plus a client question (a `Q#` in the cell, or a question row naming the page; a page name with no words, such as `/`, needs the explicit `Q#`); `brief-review-exists`; `assumption-risk`: every assumption row in `brief-review.md` has Risk `low`, `med` or `high` |
| `research` | `card-count`: 1–12 `research/cards/C*.md`; `out-of-industry`: ≥ 3 cards with `outside_industry: true` (or an `out-of-industry` tag); `card-url`: an `http(s)` `url`; `card-image`: `screenshots` lists at least one file that exists under the project |
| `directions` | `direction-html`: `directions/{a,b,c}/index.html`; `tokens-check`: each `<style id="tokens">` passes the `tokens:check` rules; `screenshots`: `directions/shots/<x>-index.html/{1440,375}/full.png`; **browser rules** (Chromium, `file://`): `cta-first-screen` — `[data-primary-cta]` fully inside the first screen at 1440 and 375, and `overflow` — no horizontal overflow at 375/768/1440; both reuse `qa/lib/layout.ts`, the code of the `layout`/`overflow` gates |
| `content` | verifies `content.md` (never `content.draft.md`): `content-exists`; `page-covered`: every page with *In build scope = yes/có* in `brief.md` has a `##` section naming it (by its backticked route, else by its name); `page-sections` / `section-copy`: every page has `###` sections and each has copy; `no-template-braces`: no `{{`; `sample-table`: sample values are written `"value" [SAMPLE S1]` (quoted, with an id), the *Sample values to replace* table has an `ID` column (`S1…`) and the value of each row equals the quoted value of its markers, and every row is used |
| `handoff` | `site-readme`; `sample-table`: `site/README.md` opens (first `##`) with the *Sample values to replace* table, with an `ID` column; `gates-final`: the latest gates.json of every page passes and is complete (flat `qa/iter-NN/gates.json` are numbered globally, so a page is a distinct pathname of `meta.targets` and its latest file is judged; or `qa/iter-NN/<page>/gates.json`); `sample-ids`: `gates.ts` records the distinct `data-sample="<id>"` values found in each target's DOM in `meta.samples`, and the union over the final gates.json files must equal the set of ids in the table (missing and extra ids both fail; a gates.json without `meta.samples` must be re-run); `qa-report`: `site/qa-report/<page>/gates.json` (or a single `site/qa-report/gates.json`) passes |

Flags: `--out` also writes the JSON to a file. `--no-browser` (directions) skips the browser rules; they are listed
under `skipped` and `pass` is `false` unless `--allow-partial` is given, the same rule as `gates`.
`STUDIO_QA_CHANNEL=chrome` makes `verify` and `gates` launch the installed Chrome instead of Playwright's bundled
Chromium; `gates` also uses that installed browser for Lighthouse (`CHROME_PATH=<executable>` overrides it, and without either variable Lighthouse uses Playwright's Chromium). The browser rules are covered by `qa/tests/verify-directions.spec.ts` (Playwright, see Tests).

## Tests

```bash
npm run test:e2e                                    # builds + runs start:qa on :3100 (E2E_PORT to change), runs qa/tests
E2E_BASE_URL=http://localhost:3000 npm run test:e2e # reuse a running server (dev, or start:qa)
```

`qa/tests/keyboard.spec.ts` drives every primitive with Tab, arrows, Enter, Space, Escape.

## Tokens

All raw values live in `styles/tokens/tokens.css` (one `:root` block of CSS custom properties,
imported first in `app/layout.tsx`). Components and `styles/_mixins.scss` only use `var(--…)`.
The exact format and the 55 required names are in [`styles/tokens/FORMAT.md`](styles/tokens/FORMAT.md).

```bash
npm run tokens:check -- styles/tokens/examples/alt.css
npm run tokens:check -- ../directions/b/index.html          # a direction page: its <style id="tokens"> is extracted
npm run tokens:use   -- styles/tokens/examples/alt.css      # swap theme (then rebuild / dev reloads)
npm run tokens:use   -- styles/tokens/examples/default.css  # back to default
npm run tokens:use   -- /abs/projects/x/directions/b/index.html  # port an approved direction verbatim
```

A `.html`/`.htm` argument must contain exactly one `<style id="tokens">` element; its contents are validated
and written to `tokens.css` unchanged (with a one-line source comment).

### Token lint, token verify, composition check

```bash
npm run lint:tokens                        # whole project → exit 1 with file:line:col per violation
npm run lint:tokens -- app/shop components ../directions/a/index.html   # only these paths / files
npm run tokens:verify -- /abs/projects/x/directions/b/index.html        # exit 1 if tokens.css ≠ approved tokens
npm run check:composition -- --base-url http://localhost:4400          # needs a running server; routes from qa/shoot.config.json
npm run test:scripts                       # quick tests for all three + tokens:check/use (fixtures in scripts/__fixtures__)
```

`lint:tokens` fails on hard-coded colors (hex, `rgb()`/`hsl()`/`oklch()`/`color()`…, named colors) and font sizes:
- `*.scss`, `*.css` (incl. modules): declarations in color-bearing properties (`color`, `background*`, `border*`,
  `outline*`, `fill`, `stroke`, `*-shadow`, `filter`/`backdrop-filter`, `stop-color`, `flood-color`, `lighting-color`,
  `-webkit-text-fill-color`, `-webkit-text-stroke(-color)`, `caret-`/`accent-color`…), local `--custom` props, SCSS
  `$variables` and maps; font sizes with a unit in `font-size`/`font`, also through a local `--x`/`$x` that holds a length.
- `*.tsx`: every style object entry (`{ color: '#333' }`, inline or declared elsewhere) and JSX attributes
  `fill=`, `stroke=`, `color=`, `stopColor=`, `floodColor=`, `fontSize=`.
- `*.html`: `<style>` blocks except `<style id="tokens">`, inline `style="…"`, SVG color attributes.

Allowed: `0`, `inherit`, `initial`, `unset`, `currentColor`, `transparent`, `none`, `var(--…)`, `url(…)`.
Skipped: `node_modules`, `.next`, `styles/tokens/`, `qa/output` and fixture folders (`__fixtures__`, `/__fixtures`) —
unless you pass such a folder explicitly.

`tokens:verify <direction.html | tokens.css>` compares the approved token source with `styles/tokens/tokens.css`
(comments and whitespace ignored) and lists every changed, removed or added token and `@import` difference.

`check:composition` opens each page at 1440px and fails when one `data-composition` value appears more than
`--max` (default 2) times on a page, or when a `[data-section]` has no `data-composition`. Also accepts `--url`
(incl. `file://` pages) and `--routes`; `--out report.json` writes the result.

## App states

`lib/states.ts` parses `?state=` (`default | loading | empty | error | many`); fake data lives in
`lib/fixtures/`. The rendered state UI carries `data-state="<state>"` (shoot checks it); long tables grow
with the page rather than scrolling inside a box, so screenshots show every row. Any page can follow the `/__states` pattern so critique can screenshot each state
without a backend (`states` in the shoot config).

## Layout

```
app/                    routes (+ %5F%5Fstates → /__states, %5F%5Ffixtures → /__fixtures)
components/ui/          Button + Radix wrappers: Dialog, DropdownMenu, Tabs, Popover, Select
components/data-table/  OrdersTable (all app states)
lib/                    states.ts, fixtures/
styles/                 tokens/ (tokens.css, FORMAT.md, examples/), _mixins.scss
qa/                     shoot.ts, gates.ts, *.config.json, lib/, tests/
scripts/tokens.ts       token check/use (css or direction html)
scripts/lint-tokens.ts  hard-coded color / font-size lint
qa/composition.ts       repeated-composition check on rendered pages
```

Rules: no Tailwind; no hard-coded colors or font sizes outside token files (`npm run lint:tokens`) (the `/__fixtures/bad`
fixture is the one intentional exception).
