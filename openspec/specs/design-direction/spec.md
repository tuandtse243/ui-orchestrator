# design-direction Specification

## Purpose

Tổng hợp research thành ba hướng visual khác biệt rõ, được render thành trang thật để người dùng và khách chọn bằng mắt ở Gate B.

## Requirements

### Requirement: Ba direction được render
Bước Directions SHALL tạo đúng 3 direction. Mỗi direction MUST là một trang HTML tự chứa, mở được trong browser, gồm hero và ít nhất một section nội dung chính của trang ưu tiên cao nhất, với font, màu và motion thật.

#### Scenario: Trình Gate B
- **WHEN** bước Directions hoàn thành
- **THEN** có 3 file HTML và ảnh chụp mỗi file ở desktop và mobile, đặt cạnh nhau để so sánh

### Requirement: Khác biệt thật sự
Ba direction MUST khác nhau ở ít nhất hai trong các trục: typography, palette, composition, mức độ motion. Hệ thống MUST NOT trình ba biến thể chỉ khác màu.

#### Scenario: Hai direction quá giống
- **WHEN** critic thấy hai direction dùng cùng bố cục và cùng cặp font
- **THEN** một direction được làm lại trước khi trình Gate B

### Requirement: Token set cho mỗi direction
Mỗi direction MUST đi kèm token set (màu, font, thang chữ, khoảng cách, bo góc, motion) theo định dạng mà starter kit nhận trực tiếp được.

#### Scenario: Port sau khi duyệt
- **WHEN** direction B được duyệt
- **THEN** token set của B được dùng nguyên vẹn làm đầu vào cho bước Build

### Requirement: Lý do truy vết được
Mỗi direction MUST có mô tả ngắn: tên, lời biện luận, cảm xúc mục tiêu, điểm mạnh, điểm yếu, rủi ro, độ phức tạp triển khai. Mỗi quyết định chính MUST trỏ về brief, reference card hoặc nguyên tắc.

#### Scenario: Nguồn gốc typography
- **WHEN** direction dùng serif cỡ lớn cho headline
- **THEN** phần biện luận trỏ về brief hoặc card research làm căn cứ

### Requirement: Ảnh trong direction
Direction MUST dùng placeholder có art direction (đúng tỉ lệ, crop, tông màu, mô tả ảnh cần có) thay cho ảnh stock ngẫu nhiên. Nội dung chữ MUST lấy từ brief, không dùng lorem ipsum.

#### Scenario: Chưa có ảnh sản phẩm
- **WHEN** khách chưa cung cấp ảnh
- **THEN** direction hiển thị khung ảnh có chú thích mô tả ảnh dự kiến

### Requirement: Chọn hoặc trộn
Ở Gate B, người dùng SHALL có thể chọn một direction hoặc yêu cầu trộn các yếu tố cụ thể. Khi trộn, hệ thống MUST render lại bản trộn và trình lại Gate B.

#### Scenario: Trộn hai direction
- **WHEN** người dùng chọn "typography của A, palette của C"
- **THEN** hệ thống tạo direction mới, render và chờ duyệt lại
