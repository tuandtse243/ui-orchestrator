# Tasks

Quy tắc chung: mỗi nhóm làm trong worktree dưới `.claude/worktrees/` bằng implementer Sonnet, có review độc lập trước khi merge vào `feat/ai-ui-design-studio`.

## 1. Agent và model

- [x] 1.1 Thêm `model: sonnet` vào `.claude/agents/design-researcher.md` và `model: opus` vào `design-critic.md`; verify bằng `grep -n '^model:' .claude/agents/*.md`
- [x] 1.2 Tách chế độ distinctness của `design-critic` thành `.claude/agents/design-distinctness-critic.md` (`model: sonnet`), bỏ phần distinctness khỏi `design-critic.md`, sửa `design-direction` SKILL gọi agent mới; verify bằng grep không còn "distinctness mode" trong `design-critic.md` và SKILL trỏ đúng tên agent
- [x] 1.3 Viết `brief-reviewer.md` (sonnet; chỉ nhận `input/` + `brief.md`; ghi `brief-review.md` có bảng giả định với mức `low|med|high` và danh sách lỗi); verify frontmatter và định dạng output mẫu trong file agent
- [x] 1.4 Viết `direction-builder.md`, `content-writer.md` (chế độ `draft` và `voice`), `page-builder.md` (nhận danh sách thư mục được ghi) đều `model: sonnet`; verify frontmatter và mỗi file nêu rõ thư mục được ghi
- [x] 1.5 Viết `content-auditor.md` và `tester.md` (`model: haiku`); verify frontmatter và output (`content-audit.md`, `qa/iter-NN/<page>/fixes.md`) được mô tả
- [x] 1.6 Thêm `studio-starter/scripts/check-agents.ts` (npm `check:agents`) báo lỗi agent thiếu `model:`; verify chạy pass trên repo và fail khi xoá tạm một dòng `model:`

## 2. Script verify từng bước

- [x] 2.1 Tách logic CTA màn đầu và overflow trong `qa/gates.ts` ra `qa/lib/` để dùng lại; verify `npm run gates` cho kết quả giống trước trên một project benchmark
- [x] 2.2 Viết `qa/verify.ts` với step `brief` và `research` (xuất JSON `{step, pass, failures}`), thêm npm `verify`; verify bằng test trong `qa/tests/` với fixture pass và fixture fail cho mỗi rule
- [x] 2.3 Thêm step `directions` và `content` (gồm kiểm `[SAMPLE]` có trong bảng giá trị mẫu, không còn `{{`); verify bằng test fixture pass/fail
- [x] 2.4 Thêm step `handoff` (gates cuối của mọi trang pass; số `data-sample` bằng số dòng bảng mẫu); verify bằng test fixture pass/fail
- [x] 2.5 Ghi lệnh `npm run verify -- <step> --project <path>` vào `studio-starter/README.md`; verify lệnh trong README chạy được như viết

## 3. Content mẫu trong starter

- [x] 3.1 Thêm component `SampleBadge` (render `data-sample`, nhãn theo ngôn ngữ site, đạt contrast AA, không phá layout ở 375) vào `studio-starter/components/shared/SampleBadge.tsx`; verify bằng `npm run gates` trên trang demo có badge
- [x] 3.2 Sửa `design-content` SKILL: thay mục "No invented evidence" bằng quy tắc mẫu có nhãn, giữ danh sách chủ đề luôn là placeholder, thêm chế độ draft/voice (draft ghi `content.draft.md`, voice ghi `content.md`; `verify -- content` kiểm `content.md`) và bảng "Sample values to replace"; verify bằng đối chiếu với spec delta `design-content` (mỗi requirement có đoạn tương ứng) (dùng định dạng mẫu có ID: `"value" [SAMPLE S1]`, bảng có cột `ID`, như D9)

## 4. Brief tự review và Gate A có điều kiện

- [x] 4.1 Sửa `design-brief` SKILL: sau khi viết brief, lead gọi `brief-reviewer`, chạy `verify -- brief`, áp vòng sửa tối đa 2 lần; bỏ việc viết `gate-a.md` trừ khi có giả định `high`; verify bằng đọc lại SKILL đối chiếu spec delta `design-brief`
- [x] 4.2 Sửa template ledger: thêm trạng thái `auto-approved` (Gate A) và `skipped` (Gate C), cột số lần sửa theo bước, bảng giá trị mẫu, token theo model trong Benchmark metrics; verify template vẫn đủ các mục mà `design.md` tham chiếu (grep tên mục)

