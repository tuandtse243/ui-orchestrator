# Benchmark run · landing · regression after M2 (task 14.3)

- Purpose: re-run Build + Critique of the landing benchmark with the M2 skills/starter (`755a5b4..1775ed7`) and check for regression against r1 (`benchmark/runs/landing-r1.md`).
- Project: `projects/bench-landing-r2/` (gitignored). `input/`, `brief.md`, `gate-a.md`, `research/`, `directions/`, `gate-b.md`, `content.md` copied verbatim from `projects/bench-landing-r1/`. Fresh ledger from the current template. Gates A and B reused from r1 decisions (r1 ledger D2 "accept both", D4 "landing: A, ecommerce: B"), so Direction A · Front Desk is unchanged.
- Fresh `site/` scaffolded from `studio-starter` 0.1.0. `node_modules` cloned with `cp -Rc` because the lockfile is identical. Built per the current `design-build`, critiqued per the current `design-critique` with the `design-critic` subagent, compared pairwise against `benchmark/baseline/landing/shots/`.
- Model: claude-opus-5-5 · date: 2026-11-27 · Gate C left `đang chờ` (regression run, no user approval). No hand-off, so §5b lessons ran as a dry-run only (below).

## Result summary

| | r1 (M1 skills) | r2 (M2 skills) |
|---|---|---|
| Critique rounds for `/` | 3/3, stop condition **not met** (typography worse than iter-02) → user accepted with note | **1**, stop condition met at iter-01 |
| Gates, round 1 | FAIL: `layout` (375 gutter); 6/7 pass | **PASS 7/7**, complete |
| Gates, final round | PASS 7/7 (iter-03) | PASS 7/7 (iter-01) |
| Lighthouse mobile (median, localhost = upper bound) | 0.99 | 0.99 |
| focus-visible | 21/21 | 21/21 (min ratio 5.98) |
| check:composition | PASS (9 types ×1) | PASS (9 types ×1) |
| tokens:verify / lint:tokens | ok / ok | ok / ok |

### Final gates per gate

| Gate | r1 iter-01 | r1 iter-03 (final) | r2 iter-01 (final) |
|---|---|---|---|
| axe | PASS | PASS | PASS |
| contrast | PASS | PASS | PASS |
| focus-visible | PASS | PASS | PASS |
| overflow | PASS | PASS | PASS |
| reduced-motion | PASS | PASS | PASS |
| layout | **FAIL** (375 gutter) | PASS | PASS (CTA top 583 @1440, 564 @375) |
| lighthouse | PASS 0.99 | PASS 0.99 | PASS 0.99 |

### Issues per round (critic, high/medium/low)

| Round | r1 | r2 |
|---|---|---|
| 1 | 1/2/4 | **0/1/5** |
| 2 | 1/1/3 | — |
| 3 | 0/1/5 | — |

r2's remaining issues: I-1 medium, responsive: at 768 the hero photo placeholder is about 740px tall and mostly empty, because the direction's ≤900px rule was followed verbatim. This is the same problem as r1 iter-01 I-2. Lows: pricing has no h2, the closing CTA button has low contrast against the dark band, widow words, the feature-02 mock is offset, and "calls." sits close to the hero card at 1440 (the direction has the same spacing). None of them block the stop condition.

### Critic verdict vs baseline per criterion

| Criterion (weight) | r1 iter-01 | r1 iter-03 (final) | r2 iter-01 (final) |
|---|---|---|---|
| hierarchy (18) | better | better | better |
| typography (14) | better | better | better |
| composition (14) | better | better | better |
| art_direction (14) | better | better | better |
| color_imagery (10) | better | equal | better |
| ux_usability (12) | better | better | better |
| consistency (8) | equal | equal | better |
| responsive (6) | **worse** | equal | equal |
| motion (4) | equal | equal | equal |
| **Total** | better 6 · equal 2 · worse 1 | better 5 · equal 4 · worse 0 | **better 7 · equal 2 · worse 0** |

These are three separate critic runs, so treat the verdicts as noisy. The direction of the result is the evidence: r2 has no "worse" criterion and is never below r1 final on any criterion.

## Time & tokens (Build → end of Critique, `/`)

| | r1 | r2 |
|---|---|---|
| Build | ~4 min (08:00–08:04) | ~6 min (11:19–11:25, includes ledger, scaffold, node_modules clone) |
| Critique | ~25 min, 3 rounds, Lighthouse ×3 per round | ~5 min (11:26–11:30), 1 round |
| Critic tokens (tool-reported) | 99,856 + 97,064 + 94,736 = 291,656 | **80,623** (150 s, 37 tool uses) |
| Orchestrator (estimate) | ~0.15–0.2M | ~0.12–0.15M (no `/cost` in a subagent) |
| Total Gate B → end of Critique | ~0.45–0.5M | **~0.2M** |

## Did the M2 rules fire?

