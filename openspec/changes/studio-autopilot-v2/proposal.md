# Proposal: Studio Autopilot v2

## Why

Quy trình `/design` hiện tại dừng ở 3 cổng (A, B, C) dù cổng A chủ yếu là việc agent tự kiểm được, chạy gần như mọi bước lần lượt trong phiên chính bằng Opus, và chỉ có kiểm tra tự động ở bước Critique. Kết quả là chậm, đắt, và chất lượng các bước giữa (brief, content) phụ thuộc vào việc người dùng đọc kỹ. Người dùng muốn quy trình chạy từ JD đến bàn giao với ít điểm dừng hơn, chạy song song khi có thể, dùng đúng model cho từng việc, và mỗi bước phải qua kiểm tra mới được đi tiếp.

## What Changes

- **BREAKING** Bỏ Gate A như một cổng dừng bắt buộc. `brief-reviewer` (subagent độc lập) cùng script `verify:brief` thay thế. Quy trình chỉ dừng sớm khi một giả định bị chấm rủi ro cao (ảnh hưởng scope hoặc loại sản phẩm).
- **BREAKING** Gate B trở thành cổng duyệt chính: một gói chuẩn 6 phần duyệt cùng lúc brief tóm tắt, giả định agent đã tự quyết, scope trang và direction.
- Gate C chỉ chạy khi build scope có từ 2 trang trở lên. Scope 1 trang gộp vào lần xem bàn giao.
- **BREAKING** Content: agent luôn được sinh nội dung mẫu khớp domain, kể cả testimonial và số liệu, nhưng mỗi giá trị mẫu phải có nhãn "Mẫu"/"Sample" hiển thị trên site, đánh dấu trong code, và được liệt kê ở đầu báo cáo bàn giao. Câu chữ chính sách, y tế, pháp lý, quyền riêng tư vẫn luôn là placeholder.
- Thêm cơ chế điều phối: hợp đồng kiểm tra cho mỗi bước (worker → script verify → reviewer độc lập → tối đa 2 lần sửa → dừng hỏi người), danh sách điểm dừng của người, và quy tắc sở hữu file khi chạy song song.
- Chạy song song: 3 direction builder cùng bản nháp content; các trang còn lại sau Gate C; critique theo từng trang. Research fan-out giữ nguyên.
- Gán model theo vai: Opus 5.5 cho lead, viết brief, synthesis + direction plan, critic trang (critic giữ Opus). Sonnet 5.5 cho reviewer, researcher, builder, content, README bàn giao. Haiku 5.5 cho việc dạng checklist (audit content, tóm tắt kết quả test).
- 6 agent mới: `brief-reviewer`, `direction-builder`, `content-writer`, `content-auditor`, `page-builder`, `tester`. Agent hiện có: `design-researcher` chuyển sang Sonnet; `design-critic` giữ Opus cho critique trang, còn chế độ distinctness tách thành `design-distinctness-critic` chạy Sonnet (design.md D2).
- Benchmark: đổi model của một vai cũng phải chạy lại benchmark và so mù với kết quả trước; chỉ giữ việc hạ model khi chất lượng không giảm.

## Capabilities

### New Capabilities
- `design-orchestration`: cách lead điều phối các agent: roster agent và model theo vai, hợp đồng kiểm tra từng bước, điểm dừng của người, chạy song song và quy tắc sở hữu file.

### Modified Capabilities
- `design-workflow`: cổng duyệt đổi từ 3 cổng cố định sang Gate B bắt buộc, Gate A có điều kiện, Gate C chỉ khi ≥ 2 trang; gói cổng chuẩn.
- `design-brief`: thêm tự review brief độc lập và chấm rủi ro cho từng giả định.
- `design-content`: thay "không bịa bằng chứng" bằng "nội dung mẫu có nhãn"; giữ cấm tự viết câu chữ chính sách; thêm bản nháp content chạy trước Gate B.
- `design-build`: shared layer xây trước và khoá; các trang sau build song song; báo cáo bàn giao liệt kê giá trị mẫu.
- `design-critique`: critique các trang song song; vai trò critic theo model.
- `design-benchmark`: đổi model của một vai cũng kích hoạt regression benchmark.

## Impact

- `.claude/commands/design.md` (orchestrator: bảng bước, cổng, điểm dừng, fan-out).
- `.claude/skills/design-{brief,research,direction,content,build,critique}/SKILL.md`.
- `.claude/agents/`: thêm 6 file agent, thêm `model:` cho `design-researcher.md` và `design-critic.md`.
- `studio-starter/qa/`: thêm các script `verify:<step>` và lệnh npm tương ứng; `gates.ts` và `shoot.ts` giữ nguyên.
- `design-knowledge/templates/ledger.md` (trạng thái cổng, bảng giá trị mẫu, chỉ số benchmark theo model), template `gate-b.md` mới.
- `README.md`, `docs/index.html` (mục "Proposed" thành mô tả hiện hành).
- `benchmark/runs/`: một lượt chạy lại 3 brief sau khi đổi model.
- Project đang dở dang theo quy trình cũ: ledger có Gate A `approved` vẫn đọc được (xem design.md, Migration).
