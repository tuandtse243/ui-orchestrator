# AI UI Design Studio

A set of skills, subagents and a starter kit that lets Claude Code design and build Next.js sites for client projects (landing page, e-commerce, dashboard). It has visual approval gates, screenshot-based critique, and a benchmark against Claude without the skills.

**New here? Start with the interactive guide: [`docs/index.html`](docs/index.html)** (flow, architecture, repo map and a first-15-minutes walkthrough, with animated diagrams). Open it with `open docs/index.html`.

Requirements, architecture decisions and history: `openspec/specs/` (main specs, 9 capabilities) and `openspec/changes/archive/2026-11-27-ai-ui-design-studio/` (`proposal.md`, `design.md`, `tasks.md`). Original handover brief: `AI-UI-Design-System-Handover.md` (Vietnamese).

## Status

- **M0** (baseline + starter kit + research-source spike): done, approved by the user. The benchmark briefs are synthetic JDs, by the user's decision (task 2.1, real JDs, stays open on purpose).
- **M1** (`/design` workflow, 6 skills, 2 subagents, landing/ecommerce knowledge base): done, approved by the user. Benchmark 12.1 ran the full workflow for landing and ecommerce. In the blind compare 12.2 the user chose the skill version for both (`benchmark/runs/`).
- **M2** (dashboard track + lessons): done, approved by the user (2026-11-27). In the dashboard benchmark (14.1) the user chose the skill version in the blind compare, with 0 failed gates. The landing re-run (14.3) showed no regression. Lessons are in `design-knowledge/lessons/candidates.md`; L-001 ("375 first") has been promoted into `design-build`.

## How a project runs

```
Brief → Gate A → Research → Directions → Gate B → Content → Build → Critique → Gate C → remaining pages → Hand-off
```

- You run `/design <JD text | file | URL>` to start, and `/design <slug>` to resume.
- Gates A, B and C stop and wait for your explicit approval. Silence, a bare "ok" or a question never counts.
- All project state lives in `projects/<slug>/` (mainly `ledger.md`), never in chat memory.
- Details and diagrams: [`docs/index.html`](docs/index.html).

## Proposed: Autopilot v2 (not implemented yet)

A planned redesign of `/design`: agents run in parallel, each role uses the model that fits it, every step must pass a check before the next one starts, and the workflow stops for a human only where a human has to decide. The current workflow above stays in effect until this lands as an OpenSpec change (`studio-autopilot-v2`).

![Autopilot v2 pipeline: four lanes (Human, Lead, Workers, Verify) from JD to hand-off](docs/diagrams/autopilot-v2.svg)

- **Gate A merges into Gate B.** `brief-reviewer` (Sonnet) and `verify:brief` replace the brief approval. The workflow stops early only when an assumption is rated high risk (for example, unclear whether the job is a landing page or a dashboard). Gate B then approves the brief summary, the assumptions, the page scope and one of the 3 directions together.
- **Gate C runs only when the build scope has 2 or more pages.** For a single page it folds into the hand-off review.
- **Parallel work:** research angles, the 3 direction builders plus a content draft, the remaining pages after Gate C, and critique per page.
- **Models:** Opus 5.5 for the lead, brief, synthesis/direction plan and the page critic (the critic stays on Opus because it sets the quality bar). Sonnet 5.5 for builders, researchers, content and reviewers. Haiku 5.5 for checklist work (content audit, test summaries). Gates and `verify:<step>` are scripts with no LLM.
- **Content:** agents may write sample content that fits the domain, including testimonials and figures, but every sample is labeled "Sample" on the site, marked `data-sample` in code and listed in the hand-off report. Policy, medical and legal wording always stays a placeholder for the client.

## Repository layout

```
.claude/commands/design.md      The /design orchestrator command
.claude/skills/design-*/        6 skills: brief, research, direction, content, build, critique
.claude/agents/                 design-researcher, design-critic
design-knowledge/
  anti-patterns.md              AP-01..AP-18
  rubric-profiles.yaml          Rubric weights per profile + profile selection table
  tracks/                       landing.md, ecommerce.md, dashboard.md
  lessons/candidates.md         Candidate lessons from finished projects; promoted at ≥2 projects + user approval
  templates/                    ledger, reference card, synthesis
  research-sources.md           Research sources tried, by access tier
  spike-evidence/               Screenshots backing research-sources.md
studio-starter/                 Next.js + TS + SCSS + Radix template, tokens, shoot/gates (see studio-starter/README.md)
  styles/tokens/                CSS custom-property tokens; format in styles/tokens/FORMAT.md
  qa/                           shoot.ts (screenshots), gates.ts (pass/fail gates), tests/ (Playwright)
benchmark/
  briefs/                       3 benchmark briefs: landing.md, ecommerce.md, dashboard.md
  baseline/                     PROMPT.md + <brief>/{app/, shots/, gates.json, meta.json}
  compare/                      Blind-compare tool (index.html + make-data.mjs)
  runs/                         Results of each benchmark run and the blind-compare records
docs/                           Onboarding guide (index.html) and its diagrams
openspec/                       Main specs and the archived change
projects/                       Per-client project data — gitignored, never committed
```

Each project lives in `projects/<slug>/` and contains the ledger, brief, research, directions, content, site and qa.

## Common commands

```bash
cd studio-starter
npm ci && npx playwright install chromium
npm run dev                     # development
npm run build                   # production build
npm run shoot -- --help         # screenshots by viewport / section / state
npm run gates -- --help         # axe, contrast, focus, horizontal overflow, reduced motion, Lighthouse
npm run test:e2e                # keyboard + blind compare
```

Blind compare: see `benchmark/compare/README.md`.

## Data rules

- Client data lives only in `projects/` (gitignored) and must never go into `design-knowledge/`.
- Reference screenshots are for analysis only; never use them as assets for a direction or a site.
