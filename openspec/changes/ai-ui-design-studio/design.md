# Design: AI UI Design Studio

## Context

Repo hiện chỉ có bản handover và một thư mục `openspec/` trống. Động cơ và phạm vi xem `proposal.md`. Yêu cầu hành vi nằm trong `specs/`.

Những ràng buộc định hình thiết kế:
- Runtime là **Claude Code**. Skill, lệnh và subagent dùng đường dẫn gốc `.claude/` để được tự nhận diện.
- Mỗi job bàn giao **code Next.js** cho khách. Không có adapter cho nền tảng khác.
- Người dùng làm dự án khách hàng, nên **tốc độ từ JD đến Gate B** và **chi phí mỗi project** quan trọng ngang chất lượng.
- Cùng một model sinh và chấm thì có thiên lệch. Phần đo được phải do code đo.

## Goals / Non-Goals

**Goals:**
- Phần cố định (chụp ảnh, gate, scaffold) là code, phần cần phán đoán (brief, direction, critique) là skill.
- Mỗi skill nhận và trả file trong `projects/<slug>/`, không phụ thuộc vào trí nhớ hội thoại.
- Có thể đo cải thiện từ M0 trở đi.

**Non-Goals:**
- Không xây orchestrator tự động chạy suốt không người; phiên chính vẫn là nơi điều phối.
- Không xây công cụ quản lý reference library có giao diện. File markdown + ảnh là đủ cho giai đoạn này.
- Không tối ưu chi phí token trước khi có số đo từ M0.

## Decisions

### D1. Phiên chính làm orchestrator, state trong ledger
`/design` là một lệnh, không phải agent riêng. Lệnh đọc `ledger.md`, chọn bước tiếp theo và gọi skill tương ứng.
- *Vì sao:* Brief, Direction và các cổng cần hội thoại trực tiếp với người dùng. Agent riêng sẽ phải chuyển context qua lại.
- *Đã cân nhắc:* 5 agent như handover. Bị loại vì tốn context, khó chuyển approval, và trùng trách nhiệm.

### D2. Chỉ hai subagent: researcher và critic
- **researcher:** chạy song song theo góc research, trả về reference card. Cách ly phần việc ồn, nhiều ảnh, khỏi phiên chính.
- **critic:** context riêng, chỉ nhận ảnh + kết quả gate + brief + direction + profile. Cách ly để tránh tự khen.
- *Đã cân nhắc:* Product UX agent và Visual Design agent riêng. Bị loại vì cần nhớ hội thoại và quyết định đã duyệt.

### D3. Sáu skill, track pack là kiến thức
Skill: `design-brief`, `design-research`, `design-direction`, `design-content`, `design-build`, `design-critique`. Các skill chuyên ngành trong handover thành file trong `design-knowledge/tracks/`, được skill chính nạp khi phân loại khớp.
- *Vì sao:* Skill chuyên ngành phần lớn là checklist và pattern, không phải quy trình khác. Nạp có điều kiện giữ context gọn.
- *Đã cân nhắc:* 23 skill. Bị loại vì trùng lặp (research/extraction/synthesis; critique/anti-slop/visual-qa/consistency) và khó điều phối.

### D4. Direction là HTML một file, build là Next.js
Direction tạo nhanh, mở được ở mọi nơi, gửi khách dạng link hoặc file. Token của direction là một khối CSS custom properties theo đúng tên token của starter kit, nên port sang SCSS là việc cơ học.
- *Đã cân nhắc:* Build direction trực tiếp trong Next.js (chậm, nặng cho 3 phương án); Claude Design/Figma/Stitch (khó chụp motion thật, lệch với code cuối).

