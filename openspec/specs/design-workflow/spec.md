# design-workflow Specification

## Purpose

Điều phối một project thiết kế từ đầu vào của khách đến bàn giao: điểm vào duy nhất, trạng thái bền vững theo project, và các cổng duyệt của con người.

## Requirements

### Requirement: Điểm vào duy nhất
Hệ thống SHALL cung cấp lệnh `/design` để tạo project mới hoặc tiếp tục project đang có. Mỗi lần chạy, lệnh MUST đọc ledger của project, xác định bước tiếp theo, và nói cho người dùng biết đang ở bước nào.

#### Scenario: Tạo project mới
- **WHEN** người dùng chạy `/design` kèm một JD và chưa có project nào trùng slug
- **THEN** hệ thống tạo thư mục `projects/<slug>/` có `ledger.md` và bắt đầu bước Brief

#### Scenario: Tiếp tục project
- **WHEN** người dùng chạy `/design <slug>` với một project đã qua Gate A
- **THEN** hệ thống đọc ledger, báo bước hiện tại và tiếp tục từ bước chưa hoàn thành, không chạy lại các bước đã duyệt

### Requirement: Ledger là nguồn sự thật
Mỗi project MUST có một `ledger.md` ghi: bước hiện tại, phân loại, trạng thái từng cổng, direction đã duyệt, các quyết định đã chấp nhận và đã bác kèm lý do, cờ cho phép research tầng 2, và câu hỏi còn mở.

#### Scenario: Quyết định được ghi lại
- **WHEN** người dùng duyệt hoặc bác một phương án ở bất kỳ cổng nào
- **THEN** ledger ghi quyết định, thời điểm, lý do do người dùng đưa ra (nếu có) và phương án bị bác

#### Scenario: Phiên mới không mất context
- **WHEN** một phiên Claude mới bắt đầu làm project đã có ledger
- **THEN** hệ thống khôi phục đủ trạng thái từ ledger và các file trong project mà không cần người dùng nhắc lại

### Requirement: Ba cổng duyệt
Quy trình SHALL dừng chờ người dùng ở Gate A (sau Brief), Gate B (sau Directions) và Gate C (sau trang đầy đủ đầu tiên). Hệ thống MUST NOT chuyển sang bước sau một cổng khi cổng đó chưa được duyệt rõ ràng.

#### Scenario: Dừng ở cổng
- **WHEN** bước Directions hoàn thành
- **THEN** hệ thống trình 3 direction, ghi Gate B là "đang chờ" trong ledger và không bắt đầu Content hay Build

#### Scenario: Im lặng không phải là duyệt
- **WHEN** người dùng trả lời một câu khác mà không nói rõ duyệt hay chọn direction nào
- **THEN** Gate B vẫn ở trạng thái "đang chờ"

### Requirement: Output ở cổng gửi được cho khách
Những gì trình ra ở mỗi cổng MUST đủ để gửi thẳng cho khách: viết bằng ngôn ngữ của khách, không chứa ghi chú nội bộ, đường dẫn máy hay lập luận của agent.

#### Scenario: Gói Gate A
- **WHEN** Gate A được trình
- **THEN** có một bản tóm tắt brief và danh sách câu hỏi gửi khách, tách riêng khỏi ghi chú nội bộ

### Requirement: Không tự đổi quyết định đã duyệt
Agent và skill MUST NOT thay đổi direction, token hay phạm vi đã duyệt. Khi một vấn đề chỉ sửa được bằng cách đổi quyết định đã duyệt, hệ thống MUST báo xung đột cho người dùng và chờ quyết định.

#### Scenario: Xung đột với direction
- **WHEN** critic thấy màu accent đã duyệt không đạt contrast AA trên nền đã duyệt
- **THEN** hệ thống báo xung đột kèm phương án sửa và không tự đổi màu

### Requirement: Người dùng có thể ngắt và sửa
Người dùng SHALL có thể yêu cầu quay lại bất kỳ bước nào. Khi quay lại, hệ thống MUST đánh dấu các output phía sau bị ảnh hưởng là "cần làm lại" trong ledger.

#### Scenario: Đổi brief sau Gate B
- **WHEN** người dùng sửa đối tượng khách hàng mục tiêu sau khi đã duyệt Gate B
- **THEN** ledger đánh dấu Research, Directions và Gate B là cần xem lại, và hệ thống hỏi có làm lại không
