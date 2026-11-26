---
name: design-content
description: Bước Content của /design — viết projects/<slug>/content.md gồm copy deck cho mọi section của các trang trong phạm vi build (headline, mô tả, CTA, microcopy form, trạng thái trống/lỗi), image plan, đúng ngôn ngữ site, không bịa bằng chứng. Dùng sau khi Gate B đã duyệt.
---

Đầu vào: slug. Điều kiện: Gate B `đã duyệt`. Không đọc project khác.

Đọc: `ledger.md` (ngôn ngữ site, direction đã duyệt, câu hỏi mở và câu trả lời), `brief.md`, `input/` (nguồn sự thật cho mọi tuyên bố), `directions/<duyệt>/direction.md` + `index.html` (giọng, section đã có, placeholder ảnh), track pack trong ledger nếu có (Checklist UX, Cliché).

## 1. Ngôn ngữ và giọng

- Viết toàn bộ copy bằng **ngôn ngữ site** ghi trong ledger/brief (ví dụ site cho thị trường Mỹ → tiếng Anh, dù trao đổi với người dùng bằng tiếng Việt). Ghi chú cho người dùng trong `content.md` (phần "Ghi chú nội bộ") viết tiếng Việt, tách khỏi copy.
- Đầu file: **Giọng văn** — 3–5 quy tắc cụ thể rút từ brief/direction (ví dụ "câu ngắn, nói như người đã làm nghề này lâu, không thuật ngữ kỹ thuật"; "không dấu chấm than"). Giữ cùng giọng ở mọi trang.

## 2. Copy deck theo trang

Cho mỗi trang trong phạm vi build (theo page inventory của brief), theo thứ tự section:

```
## <Trang> (P0) — hành động chính: <…>
### <section> · mục đích: <…>
- Headline: …
- Subhead / mô tả: …
- Nội dung (bullet, bước, câu hỏi FAQ…): …
- CTA: <nhãn chính> / <nhãn phụ> — đích: <…>
- Ảnh: IMG-03 (xem image plan)
```

Bắt buộc có, khi trang có thành phần đó:
- **Nhãn CTA** cụ thể theo hành động ("Start 14-day free trial", không "Get started" chung chung khi có thể nói rõ hơn).
- **Microcopy form**: label, placeholder (không thay label), hướng dẫn, lỗi validate từng trường (nói cách sửa), trạng thái đang gửi, thành công (bước tiếp theo), lỗi hệ thống.
- **Trạng thái trống**: nói vì sao trống và người dùng làm gì tiếp theo, kèm nhãn hành động.
- **Trạng thái lỗi / loading / disabled / hết hàng** cho mọi màn hình mà brief liệt kê trạng thái.
- E-commerce: tên + mô tả sản phẩm chỉ từ đầu vào; giá, biến thể, vận chuyển, đổi trả chỉ khi đầu vào có — thiếu thì placeholder.
- **Giá trị mẫu cho dữ liệu giả**: khi brief cho phép dữ liệu mẫu (catalog, bảng, đơn hàng chưa có thật), được dùng giá trị mẫu **ghi nhãn rõ ngay trên site** (ví dụ "Sample price — replace", "Sản phẩm mẫu") và `content.md` đánh dấu từng giá trị là `[MẪU]` trong bảng "Giá trị mẫu cần thay" cuối file. Giá trị mẫu không bao giờ là tuyên bố về khách (không số khách hàng, không đánh giá sao, không "bán chạy nhất").

## 3. Copy cụ thể, không chung chung

Mỗi headline và mô tả MUST nói đúng điều sản phẩm làm, cho đúng đối tượng trong brief. Kiểm tra từng câu: **thay tên sản phẩm bằng một sản phẩm khác ngành mà câu vẫn đúng → viết lại.** Cấm các mẫu như "Unlock your full potential", "The all-in-one platform for…", "Supercharge your…", "Take X to the next level" (xem AP-12 trong `design-knowledge/anti-patterns.md` và mục Cliché của track pack).

## 4. Không bịa bằng chứng

MUST NOT tạo testimonial, tên/ảnh người, logo khách hàng, số liệu ("10,000+ customers", "saves 38% of your time"), giải thưởng, chứng nhận, đối tác, báo chí, hay tuyên bố sản phẩm không có trong đầu vào. Lợi ích được nói định tính nếu đầu vào nói định tính ("reduces missed bookings" → "fewer missed bookings", không thêm %).

**Câu chữ chính sách và an toàn** MUST đến từ khách, không tự viết: hướng dẫn thử phản ứng da (patch test), cảnh báo/chống chỉ định, tuyên bố gần y tế hay sức khỏe ("dermatologist-approved", "chữa", "an toàn cho da nhạy cảm"), cách dùng dữ liệu cá nhân/quyền riêng tư, điều khoản, đổi trả/bảo hành, tuân thủ (HIPAA, GDPR…). Chỗ cần → placeholder `[Cần nội dung chính sách từ khách: <chủ đề>]` + câu hỏi trong ledger.

Chỗ bố cục cần bằng chứng mà chưa có:
- Viết placeholder hiển thị rõ, bằng ngôn ngữ site và dễ nhận ra: `[Cần testimonial từ khách]` / `[Client testimonial needed]`, `[Cần logo khách hàng]`, `[Cần số liệu: <chỉ số> thực tế]`.
- Thêm câu hỏi vào bảng "Câu hỏi còn mở" của ledger (`Hỏi ai: khách`, `Nguồn: Content`, vì sao ảnh hưởng thiết kế).
- Ghi vào bảng "Bằng chứng cần từ khách" cuối `content.md`.
Nếu section chỉ tồn tại để chứa bằng chứng chưa có, đề xuất phương án không cần bằng chứng (ví dụ "how it works") trong phần ghi chú nội bộ.

## 5. Image plan

Bảng cho mọi vị trí ảnh của các trang trong phạm vi (bắt đầu từ placeholder trong direction đã duyệt):

| ID | Trang · section | Mục đích | Tỉ lệ | Crop | Art direction (ánh sáng, tông, chủ thể, bối cảnh) | Nguồn dự kiến | Alt text (ngôn ngữ site) |
|---|---|---|---|---|---|---|---|

- **Nguồn dự kiến** là một trong: `khách cung cấp` · `AI-gen (minh họa)` · `giữ placeholder`.
- Ảnh AI-gen MUST được ghi là **minh họa**, MUST NOT trình bày như ảnh sản phẩm, ảnh khách hàng hay ảnh địa điểm/đội ngũ thật; ghi chú thích hoặc chú thích ảnh tương ứng trong copy nếu cần.
- Ảnh sản phẩm thật, chân dung người thật, ảnh địa điểm thật → `khách cung cấp` (thêm câu hỏi vào ledger nếu chưa có).
- MUST NOT dùng ảnh từ `research/shots/` hay ảnh chụp site cũ làm nguồn.

## 6. Kết thúc

- Tự kiểm: mọi section của trang trong phạm vi có copy; có trạng thái trống/lỗi cho mọi danh sách/form; tìm trong `content.md` các con số, tên riêng, trích dẫn — mỗi cái phải truy được về `input/`, là placeholder, hoặc là giá trị `[MẪU]` có nhãn hiển thị trên site; câu chữ chính sách/an toàn chỉ là placeholder hoặc lấy nguyên văn từ khách; không còn câu chung chung theo mục 3; ngôn ngữ copy = ngôn ngữ site.
- Ledger: Content xong, câu hỏi mới đã thêm, `Bước hiện tại` = Build. Content không có cổng riêng; nội dung sẽ được duyệt cùng Gate C.
