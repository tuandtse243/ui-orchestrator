# Design: Studio Autopilot v2

## Context

Động lực: xem proposal.md (Why). Yêu cầu: xem các spec delta, nhất là `design-orchestration`.

Hiện trạng liên quan:
- `.claude/commands/design.md` là orchestrator (phiên chính). Bảng bước ở mục 4, quy tắc cổng ở mục 0 và mục 5. Phiên chính tự chạy mọi skill lần lượt.
- Chỉ có 2 subagent: `design-researcher` (fan-out theo góc, đã song song) và `design-critic` (critique trang và chế độ distinctness). Cả hai không khai báo `model:`, nên chạy theo model của phiên chính.
- Kiểm tra tự động chỉ có ở `studio-starter/qa/`: `shoot.ts`, `gates.ts` (7 gate), `composition.ts`, `scripts/tokens.ts`. Các bước Brief, Research, Directions, Content chỉ có self-check bằng lời trong SKILL.md.
- Ràng buộc nền tảng: subagent của Claude Code không gọi được subagent khác; `next dev` gặp EMFILE trên máy này nên QA dùng `next build` + `next start`.
- Ledger template `design-knowledge/templates/ledger.md` có Gate A/B/C với trạng thái `not started | pending | approved | needs rework`.

## Goals / Non-Goals

**Goals:**
- Mỗi bước có cổng kiểm tra máy (script) trước khi gọi reviewer LLM, để LLM chỉ xử lý phần cần phán đoán.
- Lead (Opus) giữ context nhỏ: worker trả về tóm tắt ngắn + đường dẫn file, không trả nội dung đầy đủ.
- Có thể đo được tác động của việc đổi model bằng benchmark sẵn có.

**Non-Goals:**
- Không đổi 7 gate của `gates.ts` hay ngưỡng của chúng.
- Không thêm chế độ (pitch/delivery); một quy trình duy nhất.
- Không tự động deploy; deploy vẫn là điểm dừng của người.
- Không đổi số direction (vẫn 3) hay giới hạn 3 vòng critique.

## Decisions

### D1. Lead là phiên chính, worker là subagent một tầng
Lead chạy `/design` trong phiên chính bằng Opus và là nơi duy nhất gọi Agent tool. Worker không gọi agent khác.
- *Thay thế đã xét:* một subagent "lead" riêng. Bị loại vì subagent không thể fan-out tiếp, nên lead phải là phiên chính.

### D2. Model khai báo ở frontmatter agent, không truyền theo lời gọi
Mỗi file trong `.claude/agents/` có `model: opus | sonnet | haiku`. `design-critic` cần 2 model (Opus cho trang, Sonnet cho distinctness), nên tách thành 2 agent dùng chung phần lớn nội dung: `design-critic` (Opus) và `design-distinctness-critic` (Sonnet).
- *Thay thế:* truyền tham số `model` trong mỗi lời gọi Agent. Bị loại vì dễ quên ở một chỗ và không kiểm tra tĩnh được. Frontmatter thì một script kiểm tra được (spec: "Agent thiếu khai báo model").

### D3. Roster agent

| Agent | Model | Đầu vào | Ghi vào |
|---|---|---|---|
| `brief-reviewer` (mới) | sonnet | `input/`, `brief.md` | `brief-review.md` |
| `design-researcher` | sonnet | brief, 1 góc | `research/cards/` |
| `direction-builder` (mới) | sonnet | `directions/plan.md` phần của 1 direction, starter tokens, `brief.md` (copy P0) | `directions/<x>/` |
| `design-distinctness-critic` (tách) | sonnet | 6 ảnh + 4 trục | `directions/distinctness.md` |
| `content-writer` (mới) | sonnet | brief, track pack; sau Gate B thêm direction đã chọn | `content.draft.md` (draft), `content.md` (voice) |
| `content-auditor` (mới) | haiku | `input/`, `content.md` | `content-audit.md` |
| `page-builder` (mới) | sonnet | content của trang, direction, danh sách file được phép ghi | `site/app/<route>/`, `site/components/<route>/` |
| `tester` (mới) | haiku | đường dẫn `gates.json` | `qa/iter-NN/<page>/fixes.md` |
| `design-critic` | opus | như hiện tại | `qa/iter-NN/<page>/critique.md` |

