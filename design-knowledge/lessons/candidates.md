# Bài học ứng viên (lessons)

Bài học rút ra cuối mỗi project (task 14.2). Chỉ là **ứng viên**: không phải tri thức đã duyệt và các skill/agent không đọc file này khi chạy.

## Quy trình

1. **Đề xuất khi bàn giao** (`/design` bước Bàn giao): tối đa **3** bài học mỗi project — điều đáng làm khác đi hoặc giữ lại ở project sau, kèm bằng chứng cụ thể (iter, gate, ảnh).
2. **Ẩn danh hóa**: không tên khách, không dữ liệu khách, không slug/đường dẫn project, không URL. Bằng chứng ghi dạng loại project (`landing`, `ecommerce`, `dashboard`) + số hiệu lần chạy (`P1`, `P2`…), không tên.
3. **Chỉ thêm làm ứng viên**: thêm dòng mới (`count` = 1), hoặc nếu đã có bài tương tự thì tăng `count`, thêm project vào cột bằng chứng và cập nhật ngày. Không tự sửa `anti-patterns.md`, track pack, rubric hay skill.
4. **Thăng cấp (promoted)** chỉ khi **cả hai**: `count` ≥ 2 project khác nhau **và** người dùng duyệt rõ ràng (ghi lời duyệt vào cột Ghi chú). Khi đó mới đưa vào đúng nơi (track pack, `anti-patterns.md`, skill) và đổi trạng thái thành `promoted`.
5. Người dùng bác → `rejected` kèm lý do; không đề xuất lại bài đã bị bác trừ khi có bằng chứng mới.

## Danh sách

Trạng thái: `candidate` | `promoted` | `rejected`.

| ID | Bài học | Bằng chứng (project ẩn danh) | Count | Trạng thái | Ngày | Ghi chú |
|---|---|---|---|---|---|---|
| L-001 | Chụp bằng `shoot --routes` làm mất `states`, `captures`, `interactions` của config; critique phải chụp bằng `--config` (bản sao chỉ giữ route của trang) để ảnh trạng thái không bị thiếu im lặng. | P1 (landing), P2 (ecommerce): iter đầu thiếu ảnh trạng thái/chụp thêm vì chụp bằng `--routes` | 2 | candidate | 2026-11-27 | Đã áp vào `design-critique` và starter README trong M2; chờ người dùng duyệt thăng cấp |
| L-002 | Capture bấm phần tử bị ẩn ở một số viewport (menu toggle chỉ có ở mobile) trượt `--strict`; cần giới hạn capture theo viewport thay vì bỏ capture hay nới `--strict`. | P2 (ecommerce): capture mở menu/giỏ trượt ở 1440 | 1 | candidate | 2026-11-27 | Đã có trường `viewports` trong starter (M2) |
| L-003 | Mobile 375 là nơi gate trượt đầu tiên: lề chữ < 12px, tràn ngang, nút thêm vào giỏ/CTA ngoài màn hình đầu. Kiểm 375 trước khi tinh chỉnh desktop. | P1 (landing) iter-01 layout gutter; P2 (ecommerce) iter-01 overflow + iter-03 CTA dưới màn hình đầu | 2 | candidate | 2026-11-27 | Đã nằm trong Checklist ecommerce; cân nhắc đưa vào `design-build` cho mọi track |
| L-004 | Sửa kiểu dáng chữ để "đẹp hơn" (ví dụ `text-wrap: balance` trên h1) có thể làm hỏng direction đã duyệt ở một viewport (tiêu đề 768 gãy dòng khác); so ảnh direction ở cả 768 trước khi giữ thay đổi typography. | P1 (landing): regression typography iter-02, iter-03 | 1 | candidate | 2026-11-27 | |
| L-005 | Thay đổi khác direction thêm **sau** Gate C (cổng cuối) mà chưa báo người dùng gây việc lệch cái đã duyệt; ghi vào ledger "Khác biệt có chủ ý" và trình lại khi thay đổi lớn. | P2 (ecommerce): thay đổi PDP sau Gate C chưa trình | 1 | candidate | 2026-11-27 | |
