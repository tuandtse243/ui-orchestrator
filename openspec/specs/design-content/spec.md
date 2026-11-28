# design-content Specification

## Purpose

Tạo nội dung chữ và kế hoạch hình ảnh thật cho site, vì copy chung chung và ảnh không phù hợp là nguồn slop lớn nhất sau bố cục.

## Requirements

### Requirement: Copy deck theo trang
Bước Content MUST tạo `content.md` có copy cho mọi section của các trang trong phạm vi build: headline, đoạn mô tả, nhãn CTA, microcopy cho form và các trạng thái lỗi/trống.

#### Scenario: Trạng thái trống
- **WHEN** trang có danh sách có thể rỗng
- **THEN** content.md có câu cho trạng thái trống, nói người dùng làm gì tiếp theo

### Requirement: Copy cụ thể theo sản phẩm
Headline và mô tả MUST nói đúng điều sản phẩm làm cho đúng đối tượng trong brief. Copy MUST NOT dùng câu áp được cho mọi sản phẩm.

#### Scenario: Câu chung chung
- **WHEN** bản nháp có headline "Unlock your full potential"
- **THEN** critic đánh dấu đây là copy chung chung và yêu cầu viết lại cụ thể

### Requirement: Không bịa bằng chứng
Hệ thống MUST NOT tạo testimonial, logo khách hàng, số liệu, giải thưởng hay tuyên bố sản phẩm không có trong đầu vào. Chỗ cần bằng chứng mà chưa có MUST hiện placeholder ghi rõ cần khách cung cấp.

#### Scenario: Thiếu testimonial
- **WHEN** bố cục có section testimonial nhưng brief không có testimonial nào
- **THEN** section hiển thị placeholder "Cần testimonial từ khách" và câu hỏi được thêm vào ledger

### Requirement: Image plan
Content MUST có image plan liệt kê từng vị trí ảnh: mục đích, tỉ lệ, crop, art direction, và nguồn dự kiến (khách cung cấp, ảnh AI-gen, hoặc giữ placeholder).

#### Scenario: Ảnh AI-gen
- **WHEN** một key visual được lên kế hoạch tạo bằng AI
- **THEN** image plan ghi rõ ảnh là minh họa và không được trình bày như ảnh sản phẩm thật

### Requirement: Ngôn ngữ của site
Copy MUST viết bằng ngôn ngữ đích của site như trong brief và MUST giữ cùng giọng văn ở mọi trang.

#### Scenario: Site tiếng Anh, khách người Việt
- **WHEN** brief ghi site phục vụ thị trường Mỹ
- **THEN** content.md viết bằng tiếng Anh dù trao đổi với người dùng bằng tiếng Việt