Brief, synthesis, direction plan và gói cổng do lead (Opus) tự viết qua skill tương ứng.

Hand-off README (`site/README.md`) is written by the lead (Opus) in design-build §7, not a Sonnet worker as the proposal listed; revisit in the benchmark (group 9).

### D4. Script verify trong `studio-starter/qa/verify/`
Một entry `qa/verify.ts <step> --project <path>` với các step `brief | research | directions | content | handoff`, xuất JSON `{ step, pass, failures: [{ rule, file, detail }] }` giống phong cách `gates.json`. Thêm npm script `verify`.
- Brief: đủ 12 mục (heading), mỗi dòng bảng yêu cầu có cột nguồn, trang P0/P1 có primary action hoặc câu hỏi; `brief-review.md` tồn tại và mọi giả định có mức rủi ro.
- Research: ≤ 12 card, ≥ 3 card `out-of-industry`, mỗi card có ảnh tồn tại và URL.
- Directions: đủ `a/b/c/index.html`, `tokens:check` pass cho từng bộ token, ảnh 1440/375 tồn tại; CTA màn đầu và overflow dùng lại logic `layout`/`overflow` của `gates.ts` (tách thành module dùng chung trong `qa/lib/`).
- Content: mọi section của trang trong scope có copy, không còn `{{`; mọi `[SAMPLE]` có dạng `"giá trị" [SAMPLE S1]` (giá trị trong dấu nháy, kèm id), id có trong bảng giá trị mẫu (cột `ID`, `S1..Sn`) với đúng giá trị đó, và mọi dòng bảng được dùng ít nhất một lần.
- Handoff: `gates.json` cuối của mọi trang pass và đủ 7 gate (trang = pathname của `meta.targets` bỏ query; thư mục `qa/iter-NN` đánh số toàn cục nên lấy bản mới nhất theo từng trang). `gates.ts` ghi vào `meta.samples` (chỉ meta, không ảnh hưởng gate nào) tập `data-sample` khác nhau thấy trên DOM của từng URL sau reveal; handoff lấy hợp của các id đó trên mọi trang và yêu cầu bằng đúng tập id `S1..Sn` trong bảng mẫu của báo cáo bàn giao (thiếu/thừa id đều fail; gates.json không có `meta.samples` thì fail "rerun gates"). So tập id khác nhau, không đếm phần tử, vì cùng một giá trị mẫu có thể xuất hiện nhiều lần và trạng thái khác nhau chỉ hiện ở `?state=`.
- *Thay thế:* để LLM tự kiểm. Bị loại vì việc đếm và đối chiếu là việc máy làm chính xác và rẻ hơn.

### D5. Vòng kiểm tra chung của lead
Cho mỗi bước: chạy worker → `npm run verify -- <step>` → reviewer (nếu có) → nếu fail, giao lại cho worker kèm danh sách lỗi; đếm lần sửa trong ledger; lần fail thứ 3 thì dừng. Điều này viết một lần trong `design.md` (mục mới "Step contract") và các skill tham chiếu tới, thay vì lặp ở từng skill.

### D6. Gate A có điều kiện, trạng thái mới `auto-approved`
Ledger thêm trạng thái cổng `auto-approved` (Gate A) và `skipped` (Gate C khi 1 trang). Logic: brief-reviewer không có giả định `high` và verify:brief pass → Gate A `auto-approved`, ghi đường dẫn `brief-review.md`. Có `high` → Gate A `pending`, trình gói Gate A thu gọn.
- *Thay thế:* bỏ hẳn Gate A khỏi ledger. Bị loại vì cần giữ chỗ cho trường hợp rủi ro cao và để đọc được ledger cũ.

### D7. Gói Gate B chuẩn
Template mới `design-knowledge/templates/gate-b.md` với 6 phần theo spec. `design-direction` điền phần direction; lead điền brief tóm tắt, bảng giả định (lấy từ `brief-review.md`), scope và câu hỏi.

