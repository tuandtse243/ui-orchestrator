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