| M2 change | Fired? | Evidence |
|---|---|---|
| Per-page shoot config `$Q/shoot-<page>.json` + `--config` (design-critique §0/§1) | yes | `qa/shoot-home.json` kept outside `iter-*`; shoot ran with `--config`, never `--routes`; manifest has all captures and interactions |
| Per-capture `viewports` + skip warning (shoot.ts) | yes | `menu-open` with `"viewports": [768, 375]` → manifest `warnings: ["capture-menu-open skipped at 1440 (viewports: [768,375])"]`, `issues: []`, `--strict` green. In r1 the orchestrator had to add a prose note to `critic-input.md` saying the 1440 `capture-menu-open.png` was just the first screen. In r2 the file does not exist at 1440 and no note was needed |
| `viewports` validation (non-numeric / no overlap → issue) | not triggered | config list valid; 0 issues |
| Stop condition 5 (required states/captures in manifest) | yes, satisfied | checked against the manifest before calling the critic: viewport, sticky-header, menu-open (768/375), faq-open, hover/focus of primary + secondary CTA, section-pricing at all 3 widths; no `state-missing`; no form → no required states. Critic confirmed every pack capture was present |
| design-critic: missing required state = high issue | not triggered | nothing missing |
| design-build app-screen guidance / OrdersTable wording / ORDERS_MANY 240 | n/a for landing | no table/form; `/__states` + `components/data-table/` + `lib/fixtures/orders.ts` removed together as the skill says; build ok |
| `/design` 1b late pack load | n/a | pack already in ledger |
| `/design` 5b lessons | dry-run only | see below |
| New ledger template section "Bài học đã đề xuất" | present | ledger created from the current template |

### New failures / tool friction (none caused by M2)

1. **`shoot --iter` rejects zero-padded values.** `.claude/skills/design-critique/SKILL.md:26` writes `--iter NN`, and §0 defines NN as zero-padded (`01`). `studio-starter/qa/shoot.ts:438` (regex `/^[1-9]\d*$/`) rejects it: `shoot: --iter must be a positive integer (got "01")`, and nothing is written. Followed literally, the composition/approved-tokens steps then fail with ENOENT on `iter-01/`. Workaround: `--iter 1`. This predates M2: the `755a5b4` skill line 25 and shoot.ts line 415 behave the same. Fix: accept leading zeros in shoot, or say "`--iter <N without padding>`" in the skill.
2. **Typecheck fails after removing `/__states` until the next build.** `.claude/skills/design-build/SKILL.md:73` runs `lint:tokens && typecheck && build`. After §3 removes `app/%5F%5Fstates/`, the stale `.next/types` left by the scaffold build make `tsc` fail with TS2307 for `app/%5F%5Fstates/page.js`. It passes once `build` has run. This predates M2. Fix: run `build` before `typecheck`, or `rm -rf .next/types` when removing routes.

No regression in any M2-touched behaviour.

## Screenshots

| | 1440 | 375 |
|---|---|---|
| r1 (final, iter-03) | `projects/bench-landing-r1/qa/iter-03/home/1440/viewport.png` | `projects/bench-landing-r1/qa/iter-03/home/375/viewport.png` |
| r2 (final, iter-01) | `projects/bench-landing-r2/qa/iter-01/home/1440/viewport.png` | `projects/bench-landing-r2/qa/iter-01/home/375/viewport.png` |

## §5b lessons — dry-run (not written to `candidates.md`)

The next P would be P3. Proposals:
- **L-002 +1 (P3):** the r2 build put the italic half of the h1 on its own line (`em { display: block }`) to match the direction at every width. It had no typography issue at 375/768, while r1 needed 3 rounds over the same headline.
- **New L-004 (P1, P3):** a direction that never rendered 768 leaves the 768 hero to the build. Following its ≤900px rule verbatim gave the same medium "tall empty placeholder" issue in r1 iter-01 (I-2) and r2 iter-01 (I-1). The direction step should shoot 768, or the build should plan the 768 hero explicitly.

## Caveats (comparability)

- **Not a blind rebuild.** Before building, the r2 builder read the r1 ledger and benchmark record (needed for this comparison). These include r1's K5 note on the 768 headline (`.title em { display: block; }`), which r2 applied up front. Some of the gain in typography and in rounds to pass is therefore carried over from r1's lessons, not from M2. The 375 gutter fail of r1 iter-01 (sr-only spans and the "Menu" label near the edge) did not recur because r2's markup differs: an icon-only menu button and no sr-only spans in the mocks.
- **No M2 change targets landing.** M2's substantive changes are dashboard/app-screen guidance and the shoot/critique plumbing. For landing the only active changes were the per-page config, `viewports` and stop condition 5. All three worked and none added rounds or failures.
- Single run per side. Critic verdicts vary between runs. Lighthouse is on localhost.

## Verdict

**No regression.** With the M2 skills, landing passed the full stop condition in 1 round (r1: 3 rounds, not passed). All 7 gates pass, including on the first round (r1 round 1 failed `layout`). There were 0 high issues, the baseline comparison came out 7 better / 2 equal / 0 worse (r1 final: 5/4/0), and critic tokens dropped from ~292k to ~81k. The new rules fired as designed: the per-page config was used, `viewports` gave a skip warning instead of a misleading 1440 shot, and stop condition 5 was checked and met. The two frictions found predate M2.

## Re-check after the last M2 tool fixes (2026-11-27)

After `1db2b09` (zero-padded `--iter`, build-before-typecheck) and `58391f5` (gutter gate ignores sr-only text, standard sr-only mixin), the current `studio-starter/qa/gates.ts` was run against the r2 landing build (`next start`, all gates incl. Lighthouse): axe, contrast, focus-visible, overflow, reduced-motion, layout PASS; Lighthouse 1.0 (localhost); overall PASS. No regression.
