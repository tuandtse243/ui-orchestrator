# design-benchmark Specification

## Purpose

Chứng minh bằng đối chứng rằng hệ thống tạo ra thiết kế tốt hơn Claude chưa có skill, và phát hiện khi một thay đổi skill làm chất lượng đi xuống.

## Requirements

### Requirement: Bộ brief benchmark
Hệ thống MUST có bộ brief benchmark cố định gồm ít nhất một JD Upwork thật cho mỗi loại: landing/marketing, e-commerce, dashboard. Thông tin nhận dạng khách MUST được ẩn danh hóa trước khi lưu.

#### Scenario: Brief e-commerce
- **WHEN** bộ benchmark được dùng
- **THEN** brief e-commerce có phạm vi trang chủ và trang chi tiết sản phẩm, không chứa tên khách hay thông tin liên hệ thật

### Requirement: Baseline
Trước khi so sánh, mỗi brief MUST có output baseline do Claude chưa có skill tạo từ cùng brief, được chụp ở cùng viewport và lưu cố định.

#### Scenario: Chạy baseline
- **WHEN** baseline cho brief landing được tạo
- **THEN** ảnh chụp 1440, 768, 375px được lưu kèm phiên bản model và ngày chạy

### Requirement: So sánh mù
Đánh giá chính MUST là so sánh mù: người dùng xem hai bộ ảnh được gắn nhãn ngẫu nhiên và chọn bộ tốt hơn kèm lý do. Kết quả MUST chỉ được giải mã sau khi chọn.

#### Scenario: Ẩn nguồn
- **WHEN** người dùng so sánh output có skill với baseline
- **THEN** hai bộ ảnh được gắn nhãn X và Y theo thứ tự ngẫu nhiên, không lộ bộ nào là baseline

### Requirement: Chỉ số vận hành
Mỗi lần chạy benchmark MUST ghi: thời gian từ đầu vào đến Gate B, số vòng critique, kết quả gate, và lượng token hoặc chi phí ước tính.

#### Scenario: Báo cáo một lần chạy
- **WHEN** một lần chạy benchmark hoàn tất
- **THEN** báo cáo có đủ bốn chỉ số và so với lần chạy trước của cùng brief

### Requirement: Kiểm tra regression khi đổi skill
Khi một skill, track pack hoặc profile rubric thay đổi, bộ benchmark liên quan MUST được chạy lại với cùng brief và cùng viewport, và kết quả MUST được so với phiên bản trước.

#### Scenario: Sửa skill direction
- **WHEN** `design-direction` được sửa
- **THEN** cả ba brief được chạy lại đến Gate B và người dùng so mù với phiên bản trước
