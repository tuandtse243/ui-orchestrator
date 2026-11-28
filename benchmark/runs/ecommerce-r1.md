# Benchmark run · ecommerce · r1 (task 12.1)

- Brief: `benchmark/briefs/ecommerce.md` (synthetic JD) · project: `projects/bench-ecommerce-r1/` (gitignored)
- Model: claude-opus-5-5 · workflow `/design` (M1 skills) · date: 2026-11-27
- Tier-2 research (logged-in browser): off

## Gates & decisions

| Gate | Presented | Decided | User words | Result |
|---|---|---|---|---|
| A | 02:37 | 07:19 | "accept both" | approved as presented (client questions stay as stated assumptions — synthetic JD) |
| B | 07:44 | 07:55 | "landing: A, ecommerce: B" | Direction B · Night Formulary; A · Label Index and C · Skin Key rejected |
| C | 08:30 | 08:32 | "accept both. continue" | approved (page `/`) |

Gate B had 3 directions; critic distinctness: no near-duplicate pair (all pairs 4/4 axes).

## Critique rounds

| Round | Page | Gates | Issues high/med/low | vs previous | vs baseline |
|---|---|---|---|---|---|
| iter-01 | `/` | FAIL (axe, overflow 375, layout gutter); contrast, focus, reduced-motion, LH 0.98–0.99 pass | 3/4/4 | — | worse on responsive (overflow) |
| iter-02 | `/` | PASS 7/7 (5 URLs) | 0/1/4 | better 5, equal 4, worse 0 | better 4, equal 5, worse 0 |
| iter-03 | PDP + mini cart | FAIL (layout: 375 add-to-cart below first screen on Repair Balm); others pass, LH 0.99 | 1/4/6 | — | better 6, equal 3, worse 0 |
| iter-04 | PDP + mini cart | PASS 7/7 (9 URLs) | 0/0/6 | better 7, equal 2, worse 0 | better 6, equal 3, worse 0 |

## Final gates (`site/qa-report/gates.json`)

Complete run on 14 URLs (home ×5 states, PDP ×9 states): axe, contrast, focus-visible, overflow, reduced-motion, layout all PASS · Lighthouse mobile 0.99 on `/` and `/products/barrier-serum` (localhost = upper bound) · composition check PASS · tokens match approved direction.

Baseline (`benchmark/baseline/ecommerce/gates.json`): **axe FAIL**, others pass, Lighthouse 1.0 (localhost).

## Time & tokens

| | Skill run | Baseline |
|---|---|---|
| Wall clock | 6h36m (02:35→09:11, incl. ~4h55m waiting for user) | 7m48s |
| Active | ~1h41m (Gate B: 27 min, Gate B→C: 35, PDP + hand-off: 39; Brief phase not timed) | 7m48s |
| Tokens | ~1.35M estimate (≈0.92M subagent-reported; Brief phase excluded) | ~89k |

## Known caveats

- Visible placeholders: "Wordmark placeholder" and empty image blocks with captions; baseline has bottle illustrations (critic: color_imagery only "equal" for this reason).
- PDP intentional differences K5–K7 (swipe gallery on phones, price/button first on phones, breadcrumb + sticky bar + routine section) were added after Gate C; not yet shown to the user.
- 6 low issues left open (`qa/iter-04/triage.md`), e.g. the "$8 away" line doesn't update after adding.
- Lighthouse measured on localhost.

## Blind compare (12.2)

User picked **skill** (2026-11-27, 15 paired full-page slots at 375/768/1440; mapping X=baseline, Y=skill). Reason: "Y has a separate style, the X is very generic, so slop". Record: `blind-ecommerce-2026-11-27T03-52-10.json`. Caveat: not fully blind (user had seen skill screenshots at the gates).
