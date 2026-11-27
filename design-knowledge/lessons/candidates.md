# Bài học ứng viên (lessons)

Bài học rút ra cuối mỗi project (task 14.2). Chỉ là **ứng viên**: không phải tri thức đã duyệt và các skill/agent không đọc file này khi chạy.

## Quy trình

1. **Đề xuất khi bàn giao** (`/design` bước Bàn giao): tối đa **3** bài học mỗi project (đếm theo số bài trích P đó làm bằng chứng) — điều đáng làm khác đi hoặc giữ lại ở project sau, kèm bằng chứng cụ thể (iter, gate, ảnh).
2. **Ẩn danh hóa**: không tên khách, không dữ liệu khách, không slug/đường dẫn project, không URL. Bằng chứng ghi dạng loại project (`landing`, `ecommerce`, `dashboard`) + số hiệu lần chạy (`P1`, `P2`…), không tên.
3. **Số hiệu project (P)**: P kế tiếp = số P lớn nhất đang có trong file này + 1, ghi vào ledger của project (mục "Bài học đã đề xuất") ở lần đề xuất đầu tiên. Chạy lại bước bàn giao cho cùng project dùng lại P đó; chỉ tăng `count` khi P đó **chưa có** trong cột bằng chứng của bài. Bằng chứng phải trích từ file thật của project (`qa/report.md`, ledger, bản ghi benchmark), không suy đoán.
4. **Chỉ thêm làm ứng viên**: thêm dòng mới (`count` = 1), hoặc nếu đã có bài tương tự thì tăng `count`, thêm project vào cột bằng chứng và cập nhật ngày. Không tự sửa `anti-patterns.md`, track pack, rubric hay skill.
5. **Thăng cấp (promoted)** chỉ khi **cả hai**: `count` ≥ 2 project khác nhau **và** người dùng duyệt rõ ràng (ghi lời duyệt vào cột Ghi chú). Khi đó mới đưa vào đúng nơi (track pack, `anti-patterns.md`, skill) và đổi trạng thái thành `promoted`.
6. Người dùng bác → `rejected` kèm lý do; không đề xuất lại bài đã bị bác trừ khi có bằng chứng mới.

## Danh sách

Trạng thái: `candidate` | `promoted` | `rejected`.

| ID | Bài học | Bằng chứng (project ẩn danh) | Count | Trạng thái | Ngày | Ghi chú |
|---|---|---|---|---|---|---|
| L-001 | Mobile 375 là nơi gate trượt đầu tiên (lề chữ < 12px, tràn ngang, CTA ngoài màn hình đầu); kiểm 375 trước khi tinh chỉnh desktop. | P1 (landing): iter-01 gate `layout` gutter 375. P2 (ecommerce): iter-01 overflow 386px + gutter 375, iter-03 CTA thêm vào giỏ ngoài màn hình đầu ở 375. P3 (dashboard): iter-01 + iter-05 gate `layout` gutter 375 (phần tử ẩn trực quan kiểu sr-only chiếm hộp sát mép), iter-03 axe trượt chỉ ở 375 (vùng cuộn ngang của nhóm nút không còn phần tử focus được) | 3 | promoted | 2026-11-27 | Đã nằm trong Checklist ecommerce. Promoted 2026-11-27 vào `design-build` (mục 3 "375 trước" + bước "375 trước" ở mục 5) cho mọi track; lời duyệt: "Yes" cho câu 3 "Promote L-001?" (người dùng trả lời "Yes 1, 2, 3") |
| L-002 | Chỉnh typography "cho đẹp" (bỏ/thêm `text-wrap: balance` trên h1) có thể làm hỏng direction ở một viewport khác; so ảnh direction ở cả 768 và 375 trước khi giữ thay đổi. | P1 (landing): regression typography iter-02 (375) rồi iter-03 (768) | 1 | candidate | 2026-11-27 | |
| L-003 | Thay đổi khác direction thêm **sau** Gate C mà chưa trình người dùng làm lệch thứ đã duyệt; ghi vào "Khác biệt có chủ ý" và trình lại khi thay đổi lớn. | P2 (ecommerce): khác biệt K5–K7 của PDP thêm sau Gate C, chưa trình (`benchmark/runs/ecommerce-r1.md`) | 1 | candidate | 2026-11-27 | |
| L-004 | Sửa một issue nhỏ thường gây lỗi mới ở trạng thái/viewport khác (bật/tắt hay ẩn control theo trạng thái, phóng vùng chạm). Sau mỗi sửa kiểu này, tự soát ảnh của mọi trạng thái và viewport chịu ảnh hưởng (và chạy gate a11y/layout) trước khi đóng vòng. | P3 (dashboard): iter-02 consistency kém (vùng chạm 44px làm ô chọn lệch ở 768), iter-03 axe trượt (disable nhóm nút ở trạng thái empty), iter-05 consistency kém (ẩn thanh hành động khi loading gây nhảy layout) — ba regression mất ba vòng | 1 | candidate | 2026-11-27 | |
| L-005 | Dữ liệu giả cho màn hình dữ liệu phải sinh bằng hàm có ràng buộc (tổng = Σ dòng, số hiệu tăng theo ngày tạo, trạng thái thanh toán khớp hạn, timeline sắp theo thời gian); critic đọc số trên ảnh và bắt mâu thuẫn như lỗi UX. | P3 (dashboard): dòng mẫu của direction sai số học (4 × $17.69 ≠ $70.75); iter-02 issue TB số đơn ngược ngày đặt so với chú thích "newest first"; iter-06 issue TB timeline không theo thứ tự | 1 | candidate | 2026-11-27 | |

## Sửa công cụ (không phải bài học)

Đã làm thẳng vào skill/starter trong M2 vì là lỗi công cụ, không cần chờ ≥2 project: `shoot --routes` bỏ `states`/`captures`/`interactions` (critique chụp bằng `--config`); capture bấm phần tử ẩn ở một số viewport trượt `--strict` (thêm `viewports` cho capture). Nguồn: ghi chú công cụ trong `qa/report.md` của lần chạy ecommerce.
