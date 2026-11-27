# Tasks

> Ba mốc M0 → M1 → M2. Mỗi mốc kết thúc bằng một nhóm "Điểm dừng". Không bắt đầu mốc sau khi điểm dừng của mốc trước chưa đạt.

## 1. M0 · Khung repo

- [x] 1.1 Tạo các thư mục `design-knowledge/`, `benchmark/{briefs,baseline,runs}/`, `projects/` và thêm `projects/` vào `.gitignore`; kiểm tra `git check-ignore projects/x` trả về đường dẫn
- [x] 1.2 Viết `README.md` ở gốc repo mô tả cấu trúc thư mục theo design.md D8; kiểm tra mọi đường dẫn nêu trong README đều tồn tại

## 2. M0 · Bộ brief benchmark

- [ ] 2.1 Người dùng cung cấp 3 JD Upwork thật (landing, e-commerce, dashboard); ẩn danh hóa và lưu ở `benchmark/briefs/{landing,ecommerce,dashboard}.md`; kiểm tra không còn tên khách, email, URL công ty
  - Không làm, theo quyết định của người dùng: dùng 3 JD tổng hợp (synthetic) ở `benchmark/briefs/` thay cho JD Upwork thật. Để mở có chủ đích khi archive (2026-11-27).
- [x] 2.2 Ghi phạm vi trang cho từng brief (landing: trang chủ; e-commerce: trang chủ + PDP; dashboard: danh sách + chi tiết + 4 trạng thái) ở đầu mỗi file; kiểm tra mỗi brief có mục "Phạm vi benchmark"

## 3. M0 · Starter kit

- [x] 3.1 Khởi tạo `studio-starter/` với Next.js App Router, TypeScript, Sass; kiểm tra `npm run build` thành công
- [x] 3.2 Tạo hệ token ở `styles/tokens/` (màu, font, thang chữ, khoảng cách, bo góc, motion) xuất ra CSS custom properties, và định nghĩa định dạng file token mà direction sẽ xuất; kiểm tra một trang mẫu đổi giao diện khi thay file token
- [x] 3.3 Thêm Radix primitives (dialog, dropdown menu, tabs, popover, select) với style SCSS dùng token; kiểm tra điều hướng bằng bàn phím trên trang mẫu
- [x] 3.4 Viết `qa/shoot.ts` (Playwright) chụp full-page và từng section ở 1440/768/375 theo file cấu hình, lưu vào thư mục vòng; kiểm tra chạy trên trang mẫu ra đủ ảnh
- [x] 3.5 Viết `qa/gates.ts` gồm axe, contrast AA, tràn ngang ở 375px, reduced-motion, Lighthouse (trung vị 3 lần), xuất JSON pass/fail; kiểm tra bằng một trang cố ý lỗi contrast và tràn ngang cho kết quả fail đúng
- [x] 3.6 Thêm cơ chế mở trạng thái ứng dụng bằng dữ liệu giả (route `/__states` hoặc tham số URL); kiểm tra `shoot.ts` chụp được trạng thái empty và error của một bảng mẫu
- [x] 3.7 Viết `studio-starter/README.md` (chạy dev, build, shoot, gates, định dạng token); kiểm tra làm theo README từ clone mới chạy được cả bốn lệnh

## 4. M0 · Baseline

- [x] 4.1 Chạy Claude chưa có skill trên 3 brief benchmark, mỗi brief trong một phiên mới với cùng prompt chuẩn, ghi prompt vào `benchmark/baseline/PROMPT.md`; kiểm tra mỗi brief có code chạy được
- [x] 4.2 Chụp baseline bằng `shoot.ts`, chạy `gates.ts`, lưu ảnh, JSON gate, phiên bản model, ngày, thời gian và token ước tính vào `benchmark/baseline/<brief>/`; kiểm tra đủ 3 thư mục
- [x] 4.3 Viết công cụ so sánh mù: một trang HTML hiển thị hai bộ ảnh nhãn X/Y ngẫu nhiên, ghi lựa chọn + lý do, giải mã sau khi chọn; kiểm tra thứ tự đổi giữa các lần mở

## 5. M0 · Spike nguồn research

- [x] 5.1 Thử chụp site gốc từ link của Awwwards, Land-book, Lapa Ninja, Typewolf bằng `shoot.ts`; ghi kết quả từng nguồn vào `design-knowledge/research-sources.md`
- [x] 5.2 Thử browser đã đăng nhập (`browser-skill` hoặc Orca) mở và chụp một màn hình Mobbin; ghi kết quả và quy tắc sử dụng vào cùng file
- [x] 5.3 Thử Are.na API tìm moodboard UI; ghi có dùng hay bỏ vào cùng file

## 6. M0 · Điểm dừng

- [x] 6.1 Xác nhận: 3 bộ baseline đầy đủ, starter kit qua 3.7, `research-sources.md` thay bảng ước lượng bằng kết quả đã thử; người dùng duyệt trước khi sang M1

## 7. M1 · Workflow và ledger

- [x] 7.1 Viết template `ledger.md` theo spec design-workflow (bước, phân loại, trạng thái 3 cổng, quyết định chấp nhận/bác, cờ tầng 2, câu hỏi mở); kiểm tra có đủ mục
- [x] 7.2 Viết `.claude/commands/design.md`: tạo project mới hoặc tiếp tục từ ledger, báo bước hiện tại, dừng ở cổng, không coi im lặng là duyệt, đánh dấu "cần làm lại" khi quay lui; kiểm tra bằng cách dừng giữa chừng và tiếp tục ở phiên mới

