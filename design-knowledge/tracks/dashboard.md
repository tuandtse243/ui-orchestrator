---
track: dashboard
applies_when: [dashboard]        # profile id in the ledger. rubric-profiles.yaml → dashboard: business_types saas_app/internal_tool × (low|medium|high, dense) or (low, medium), and the generic fallback row {low, dense}; the pack is loaded only when the project's profile matches
loaded_by: [design-research, design-direction, design-content, design-build, design-critic]
---

# Track pack · Dashboard / web app

Conditionally loaded knowledge (design.md D3). Load only when `ledger.md` records the `dashboard` profile. M2 scope: data list screens (table + filters + bulk actions), record detail screens and forms. Users work all day: prioritize fast scanning, fast actions and keyboard; do not prioritize making an impression.

## Trusted patterns

**Table (dense data)**
- One identifying column (code/name) is the anchor: bolder, fixed on the left when scrolling horizontally (sticky first column); the table header is sticky when scrolling vertically.
- Numbers right-aligned, text left-aligned, use `font-variant-numeric: tabular-nums`; units/currency consistent in one place (header or cell, not both).
- Status is a text label (may come with color/dot), not color alone (AP-17). The date column uses one format.
- Sorting: clickable headers are buttons, have `aria-sort`, a clear direction indicator; the default sort has a reason (for example nearest delivery date).
- Row selection + bulk actions: the action bar appears when rows are selected and states the number of selected rows; select-all states its scope (this page or all results).
- Many rows: pagination when users need position/count and per-page actions; virtual scrolling or "load more" for continuous scanning. Choose one and show the total. A table with ≥200 rows must not make the page scroll endlessly without a sticky header.
- A row that is clickable into detail has a whole-row touch area or one clear link in the identifying column; row hover/focus is visible.

**Filters and search**
- Search + the 2–4 most-used filters are visible; remaining filters are grouped into one "Filters" button.
- Applied filters show as chips with a remove button on each chip and "Clear all"; the result count updates next to the chips.
- Saved view / preset for filter groups repeated daily (for example "Due today") when the brief describes a repeated workflow; do not invent more.
- Filtered-empty results differ from empty data: say which filters are applied and provide a clear-filters button.

**Forms**
- Labels always visible (no placeholder as label), grouped by meaning, one column except for closely related field pairs (start/end date).
- Inline validation on leaving a field (blur) and on submit; error messages sit next to the field, linked with `aria-describedby`, and state how to fix.
- On submit error: an error summary at the top of the form (links jumping to each error field), focus moves into the summary; server-type errors (not tied to any field) appear in the summary, keeping the entered data.
- Submit button disabled + label "Saving…" while submitting, guarding against repeated clicks; success gets in-place feedback (toast/inline), no unnecessary page navigation.
- Destructive or irreversible actions (cancel order) need a confirmation that states the consequences.

**Density**
- Default "comfortable" suits large screens; offer a "compact" mode (shorter rows) when the brief says users scan many rows. Change density via tokens (`--space-*`/row height), not hard-coded.
- Touch areas ≥ 44px on tablet/mobile even when desktop is dense; do not shrink text below the direction's scale to cram in more columns.

**Application states (every data screen has all of them)**
- **Loading:** a skeleton matching the content shape (same column count, same row height) so the layout does not jump; `aria-busy`; no spinner in the middle of an empty page.
- **Empty:** say why it is empty and the next step (create/import button, or clear filters), no generic illustration.
- **Error:** the message says what happened in plain words + a retry button, keeping the filters/sort; `role="alert"`.
- **Partial / permission:** data loaded only in part or the user lacks permission: state clearly which part is missing, the rest stays usable.
- **Long data:** long customer names, multi-line notes, 200+ rows, large numbers: deliberate truncation (`text-overflow` + tooltip/`title` or wrapping), do not break the layout.

**Responsive**
- A wide table at 375: horizontal scroll **inside** a labeled region (`role="region"`, `aria-label`, `tabIndex={0}`), never letting the page overflow horizontally (`overflow` gate); the identifying column is sticky. Detail: single rows/fields turn into vertically stacked blocks.
- The primary action (change status, mark as paid) is reachable at all 3 viewports; `data-primary-cta` on the primary action of the detail screen.