### D5. Starter kit là code, không phải hướng dẫn
`studio-starter/` gồm:
- Next.js App Router + TypeScript + SCSS modules, token ở `styles/tokens/` xuất ra CSS custom properties.
- Radix UI primitives cho dialog, menu, tabs, popover, select (a11y sẵn, style bằng SCSS).
- `qa/shoot.ts`: Playwright chụp theo cấu hình (route, viewport, section selector, trạng thái).
- `qa/gates.ts`: axe-core, contrast, tràn ngang ở 375px, kiểm tra reduced-motion, Lighthouse; xuất JSON pass/fail.
- Route `/__states` hoặc tham số URL để mở từng trạng thái ứng dụng bằng dữ liệu giả.
- *Vì sao:* Gate phải ra kết quả giống nhau mỗi lần chạy, và mỗi job không phải dựng lại hạ tầng.
- *Đã cân nhắc:* Tailwind thay SCSS. Bị loại vì stack đã chốt là SCSS; token qua CSS vars vẫn dùng được nếu sau này đổi.

### D6. Critique ba lớp
1. `gates.ts` cho pass/fail.
2. Critic so cặp (bản hiện tại vs vòng trước, vs baseline khi benchmark) theo profile rubric.
3. Người dùng hiệu chỉnh: định kỳ so cảm nhận của mình với đánh giá của critic trên benchmark.
- *Đã cân nhắc:* Rubric 100 điểm tự chấm. Bị loại vì không ổn định giữa các lần chạy và thiên lệch.

### D7. Research ba tầng, adapter tối thiểu
Tầng 1: WebSearch tìm URL, `shoot.ts` (dùng lại) chụp site gốc, reference người dùng đưa, Are.na API nếu spike xác nhận được. Tầng 2: browser đã đăng nhập (`browser-skill` hoặc Orca browser), bật bằng cờ trong ledger. Không viết adapter riêng cho Mobbin hay Pinterest.
- *Vì sao:* Giá trị nằm ở 8–12 reference phân tích kỹ, không ở số lượng.

### D8. Cấu trúc thư mục
```
.claude/commands/design.md
.claude/skills/design-{brief,research,direction,content,build,critique}/SKILL.md
.claude/agents/design-{researcher,critic}.md
design-knowledge/{anti-patterns.md, rubric-profiles.yaml, tracks/{landing,ecommerce,dashboard}.md, lessons/candidates.md}
studio-starter/
benchmark/{briefs/, baseline/, runs/}
projects/<slug>/{ledger.md, brief.md, research/, directions/, content.md, site/, qa/}
```
`projects/` không được commit vào repo studio (gitignore) vì chứa dữ liệu khách.

### D9. Thứ tự triển khai có điểm dừng
M0 (baseline + starter kit + spike) → M1 (đường chính, landing + e-commerce) → M2 (dashboard track). Mỗi mốc có tiêu chí nghiệm thu trong `tasks.md`; mốc sau không bắt đầu khi mốc trước chưa đạt.

## Risks / Trade-offs

- [Critic vẫn chung model với bên tạo, nên context riêng không xóa hết thiên lệch] → So cặp thay điểm tuyệt đối; người dùng so mù trên benchmark để kiểm chứng critic.
- [Port HTML direction sang Next.js làm trôi thiết kế] → Cùng tên token; critic có lăng kính bám direction so ảnh hero.
- [Ba direction render tốn thời gian và token] → Mỗi direction chỉ gồm hero + 1 section; đo thời gian JD → Gate B ngay từ M0.
- [Research tầng 2 dùng phiên đăng nhập của người dùng] → Chỉ đọc, chỉ chụp vài màn hình, bật theo project.
- [Lighthouse chạy local cho số không ổn định] → Dùng ngưỡng rộng và chạy 3 lần lấy trung vị; chỉ chặn khi trượt rõ.
- [Một change lớn dễ trôi] → Điểm dừng M0/M1/M2 trong tasks; có thể archive từng phần nếu cần tách.
- [Dữ liệu khách lọt vào repo hoặc kiến thức global] → `projects/` trong gitignore; quy tắc ẩn danh hóa khi promote.

## Migration Plan

Không có hệ thống cũ. Rollback là xóa các thư mục mới. Starter kit được tag phiên bản để project cũ không bị ảnh hưởng khi kit thay đổi.

## Open Questions

- Ngưỡng Lighthouse cụ thể cho từng loại site: chốt sau khi có số đo từ baseline ở M0.
- Are.na có đủ nội dung cho UI design không: spike M0 trả lời; nếu không thì bỏ, không ảnh hưởng spec.
