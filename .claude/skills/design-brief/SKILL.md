---
name: design-brief
description: Bước Brief của /design — biến JD, PRD, văn bản, URL site cũ hoặc screenshot thành projects/<slug>/brief.md (nội bộ) và gate-a.md (gửi khách), phân loại 4 chiều + Expression/Density, chọn profile rubric và track pack. Dùng khi /design ở bước Brief hoặc Brief cần làm lại.
---

Đầu vào: slug. Đọc `projects/<slug>/ledger.md` và mọi file trong `projects/<slug>/input/`. Không đọc project khác.

Brief `cần làm lại` (quay lui): đọc `brief.md` hiện có và dòng Nhật ký quyết định gây ra thay đổi; chỉ sửa các mục bị ảnh hưởng, phân loại lại nếu đổi, ghi "Thay đổi so với bản trước" ở đầu `brief.md` và `gate-a.md`, rồi trình lại Gate A.

## 1. Đọc đầu vào

| Dạng | Cách xử lý |
|---|---|
| Văn bản tự do, JD Upwork, PRD | Đọc hết. Đánh dấu điều được nói rõ (nguồn: đầu vào) vs điều bạn phải giả định. |
| Screenshot | Xem ảnh, mô tả điều thấy được. |
| URL site hiện có | Chụp: `npm --prefix studio-starter run shoot -- --url <URL> --viewports 1440,375 --no-sections --hide "#CybotCookiebotDialog,[id*=cookie],[class*=cookie]" --out <abs>/projects/<slug>/input/current-site` (Bash, cần `dangerouslyDisableSandbox: true` cho Chromium). Đọc `manifest.json`: `blocked`/`http-error`/`timeout` → ghi giới hạn, không thử vượt. Xem ảnh `full.png`. |

## 2. Viết `projects/<slug>/brief.md` (nội bộ)

Viết bằng tiếng Việt (ngôn ngữ làm việc với người dùng); trích nguyên văn đầu vào giữ ngôn ngữ gốc. Các mục bắt buộc, theo thứ tự:

1. **Tóm tắt** — 3–5 câu: sản phẩm, cho ai, trang cần làm, kết quả mong muốn.
2. **Mục tiêu business** — đo được nếu đầu vào cho phép (ví dụ giảm no-show, tăng đăng ký dùng thử).
3. **User và việc họ cần làm** — từng nhóm user: họ là ai, bối cảnh, việc cần làm (jobs), nỗi lo/phản đối.
4. **Yêu cầu** — bảng `must / should / nice`, mỗi dòng ghi nguồn (`đầu vào` hoặc `giả định A#`).
5. **Ràng buộc** — kỹ thuật (Next.js, host), a11y, hiệu năng, thương hiệu, nội dung có/không có (ví dụ "chưa có testimonial, logo"), ngân sách/thời gian, ngôn ngữ và thị trường.
6. **Ngôn ngữ site** — ngôn ngữ đích của site (theo thị trường trong đầu vào) và ngôn ngữ của khách khi trao đổi. Ghi cả hai vào ledger.
7. **Hiện trạng** (chỉ khi có URL/screenshot site cũ) — hai danh sách tách bạch: *Quan sát* (chỉ điều thấy trong ảnh, trỏ ảnh `input/current-site/…`) và *Suy luận* (kèm mức tin cậy thấp/vừa/cao).
8. **Sitemap và page inventory** — bảng: trang, ưu tiên `P0/P1/P2`, mục tiêu trang, **hành động chính**, section dự kiến, cột `Trong phạm vi build` (có/không — nguồn duy nhất cho phạm vi build của mọi bước sau). Trang chưa xác định được hành động chính → để `?` và MUST thêm câu hỏi khách.
9. **Trạng thái cần thiết kế** — bắt buộc khi là ứng dụng hoặc e-commerce có luồng giao dịch: với mỗi màn hình chính liệt kê `loading, empty, error, success, disabled` cái nào áp dụng; màn hình danh sách/bảng MUST có thêm trạng thái "rất nhiều dòng". Site marketing thuần: liệt kê trạng thái form (lỗi, thành công, đang gửi) nếu có form.
10. **Phân loại** — mục 3 dưới đây.
11. **Giả định** — đánh số `A1, A2…`, mỗi giả định nói nếu sai thì ảnh hưởng gì.
12. **Câu hỏi gửi khách** — mục 4 dưới đây.