### D8. Song song và sở hữu file
- Directions: lead viết `directions/plan.md` (3 spec), rồi gọi 3 `direction-builder` + 1 `content-writer` (chế độ draft) trong cùng một message. Sau đó chụp ảnh tuần tự bằng `shoot.ts` và gọi distinctness critic.
- Build: lead (hoặc một `page-builder` duy nhất) xây shared layer + trang 1. Danh sách file shared (tokens, `app/layout.tsx`, `components/shared/`) ghi vào ledger là "locked". Prompt của mỗi `page-builder` liệt kê đúng các thư mục được ghi.
- Trước khi chia việc: lead commit snapshot trong `site/` (gồm sửa của chính lead); mỗi trang một `page-builder`. Sau khi các page-builder xong: lead kiểm sở hữu file bằng `git -C projects/<slug>/site status --porcelain --untracked-files=all`, rồi chạy `next build` một lần, `next start` một server, rồi gọi `shoot`/`gates` cho từng trang (tuần tự, cùng server) và gọi các `design-critic` song song.
- *Thay thế:* mỗi page-builder dùng git worktree riêng rồi merge. Bị loại vì chi phí merge và cài `node_modules` cho mỗi worktree; chia thư mục là đủ khi shared layer đã khoá.

### D9. Content mẫu
`content-writer` đánh dấu giá trị mẫu trong `content.md` là `"giá trị" [SAMPLE S1]` và liệt kê trong bảng giá trị mẫu có cột `ID` (`S1..Sn`); `page-builder` render chúng bằng component dùng chung `SampleBadge` trong starter, gắn `data-sample="S1"` (id của dòng bảng) và nhãn hiển thị nhỏ ("Mẫu"/"Sample" theo ngôn ngữ site). Báo cáo bàn giao mở đầu bằng cùng bảng đó, `verify -- handoff` đối chiếu tập id trên site với tập id trong bảng. Danh sách chủ đề cấm sinh mẫu (chính sách, y tế, pháp lý, quyền riêng tư, đổi trả, bảo hành, tuân thủ) giữ ở `design-content` và `content-auditor` kiểm.

### D10. Benchmark sau khi đổi model
Chạy lại 3 brief (landing, ecommerce, dashboard) hết quy trình với model mới, so mù với bản ghi Opus trong `benchmark/runs/`. Bản ghi thêm token ước tính theo model.

## Risks / Trade-offs

- [Sonnet builder làm direction kém đa dạng hơn Opus] → direction plan vẫn do Opus viết; distinctness critic kiểm; benchmark so mù trước khi giữ.
- [Haiku audit bỏ sót con số không nhãn] → script `verify:content` bắt trước phần máy làm được (regex số, `[SAMPLE]`); Haiku chỉ xử lý phần đối chiếu nguồn.
- [Bỏ Gate A khiến brief sai đi xa đến Gate B] → chấm rủi ro `high` dừng sớm; Gate B có bảng giả định để sửa; cơ chế roll back hiện có vẫn áp dụng.
- [Giá trị mẫu lọt lên production] → nhãn hiển thị, `data-sample`, `verify:handoff` đối chiếu số lượng, bảng ở đầu báo cáo bàn giao.
- [Page-builder song song sửa nhầm file chung] → danh sách file được ghi trong prompt; sau khi build, lead commit snapshot trước khi chia việc, rồi chạy `git -C projects/<slug>/site status --porcelain --untracked-files=all` (gồm cả file chưa theo dõi) so với danh sách cho phép và từ chối kết quả vi phạm.
- [Nhiều agent cùng lúc làm tăng chi phí đỉnh] → số agent song song bị giới hạn bởi số trang/direction; không chạy trước khi cổng duyệt.

## Migration Plan

- Ledger cũ có Gate A `approved`: đọc như `auto-approved`, không yêu cầu duyệt lại (spec design-workflow, "Project tạo theo quy trình cũ"). Ledger cũ thiếu bảng giá trị mẫu: `design-content` tạo bảng khi chạy lại Content.
- Triển khai theo thứ tự: agent + model → verify scripts → orchestrator + skill → template → docs → benchmark. Mỗi nhóm merge riêng sau review.
- Rollback: revert các commit của change trên `feat/ai-ui-design-studio`; project data trong `projects/` không bị đổi format phá vỡ (chỉ thêm trạng thái/bảng).

## Open Questions

- Nhãn "Mẫu" hiển thị kiểu nào (badge góc, gạch chân chấm) để vừa dễ thấy vừa không phá direction. Chọn được trong lúc build `SampleBadge`, không đổi spec.