## 8. M1 · Brief

- [x] 8.1 Viết `design-knowledge/rubric-profiles.yaml` (landing, e-commerce, dashboard, kèm creative/editorial/corporate làm tham chiếu) và bảng ánh xạ Expression × Density → profile; kiểm tra tổng trọng số mỗi profile bằng 100
- [x] 8.2 Viết skill `design-brief` theo spec (đầu vào nhiều dạng, nội dung bắt buộc, câu hỏi gửi khách có lý do, phân loại + hai núm, trạng thái ứng dụng); kiểm tra trên brief landing và e-commerce ra `brief.md` đủ mục và tóm tắt Gate A gửi khách được

## 9. M1 · Research

- [x] 9.1 Viết template reference card và `synthesis.md` theo spec design-research; kiểm tra template có observed/inferred/borrow/do_not_copy/not_for
- [x] 9.2 Viết subagent `.claude/agents/design-researcher.md` (một góc research mỗi lần, chỉ trả card, tuân thủ tầng truy cập theo cờ ledger); kiểm tra chạy song song 4 góc cho brief e-commerce
- [x] 9.3 Viết skill `design-research` (lập kế hoạch nhiều góc, fan-out, lọc còn ≤12 card với ≥3 ngoài ngành, viết synthesis có trỏ card); kiểm tra trên brief e-commerce và đếm card

## 10. M1 · Direction và content

- [x] 10.1 Viết skill `design-direction` (3 HTML tự chứa, khác ở ≥2 trục, token set đúng định dạng starter kit, biện luận có trỏ nguồn, placeholder có art direction, hỗ trợ trộn); kiểm tra ba direction cho brief landing và chụp cạnh nhau
- [x] 10.2 Viết `design-knowledge/anti-patterns.md` ban đầu (mỗi mục có dấu hiệu, tác hại, ngoại lệ); kiểm tra mỗi mục có phần ngoại lệ
- [x] 10.3 Viết skill `design-content` (copy deck theo trang, cấm bằng chứng bịa, image plan, đúng ngôn ngữ site); kiểm tra content.md cho brief e-commerce không có testimonial hay số liệu ngoài brief

## 11. M1 · Build và critique

- [x] 11.1 Viết skill `design-build` (scaffold từ starter kit, port token, bám direction, composition theo nội dung, responsive, trạng thái, README bàn giao); kiểm tra build trang chủ landing chạy `npm run build` không lỗi
- [x] 11.2 Viết subagent `.claude/agents/design-critic.md` (chỉ nhận ảnh, gate JSON, brief, direction, profile; issue có vị trí, ảnh, mức độ, cách sửa; so cặp; lăng kính anti-slop và bám direction); kiểm tra đầu vào không chứa lịch sử hội thoại
- [x] 11.3 Viết skill `design-critique` (chạy shoot + gates, gọi critic, lọc issue thiếu bằng chứng, sửa, điều kiện dừng, tối đa 3 vòng, lưu `qa/iter-NN/`); kiểm tra một vòng đầy đủ trên trang chủ landing
- [x] 11.4 Viết track pack `design-knowledge/tracks/landing.md` và `tracks/ecommerce.md` (pattern, checklist UX, ảnh chụp bổ sung, cliché); kiểm tra pack chỉ được nạp khi phân loại khớp

## 12. M1 · Điểm dừng

- [x] 12.1 Chạy toàn bộ `/design` cho brief landing và e-commerce đến Gate C + critique; ghi chỉ số (thời gian JD → Gate B, số vòng, gate, token) vào `benchmark/runs/`
- [x] 12.2 Người dùng so mù với baseline cho 2 brief; đạt khi chọn bản có skill ở cả 2 brief, 0 gate trượt, và Gate B có 3 direction khác biệt rõ. Ghi kết quả; chưa đạt thì sửa skill và chạy lại trước khi sang M2

## 13. M2 · Dashboard track

- [x] 13.1 Viết `design-knowledge/tracks/dashboard.md` (bảng, form, filter, mật độ, trạng thái, cliché dashboard); kiểm tra critic chụp thêm 4 trạng thái khi pack được nạp
- [x] 13.2 Bật research tầng 2 cho brief dashboard theo quy tắc ở `research-sources.md`; kiểm tra card có nguồn tầng 2 ghi rõ cách truy cập
- [x] 13.3 Bổ sung vào `design-build` hướng dẫn cho màn hình ứng dụng (bảng dài, form validate, trạng thái qua dữ liệu giả); kiểm tra trên brief dashboard mở được mọi trạng thái

## 14. M2 · Điểm dừng và kiến thức

- [x] 14.1 Chạy `/design` cho brief dashboard, ghi chỉ số; người dùng so mù với baseline; đạt khi chọn bản có skill và 0 gate trượt
- [x] 14.2 Viết `design-knowledge/lessons/candidates.md` và quy trình đề xuất lesson cuối project (tối đa 3, ẩn danh hóa, promote khi ≥2 project + người dùng duyệt); kiểm tra lesson từ 3 lần chạy benchmark chỉ nằm ở danh sách ứng viên
- [x] 14.3 Chạy lại benchmark landing sau mọi thay đổi skill ở M2 để kiểm tra regression; ghi so sánh vào `benchmark/runs/`

M2 người dùng duyệt 2026-11-27 ("Yes 1, 2, 3": duyệt M2, archive change, promote L-001).

## Workflow follow-up

- Archive change sau khi M2 đạt điểm dừng và người dùng duyệt.
- Kiểm tra spec chính trong `openspec/specs/` sau archive.
