# design-build Specification

## Purpose

Dựng site chạy được, bàn giao cho khách, đúng với direction đã duyệt, nhất quán về token và component nhưng không lặp bố cục một cách máy móc.

## Requirements

### Requirement: Bắt đầu từ starter kit
Mỗi project SHALL được build từ starter kit chung của studio. Site build ra MUST chạy được bằng một lệnh dev và một lệnh build production không lỗi.

#### Scenario: Project mới
- **WHEN** Gate B được duyệt và bắt đầu Build
- **THEN** `projects/<slug>/site/` được tạo từ starter kit và chạy được trước khi thêm trang nào

### Requirement: Token từ direction đã duyệt
Build MUST dùng token set của direction đã duyệt làm nguồn duy nhất cho màu, font, thang chữ, khoảng cách, bo góc và motion. Component MUST NOT dùng giá trị màu hay cỡ chữ viết cứng ngoài token.

#### Scenario: Giá trị viết cứng
- **WHEN** một component có mã màu không thuộc token
- **THEN** kiểm tra consistency báo lỗi và chỉ ra vị trí

### Requirement: Bám direction
Hero và section đầu tiên của trang chính MUST giữ đúng bố cục, typography và palette của direction đã duyệt. Mọi khác biệt có chủ ý MUST được ghi vào ledger kèm lý do.

#### Scenario: So với direction
- **WHEN** critic so ảnh hero của bản build với ảnh direction đã duyệt
- **THEN** khác biệt không được ghi trong ledger bị báo là lỗi bám direction

### Requirement: Bố cục theo nội dung
Mỗi section MUST chọn composition theo mục đích và nội dung của nó. Cùng một composition MUST NOT lặp quá 2 lần trên một trang.

#### Scenario: Lặp lưới card
- **WHEN** trang chủ có 3 section liền nhau đều là lưới 3 card
- **THEN** kiểm tra composition báo lỗi lặp bố cục

### Requirement: Responsive và tương tác đầy đủ
Mọi trang MUST hoạt động ở 375px, 768px và 1440px không tràn ngang. Mọi phần tử tương tác MUST có trạng thái hover, focus nhìn thấy được, và disabled khi phù hợp. Motion MUST có phương án cho `prefers-reduced-motion`.

#### Scenario: Reduced motion
- **WHEN** hệ điều hành bật giảm chuyển động
- **THEN** animation trang trí bị tắt và nội dung vẫn hiển thị đầy đủ

### Requirement: Trạng thái ứng dụng
Với màn hình ứng dụng, build MUST hiện thực mọi trạng thái đã liệt kê trong brief và MUST có cách xem từng trạng thái mà không cần backend thật.

#### Scenario: Xem trạng thái lỗi
- **WHEN** critic cần chụp trạng thái lỗi của bảng đơn hàng
- **THEN** có thể mở trạng thái đó bằng dữ liệu giả hoặc tham số URL

### Requirement: Bàn giao
Khi hoàn thành, site MUST có README hướng dẫn chạy, cấu trúc token và component, cùng báo cáo gate cuối cùng.

#### Scenario: Khách nhận code
- **WHEN** project được đánh dấu bàn giao
- **THEN** thư mục site có README và báo cáo gate mới nhất đều pass