## Mandatory UX checklist

- [ ] The list has all **4 mandatory states** + default, reachable via `?state=` and `data-state`: `default`, `loading`, `empty`, `error`, `many` (≥200 rows). No state exists only in imagination.
- [ ] The detail screen has `loading`, `error` (not found/failed to load) and a prominent business state if any (for example a cancelled order).
- [ ] Numbers right-aligned + tabular-nums; sticky header; identifying column sticky on horizontal scroll.
- [ ] Sorting: `aria-sort`, direction indicator, keyboard activation.
- [ ] Filtering: chips + "Clear all" + result count; the filtered-empty state names the filters.
- [ ] Bulk selection: selected count, named actions, confirmation when destructive.
- [ ] The keyboard covers the whole main flow: search/filter → row → action; focus is clearly visible on rows, checkboxes, sort headers; no focus traps.
- [ ] Forms: labels, inline errors, error summary, submitting state, server error simulated with mock data.
- [ ] 375: the table scrolls horizontally inside a labeled region, no page overflow; touch areas ≥ 44px.
- [ ] States not by color alone (AP-17); the error color differs from the brand/accent color.
- [ ] No fabricated KPIs/charts/figures; show only metrics that are in the brief (AP-11, AP-18).
- [ ] Copy is real task microcopy (no "Lorem", no repeated "Welcome back!") — AP-12.

## Extra captures (critic)

**Mandatory** when the pack is loaded: critique MUST have images of all 4 mandatory states + default for the list screen, at all of 1440/768/375. A missing image for any state = the round has not passed (record it under "Missing evidence" and fix the config before calling the critic). Config keys in `site/qa/shoot.config.json` (see `studio-starter/README.md` section Shoot):

- List in every state: `"states": ["default", "loading", "empty", "error", "many"]` (`?state=`, needs `data-state="<state>"` on the state's root element; missing → job `state-missing`).
- Captures run in **every state** of the route. Put captures only on the main route in the `default` state; to capture more for `many` or `error`, **split routes by state** (two route objects with the same `path` and different `name`, each with its own `states`).
- Order/record detail: its own route, `"states": ["default", "loading", "error"]` (+ business states); `"viewport": true` to see the primary action in the first screen.
- Sticky header + sticky identifying column on scroll: `"captures": [{ "name": "sticky-header", "scrollY": 1200 }]` on the `many` route → `capture-sticky-header.png`.
- Row selection + bulk action bar: `"captures": [{ "name": "bulk-bar", "click": "[data-shoot=row-select]" }]` → `capture-bulk-bar.png`.
- Filter panel / menu open: `"captures": [{ "name": "filters-open", "click": "[data-shoot=filters-toggle]" }]`. If the button only appears at some viewports (for example the filter-open button exists only at 768/375), add `"viewports": [768, 375]` so `--strict` does not fail.
- Hover + focus of rows, sort button, primary action: `"interactions": [{ "name": "row", "selector": "[data-shoot=row]", "action": "hover" }, { …, "action": "focus" }, { "name": "sort", "selector": "[data-shoot=sort]", "action": "focus" }, { "name": "primary", "selector": "[data-primary-cta]", "action": "focus" }]`.
- Form errors: the form route with `"states": ["default", "error", "success"]`; the error summary must appear in the `error` image.
- Attach `data-section` to each table/filter/detail region to get `section-*.png` at 768 and 375 (horizontal scrolling inside the labeled region is visible).

## Clichés

- A row of 4 KPI cards with sparklines at the top of every page + a generic line chart + a donut nobody needs (AP-18); use only metrics that are in the brief.
- Fake sparklines and green "+12.5%" growth figures with no source (AP-11).
- Frosted-glass/gradient sidebar (AP-04, AP-03), icon-only items with no label.
- Purple–blue gradient for every accent, uniform 16–24px rounding (AP-05, AP-06).
- Round avatar + "Welcome back, Alex 👋" taking the top of the page instead of the main task.
- Tables with no empty/error/loading states (AP-18); states by color alone (AP-17).
- Vector illustration of 3 people holding a chart in the empty state.
