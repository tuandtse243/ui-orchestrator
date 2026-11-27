# AI UI Design Studio

Bộ skill + subagent + starter kit để Claude Code thiết kế và dựng site Next.js cho dự án khách hàng (landing, e-commerce, dashboard), có cổng duyệt bằng hình ảnh, critique bằng screenshot và benchmark so với Claude chưa có skill.

Động cơ, quyết định kiến trúc và yêu cầu: `openspec/specs/` (spec chính, 9 capability); lịch sử change: `openspec/changes/archive/2026-11-27-ai-ui-design-studio/` (`proposal.md`, `design.md`, `tasks.md`). Bản định hướng gốc: `AI-UI-Design-System-Handover.md`.

## Trạng thái

- **M0** (baseline + starter kit + spike nguồn research): xong, người dùng đã duyệt. Brief benchmark là JD tự tạo (synthetic), theo quyết định của người dùng.
- **M1** (workflow `/design`, 6 skill, 2 subagent, knowledge base landing/ecommerce): xong, người dùng đã duyệt. Benchmark 12.1 chạy hết workflow cho landing + ecommerce; so mù 12.2 người dùng chọn bản có skill cho cả hai (`benchmark/runs/`).
- **M2** (dashboard track + bài học): xong, người dùng đã duyệt (2026-11-27). Benchmark dashboard (14.1) người dùng chọn bản có skill khi so mù, 0 gate trượt; chạy lại landing (14.3) không regression; bài học ở `design-knowledge/lessons/candidates.md`; L-001 (375 trước) đã promote vào `design-build`.

## Cấu trúc thư mục (design.md D8)

Đã có ở M0:

```
studio-starter/                 Template Next.js + TS + SCSS + Radix, token, shoot/gates (xem studio-starter/README.md)
  styles/tokens/                Token CSS custom properties; định dạng ở styles/tokens/FORMAT.md
  qa/                           shoot.ts (chụp ảnh), gates.ts (gate pass/fail), tests/ (Playwright)
benchmark/
  briefs/                       3 brief benchmark: landing.md, ecommerce.md, dashboard.md
  baseline/                     PROMPT.md + <brief>/{app/, shots/, gates.json, meta.json}
  compare/                      Công cụ so sánh mù (index.html + make-data.mjs)
  runs/                         Kết quả từng lần chạy benchmark và bản ghi so mù
design-knowledge/
  research-sources.md           Nguồn research đã thử, theo 3 tầng truy cập
  spike-evidence/               Ảnh chụp làm bằng chứng cho research-sources.md
projects/                       Dữ liệu từng project khách — gitignored, không commit
```

Đã có ở M1:

```
.claude/commands/design.md      Lệnh /design: Brief → Gate A → Research → Directions → Gate B → Content → Build → Critique → Gate C
.claude/skills/design-*/        6 skill: brief, research, direction, content, build, critique
.claude/agents/                 design-researcher, design-critic
design-knowledge/
  anti-patterns.md              AP-01..AP-18
  rubric-profiles.yaml          Trọng số rubric theo profile + bảng chọn profile
  tracks/                       landing.md, ecommerce.md, dashboard.md (M2)
  lessons/candidates.md         Bài học ứng viên cuối project (M2); thăng cấp khi ≥2 project + người dùng duyệt
  templates/                    ledger, reference card, synthesis
```

Mỗi project nằm ở `projects/<slug>/` gồm ledger, brief, research, directions, content, site, qa.

## Lệnh thường dùng

```bash
cd studio-starter
npm ci && npx playwright install chromium
npm run dev                     # phát triển
npm run build                   # build production
npm run shoot -- --help         # chụp ảnh theo viewport / section / trạng thái
npm run gates -- --help         # axe, contrast, focus, tràn ngang, reduced-motion, Lighthouse
npm run test:e2e                # bàn phím + so sánh mù
```

So sánh mù: xem `benchmark/compare/README.md`.

## Quy tắc dữ liệu

- Dữ liệu khách chỉ nằm trong `projects/` (gitignored) và không được đưa vào `design-knowledge/`.
- Ảnh chụp reference chỉ dùng để phân tích, không làm asset cho direction hay site.
