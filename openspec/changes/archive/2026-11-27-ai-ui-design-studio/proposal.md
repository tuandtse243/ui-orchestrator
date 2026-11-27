# Proposal: AI UI Design Studio

## Why

Khi không có quy trình, Claude tạo ra giao diện "AI slop": trông đúng nhưng không có lý do, áp vào ngành nào cũng được. Hệ thống này dùng cho **dự án khách hàng thật** (Upwork, agency), bàn giao **code Next.js chạy được**, cho ba loại job chính: **landing/marketing**, **e-commerce**, **dashboard/web app**. Vì vậy cần một bộ skill + agent có quy trình, có cổng duyệt bằng hình ảnh thật, có vòng phê bình bằng screenshot, và **chứng minh được** là tốt hơn Claude chưa có skill.

Bản handover (`AI-UI-Design-System-Handover.md`) đã đưa ra định hướng. Change này thu gọn kiến trúc (23 skill → 6 skill, 5 agent → 2 subagent), bổ sung các phần còn thiếu (baseline, content, implementation, đo lường) và chốt các quyết định đã thống nhất trong phiên explore.

## What Changes

- Thêm lệnh `/design` làm điểm vào. Phiên chính là orchestrator; trạng thái nằm trong `projects/<slug>/ledger.md`.
- Thêm 6 skill: `design-brief`, `design-research`, `design-direction`, `design-content`, `design-build`, `design-critique`.
- Thêm 2 subagent: `design-researcher` (fan-out song song) và `design-critic` (context độc lập, không thấy lập luận của bên tạo).
- Quy trình 3 cổng duyệt: **Gate A** (brief), **Gate B** (chọn 1 trong 3 direction **đã render thành HTML**), **Gate C** (trang đầy đủ đầu tiên, bắt buộc). Output ở mỗi cổng phải gửi được cho khách.
- Thêm **starter kit** Next.js + React + TypeScript + SCSS + Radix (headless) có token SCSS/CSS vars, script chụp ảnh Playwright (`shoot.ts`) và script gate tự động (`gates.ts`: axe, contrast, tràn ngang, reduced-motion, Lighthouse).
- Critique 3 lớp thay cho rubric 100 điểm tự chấm: gate pass/fail bằng tool, so cặp bởi critic độc lập, người dùng hiệu chỉnh định kỳ. Tối đa 3 vòng sửa, sau đó dừng và báo.
- Research 3 tầng: (1) nguồn công khai + chụp site gốc, (2) browser đã đăng nhập của người dùng khi được bật cho từng project, (3) không vượt login, paywall hay chống bot.
- Phân loại 4 chiều giữ để ghi brief; thêm hai núm vận hành **Expression × Density** để chọn profile rubric và track pack.
- Track packs (kiến thức nạp có điều kiện, không phải skill) cho landing, e-commerce, dashboard.
- Benchmark: 3 JD Upwork thật làm brief, baseline Claude chưa có skill, so sánh mù, đo thời gian từ JD đến Gate B.
- Thư viện kiến thức global bắt đầu rỗng; lesson chỉ được promote khi lặp lại ở ≥2 project, đã ẩn danh hóa và được người dùng duyệt.
- Triển khai theo 3 mốc có điểm dừng: **M0** baseline + starter kit, **M1** đường chính (landing + e-commerce), **M2** dashboard track.

## Capabilities

### New Capabilities
- `design-workflow`: lệnh `/design`, ledger theo project, 3 cổng duyệt, quy tắc không tự đổi quyết định đã duyệt.
- `design-brief`: intake + phân tích product/UX từ JD, PRD, site cũ; câu hỏi gửi khách; phân loại 4 chiều và Expression × Density.
- `design-research`: research theo 3 tầng truy cập, reference card có observed/inferred và borrow/do_not_copy, ngân sách số lượng.
- `design-direction`: tổng hợp research thành 3 direction khác biệt, mỗi direction là một trang HTML render thật kèm token set.
- `design-content`: copy deck thật, image plan, cấm số liệu, logo, testimonial bịa.
- `design-build`: dựng site trên starter kit, port token từ direction đã duyệt, giữ đúng direction.
- `design-critique`: gate đo bằng tool, chụp theo viewport và trạng thái, critic độc lập so cặp, điều kiện dừng vòng lặp.
- `design-benchmark`: brief benchmark, baseline, so sánh mù, các chỉ số thời gian và chi phí.
- `design-knowledge`: track packs, profile rubric, anti-pattern library, quy tắc promote và ẩn danh hóa kiến thức global.

### Modified Capabilities
- (không có, repo chưa có spec nào)

## Impact

- **File mới trong repo:** `.claude/commands/design.md`, `.claude/skills/design-*/SKILL.md`, `.claude/agents/design-{researcher,critic}.md`, `design-knowledge/`, `studio-starter/` (template Next.js), `benchmark/`.
- **Dependencies (trong starter kit):** Next.js, React, TypeScript, Sass, Radix UI primitives, Playwright, @axe-core/playwright, Lighthouse.
- **Công cụ bên ngoài (tùy chọn):** browser đã đăng nhập (`browser-skill` / Orca browser) cho research tầng 2; Vercel cho preview link ở Gate C; Higgsfield / Magnific cho ảnh key visual sau Gate B. Tất cả cần người dùng xác thực.
- **Dữ liệu khách hàng:** nằm trong `projects/<slug>/`, không được lọt sang `design-knowledge/`.
- **Ngoài phạm vi:** Claude Design / Figma / Stitch làm đường chính; adapter Shopify / WordPress / Webflow; 3D/WebGL; track pack cho corporate, editorial, portfolio.
