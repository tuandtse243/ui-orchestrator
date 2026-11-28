# Spec Delta

## MODIFIED Requirements

### Requirement: Điểm vào duy nhất
Hệ thống SHALL cung cấp lệnh `/design` để tạo project mới hoặc tiếp tục project đang có. Mỗi lần chạy, lệnh MUST đọc ledger của project, xác định bước tiếp theo, và nói cho người dùng biết đang ở bước nào.

#### Scenario: Tạo project mới
- **WHEN** người dùng chạy `/design` kèm một JD và chưa có project nào trùng slug
- **THEN** hệ thống tạo thư mục `projects/<slug>/` có `ledger.md` và bắt đầu bước Brief

#### Scenario: Tiếp tục project
- **WHEN** người dùng chạy `/design <slug>` với một project đã qua Gate B
- **THEN** hệ thống đọc ledger, báo bước hiện tại và tiếp tục từ bước chưa hoàn thành, không chạy lại các bước đã duyệt

#### Scenario: Project tạo theo quy trình cũ
- **WHEN** ledger của project có Gate A ở trạng thái "đã duyệt"
- **THEN** hệ thống coi brief đã được xác nhận và tiếp tục từ bước chưa hoàn thành, không yêu cầu duyệt lại brief

### Requirement: Ba cổng duyệt
Quy trình SHALL dừng chờ người dùng ở Gate B (sau Directions) trong mọi project. Gate A (sau Brief) chỉ dừng khi brief có giả định bị chấm rủi ro cao. Gate C (sau trang đầy đủ đầu tiên) chỉ dừng khi build scope có từ 2 trang trở lên. Hệ thống MUST NOT chuyển sang bước sau một cổng đang dừng khi cổng đó chưa được duyệt rõ ràng.

#### Scenario: Dừng ở cổng
- **WHEN** bước Directions hoàn thành
- **THEN** hệ thống trình gói Gate B, ghi Gate B là "đang chờ" trong ledger và không bắt đầu Content hay Build

#### Scenario: Im lặng không phải là duyệt
- **WHEN** người dùng trả lời một câu khác mà không nói rõ duyệt hay chọn direction nào
- **THEN** Gate B vẫn ở trạng thái "đang chờ"

#### Scenario: Brief không có rủi ro cao
- **WHEN** brief-reviewer chấm mọi giả định ở mức thấp hoặc trung bình và `verify:brief` pass
- **THEN** ledger ghi Gate A là "tự duyệt" kèm đường dẫn bản review, và Research bắt đầu không cần người dùng

#### Scenario: Brief có giả định rủi ro cao
- **WHEN** brief-reviewer chấm một giả định ở mức cao, ví dụ chưa rõ job là landing page hay dashboard
- **THEN** hệ thống dừng ở Gate A, trình giả định đó kèm phương án, và chờ người dùng trả lời

#### Scenario: Build scope một trang
- **WHEN** build scope chỉ có một trang và trang đó đã qua Critique
- **THEN** hệ thống không dừng ở Gate C mà chuyển sang Hand-off, và lần xem bàn giao là lần duyệt trang đó

### Requirement: Output ở cổng gửi được cho khách
Những gì trình ra ở mỗi cổng MUST đủ để gửi thẳng cho khách: viết bằng ngôn ngữ của khách, không chứa ghi chú nội bộ, đường dẫn máy hay lập luận của agent.

#### Scenario: Gói Gate B
- **WHEN** Gate B được trình
- **THEN** gói gồm đúng 6 phần theo thứ tự: brief tóm tắt tối đa 5 dòng; bảng giả định agent đã tự quyết kèm lý do và mức rủi ro; danh sách trang trong scope theo mức ưu tiên; 3 direction có ảnh 1440 và 375 cùng trang so sánh; câu hỏi cho khách (không chặn quy trình); và câu trả lời cần có ("chọn A/B/C" kèm giả định nào cần sửa), tách riêng khỏi ghi chú nội bộ

#### Scenario: Gói Gate A
- **WHEN** Gate A dừng vì giả định rủi ro cao
- **THEN** gói chỉ gồm giả định rủi ro cao, vì sao nó ảnh hưởng thiết kế, và các phương án để chọn, tách riêng khỏi ghi chú nội bộ

## ADDED Requirements

### Requirement: Duyệt giả định ở Gate B
Lời duyệt Gate B MUST được coi là xác nhận cả brief tóm tắt và các giả định trong gói, trừ những giả định người dùng nêu tên để sửa. Giả định bị sửa MUST được ghi vào ledger và brief được cập nhật trước khi Content bắt đầu.

#### Scenario: Chọn direction và sửa một giả định
- **WHEN** người dùng trả lời "chọn B, nhưng A3 sai: khách bán sỉ chứ không bán lẻ"
- **THEN** ledger ghi Gate B đã duyệt với direction B, ghi A3 bị sửa, brief được cập nhật, và hệ thống báo những output nào bị ảnh hưởng trước khi đi tiếp