## 3. Phân loại, Expression × Density, profile, track

- **4 chiều** (handover §2): Business type, Design style, Experience, Architecture. Business type MUST dùng một giá trị trong từ vựng `business_types` của `design-knowledge/rubric-profiles.yaml`: `saas_app, internal_tool, ecommerce, marketing_landing, saas_marketing, service_business, corporate, portfolio, editorial` — kèm ngành cụ thể dạng chữ (ví dụ "saas_marketing · nha khoa"). Mỗi chiều một dòng lý do.
- **Expression** `low | medium | high` (mức biểu cảm thị giác phù hợp với audience và mục tiêu) và **Density** `sparse | medium | dense` (lượng thông tin mỗi màn hình) — mỗi núm 1–2 câu lý do trỏ về đầu vào.
- **Profile**: đọc `rubric-profiles.yaml` → `mapping`, duyệt từ trên xuống, dòng đầu tiên khớp cả `expression`, `density` và (nếu dòng có) `business_types` là profile. Mơ hồ → áp `tie_break`; vẫn mơ hồ → chọn, ghi lý do và đưa thành giả định để khách/người dùng xác nhận ở Gate A. Ví dụ đối chiếu: admin dashboard đơn hàng → low × dense → `dashboard`.
- **Track pack**: `profiles.<id>.track`. Chỉ khi file `design-knowledge/tracks/<track>.md` tồn tại và frontmatter `applies_when` chứa profile thì ghi pack là đã nạp; ngược lại ghi "không có" (ví dụ `dashboard` trước M2, hoặc profile `reference_only`). Không nạp pack nào khác.
- Ghi vào ledger mục **Phân loại**: bảng 6 dòng, profile + dòng mapping khớp, track pack.

## 4. Câu hỏi gửi khách

- MUST NOT hỏi điều đầu vào đã nói (ví dụ JD nêu đối tượng là chủ phòng khám nha khoa → không hỏi về đối tượng). Trước khi chốt, đối chiếu từng câu với đầu vào; câu nào đã có câu trả lời → bỏ.
- Mỗi câu MUST có "vì sao ảnh hưởng thiết kế" cụ thể (ví dụ "quyết định có section bảng giá hay chỉ CTA liên hệ").
- Ưu tiên câu chặn thiết kế; tối đa ~8 câu; gộp câu nhỏ. Câu có thể trả lời bằng lựa chọn → đưa sẵn lựa chọn và mặc định bạn sẽ dùng nếu khách không trả lời.
- Bắt buộc có câu hỏi cho: trang thiếu hành động chính; bằng chứng (testimonial, logo, số liệu) nếu layout cần mà đầu vào không có; asset (logo, ảnh sản phẩm, brand guideline) nếu chưa rõ.
- Ghi từng câu vào bảng "Câu hỏi còn mở" của ledger (`Hỏi ai: khách`, `Nguồn: Brief`).

## 5. Viết `projects/<slug>/gate-a.md` (gửi khách)

Viết bằng **ngôn ngữ của khách** (ledger). Không đường dẫn file, không tên skill/profile/track/AP-NN, không thuật ngữ nội bộ (Expression, Density, rubric), không lập luận của agent. Cấu trúc:
1. Tiêu đề + một câu mục đích ("Tóm tắt hiểu biết của chúng tôi để bạn xác nhận trước khi bắt đầu thiết kế").
2. Mục tiêu dự án, người dùng chính, phạm vi trang (bảng trang + hành động chính).
3. Những gì chúng tôi đang giả định (giả định viết lại bằng lời thường, khách xác nhận/sửa).
4. Câu hỏi — mỗi câu kèm một dòng "Vì sao quan trọng" và mặc định nếu chưa có câu trả lời.
5. Bước tiếp theo (research + 3 hướng thiết kế để chọn).

## 6. Kết thúc

- Ledger: bước Brief xong, `Bước hiện tại` = Gate A, ngôn ngữ, Phân loại, câu hỏi. Không tự duyệt Gate A — `/design` trình cổng và chờ.
- Tự kiểm trước khi trả về: `brief.md` có đủ 12 mục (mục 7 chỉ khi có site cũ); mọi trang P0/P1 có hành động chính hoặc câu hỏi; không câu hỏi nào trùng đầu vào; `gate-a.md` không chứa `projects/`, `.md`, `AP-`, `profile`, `track`.
