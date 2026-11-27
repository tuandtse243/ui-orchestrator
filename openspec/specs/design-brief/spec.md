# design-brief Specification

## Purpose

Biến đầu vào chưa có cấu trúc của khách (JD, PRD, site cũ, screenshot) thành một brief có thể duyệt, gồm phân tích business, user, UX và phân loại điều khiển các bước sau.

## Requirements

### Requirement: Nhận nhiều dạng đầu vào
Bước Brief SHALL nhận ít nhất: văn bản tự do, JD Upwork, PRD, URL site hiện có, và ảnh chụp màn hình. Với URL, hệ thống MUST chụp site và ghi lại những gì quan sát được.

#### Scenario: Đầu vào là JD ngắn
- **WHEN** người dùng chỉ đưa một JD Upwork 5 dòng
- **THEN** hệ thống tạo brief, đánh dấu rõ các giả định, và đưa phần thiếu thành câu hỏi gửi khách

#### Scenario: Đầu vào là site cũ
- **WHEN** người dùng đưa URL site cần redesign
- **THEN** brief có phần "hiện trạng" dựa trên ảnh chụp, tách bạch điều quan sát và điều suy luận

### Requirement: Nội dung bắt buộc của brief
`brief.md` MUST có: mục tiêu business, user và việc họ cần làm, yêu cầu phân mức must/should/nice, ràng buộc, sitemap và page inventory có mức ưu tiên, hành động chính của từng trang, giả định, và câu hỏi gửi khách.

#### Scenario: Trang thiếu hành động chính
- **WHEN** một trang trong inventory chưa xác định được hành động chính
- **THEN** trang đó xuất hiện trong danh sách câu hỏi gửi khách

### Requirement: Không hỏi điều đã có
Câu hỏi gửi khách MUST NOT hỏi lại thông tin đã có trong đầu vào. Mỗi câu hỏi MUST nói vì sao nó ảnh hưởng đến thiết kế.

#### Scenario: Thông tin đã có
- **WHEN** JD đã nêu đối tượng là chủ phòng khám nha khoa
- **THEN** danh sách câu hỏi không hỏi về đối tượng khách hàng

### Requirement: Phân loại và hai núm vận hành
Brief MUST ghi phân loại theo 4 chiều (business type, design style, experience, architecture), và MUST xác định Expression (thấp/trung bình/cao) và Density (thưa/vừa/dày) kèm lý do. Hai núm này chọn profile rubric và track pack.

#### Scenario: Dashboard
- **WHEN** brief là một admin dashboard quản lý đơn hàng
- **THEN** brief ghi Expression thấp, Density dày, và chọn profile rubric "dashboard" cùng track pack dashboard

### Requirement: Phân biệt site marketing và ứng dụng
Với ứng dụng hoặc e-commerce có luồng giao dịch, brief MUST liệt kê các trạng thái cần thiết kế (loading, empty, error, success, disabled) cho các màn hình chính.

#### Scenario: Màn hình bảng dữ liệu
- **WHEN** inventory có màn hình danh sách đơn hàng
- **THEN** brief liệt kê trạng thái empty, loading, error và trạng thái có rất nhiều dòng cho màn hình đó
