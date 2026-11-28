# Benchmark run · landing · r1 (task 12.1)

- Brief: `benchmark/briefs/landing.md` (synthetic JD) · project: `projects/bench-landing-r1/` (gitignored)
- Model: claude-opus-5-5 · workflow `/design` (M1 skills) · date: 2026-11-27
- Tier-2 research (logged-in browser): off

## Gates & decisions

| Gate | Presented | Decided | User words | Result |
|---|---|---|---|---|
| A | 02:35 | 07:19 | "accept both" | approved as presented (client questions stay as stated assumptions — synthetic JD) |
| B | 07:47 | 07:55 | "landing: A, ecommerce: B" | Direction A · Front Desk; B · Open Chair and C · Plain Answers rejected |
| C | 08:29 | 08:32 | "accept both. continue" | critique accepted with note (768 headline break, ledger K5); Gate C approved |

Gate B had 3 directions; critic distinctness: no near-duplicate pair (a–b, b–c 4/4 axes; a–c 3/4).

## Critique rounds (page `/`)

| Round | Gates | Issues high/med/low | vs previous | vs baseline |
|---|---|---|---|---|
| iter-01 | FAIL (layout: 375 gutter) — 6/7 pass, LH 0.99 | 1/2/4 | — | better 6, equal 2, worse 1 (responsive) |
| iter-02 | PASS 7/7 | 1/1/3 | worse on typography (h1 `text-wrap: balance` regression, reverted) | — |
| iter-03 | PASS 7/7 (complete) | 0/1/5 | worse on typography (768 headline split) | better 5 (hierarchy, typography, composition, art direction, UX), equal 4, worse 0 |

Stop condition not met after 3 rounds (regression vs iter-02) → user accepted with note.

## Final gates (iter-03, `site/qa-report/gates.json`)

axe PASS · contrast PASS (0) · focus-visible PASS (21/21) · overflow PASS (375/768/1440) · reduced-motion PASS · layout PASS · Lighthouse mobile median 0.99 (LCP ~1.7s, CLS 0; localhost = upper bound).

Baseline (`benchmark/baseline/landing/gates.json`): all PASS, Lighthouse 1.0 (localhost).

## Time & tokens

| | Skill run | Baseline |
|---|---|---|
| Wall clock | 5h59m (incl. ~4h55m waiting for user) | 8m11s |
| Active | ~64 min (Gate B: ~28 min, Gate B→C: ~34, hand-off: ~2; Brief phase not timed) | 8m11s |
| Tokens | ~1.06–1.11M (≈723k subagent-reported; rest orchestrator estimates; Brief phase excluded) | ~74k |

## Known caveats

- Visible "Needed from you" / "Photo needed" placeholders (no client logo/photos); baseline uses mockups — may affect the blind compare.
- 768 hero headline breaks differently from direction A (one-line fix noted, not applied).
- Lighthouse measured on localhost.

## Blind compare (12.2)

User picked **skill** (2026-11-27, 3 paired full-page slots at 375/768/1440; mapping X=baseline, Y=skill). Reason: "Y has a separate style, the X is very generic, so slop". Record: `blind-landing-2026-11-27T03-51-07.json`. Caveat: not fully blind (user had seen skill screenshots at the gates).