## 5. Directions song song và gói Gate B

- [x] 5.1 Thêm template `design-knowledge/templates/gate-b.md` với 6 phần theo spec; verify heading đúng 6 phần, đúng thứ tự
- [x] 5.2 Sửa `design-direction` SKILL: lead viết `plan.md` rồi gọi 3 `direction-builder` + `content-writer` (draft, ghi `content.draft.md`; `verify -- content` kiểm `content.md` sau voice) trong một message, chụp ảnh, gọi distinctness critic, chạy `verify -- directions`, điền `gate-b.md` từ template; verify bằng đối chiếu spec `design-orchestration` (song song có sở hữu file) và `design-workflow` (Gói Gate B)

## 6. Orchestrator

- [x] 6.1 Sửa `.claude/commands/design.md`: thêm mục "Step contract" (worker → verify → reviewer → sửa ≤ 2 → dừng), danh sách điểm dừng của người, bảng bước mới với Gate A có điều kiện, Gate C chỉ khi ≥ 2 trang, cách đọc ledger cũ có Gate A `approved`; verify mỗi scenario của spec `design-workflow` và `design-orchestration` có quy tắc tương ứng
- [x] 6.2 Thêm quy tắc "chỉ lead ghi ledger" và "không chạy bước sau cổng đang chờ" vào hard rules; verify bằng grep trong `design.md`
- [x] 6.3 Sửa `design-research` SKILL chỉ để thêm bước `verify -- research` sau synthesis; verify bằng đọc lại SKILL

## 7. Build và critique song song

- [x] 7.1 Sửa `design-build` SKILL: shared layer + trang 1 trước, ghi danh sách file locked vào ledger; các trang còn lại gọi `page-builder` song song với danh sách thư mục được ghi; lead commit snapshot trước khi chia việc rồi kiểm `git -C projects/<slug>/site status --porcelain --untracked-files=all` so với danh sách cho phép; báo cáo bàn giao mở đầu bằng bảng giá trị mẫu và chạy `verify -- handoff`; verify đối chiếu spec delta `design-build` (bảng mẫu bàn giao có cột `ID`; `SampleBadge id="Sx"` render `data-sample="Sx"`, như D4/D9)
- [x] 7.2 Sửa `design-critique` SKILL: một `next build` + một server cho mọi trang, ảnh và gate lưu theo `qa/iter-NN/<page>/`, `tester` tóm tắt `gates.json` thành `fixes.md` trước khi giao sửa, gọi các `design-critic` song song mỗi trang một agent, giới hạn 3 vòng riêng từng trang; verify đối chiếu spec delta `design-critique`

## 8. Tài liệu

- [x] 8.1 Đổi mục "Proposed: Autopilot v2" trong `README.md` thành mô tả quy trình hiện hành, cập nhật dòng quy trình và mục Status; verify không còn chữ "not implemented yet" và diagram vẫn hiển thị
- [x] 8.2 Cập nhật `docs/index.html` (pipeline, bảng bước, quy tắc cổng) theo quy trình mới; verify không overflow ở 390 và 1440 bằng Playwright

## 9. Kiểm tra tích hợp và benchmark

- [ ] 9.1 Chạy `/design` hết quy trình với brief landing benchmark (1 trang): xác nhận Gate A `auto-approved`, chỉ dừng ở Gate B, Gate C `skipped`, mọi `verify` pass, bàn giao có bảng giá trị mẫu; ghi vào `benchmark/runs/landing-autopilot-v2.md`
- [ ] 9.2 Chạy lại brief ecommerce và dashboard (≥ 2 trang): xác nhận Gate C dừng, các trang sau build và critique song song, không page-builder nào ghi ngoài thư mục được giao; ghi bản ghi lượt chạy có token theo model
- [ ] 9.3 Người dùng so mù 3 brief với bản Opus trước đó trong `benchmark/compare/`; vai nào thua ở đa số brief thì trả về Opus và ghi quyết định vào `benchmark/runs/`

## Workflow follow-up

- Người dùng duyệt kết quả benchmark 9.3 trước khi archive.
- Archive change và sync spec (`/opsx:archive studio-autopilot-v2`), rồi kiểm tra main spec sau sync.
