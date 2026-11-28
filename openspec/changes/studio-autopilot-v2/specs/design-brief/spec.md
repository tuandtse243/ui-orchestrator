# Spec Delta

## ADDED Requirements

### Requirement: Review brief độc lập
Sau khi viết brief, hệ thống MUST cho một reviewer chạy trong context riêng đối chiếu brief với đầu vào gốc. Reviewer chỉ nhận đầu vào và brief, không nhận lịch sử hội thoại hay lập luận của bên viết. Kết quả MUST được lưu thành bản review của project.

#### Scenario: Brief thêm scope không có trong đầu vào
- **WHEN** brief có một trang "Blog" mà JD không nhắc tới và không có giả định nào giải thích
- **THEN** bản review ghi lỗi "scope không có nguồn" cho trang đó và brief phải được sửa trước khi Research bắt đầu

### Requirement: Chấm rủi ro từng giả định
Mỗi giả định trong brief MUST được reviewer chấm một mức rủi ro: thấp, trung bình hoặc cao. Mức cao chỉ dành cho giả định mà nếu sai sẽ đổi scope trang hoặc loại sản phẩm.

#### Scenario: Giả định về màu thương hiệu
- **WHEN** brief giả định khách chưa có màu thương hiệu
- **THEN** giả định được chấm thấp hoặc trung bình và không làm quy trình dừng

#### Scenario: Giả định về loại sản phẩm
- **WHEN** JD không rõ cần trang marketing hay ứng dụng quản trị và brief đã tự chọn một
- **THEN** giả định được chấm cao

### Requirement: Kiểm tra máy của brief
Brief MUST qua một kiểm tra tự động trước khi được coi là xong: đủ các mục bắt buộc, mỗi yêu cầu có nguồn (đầu vào hoặc một giả định), và mỗi trang P0/P1 có hành động chính hoặc một câu hỏi.

#### Scenario: Yêu cầu không có nguồn
- **WHEN** một dòng trong bảng yêu cầu không ghi nguồn
- **THEN** kiểm tra báo fail và chỉ ra dòng đó
