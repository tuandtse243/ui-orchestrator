# design-knowledge Specification

## Purpose

Quản lý kiến thức thiết kế dùng lại được giữa các project (track packs, profile rubric, anti-pattern) mà không để quyết định riêng của một khách thành quy luật chung.

## Requirements

### Requirement: Track pack nạp theo phân loại
Hệ thống SHALL có track pack cho landing/marketing, e-commerce và dashboard. Track pack MUST được nạp khi phân loại trong brief khớp và MUST NOT được nạp khi không khớp.

#### Scenario: Project landing
- **WHEN** brief được phân loại là marketing landing page
- **THEN** chỉ track pack landing được nạp, pack dashboard thì không

### Requirement: Nội dung track pack
Mỗi track pack MUST có: pattern đáng tin cậy cho loại site đó, checklist UX bắt buộc, trạng thái và viewport critic phải chụp thêm, và cliché thường gặp của loại site đó.

#### Scenario: Pack dashboard
- **WHEN** track pack dashboard được nạp
- **THEN** critic chụp thêm bảng dữ liệu ở trạng thái rỗng, đang tải, lỗi và nhiều dòng

### Requirement: Profile rubric
Hệ thống MUST có profile rubric cho từng loại site, xác định trọng số của các tiêu chí critique. Profile MUST được chọn từ Expression và Density trong brief, và lựa chọn đó MUST được ghi vào ledger.

#### Scenario: Profile e-commerce
- **WHEN** brief có Expression trung bình và Density vừa
- **THEN** profile e-commerce được dùng, UX & usability có trọng số cao nhất

### Requirement: Anti-pattern library
Hệ thống MUST có anti-pattern library. Mỗi mục ghi dấu hiệu nhận biết, vì sao có hại, và khi nào nó KHÔNG phải là lỗi.

#### Scenario: Mục có ngoại lệ
- **WHEN** một mục anti-pattern về glassmorphism được thêm
- **THEN** mục đó có phần ngoại lệ mô tả bối cảnh mà glassmorphism là lựa chọn có chủ đích

### Requirement: Promote có kiểm soát
Kiến thức global MUST bắt đầu rỗng ngoài track pack, profile và anti-pattern ban đầu. Cuối mỗi project, hệ thống đề xuất tối đa 3 lesson. Một lesson MUST chỉ được promote khi đã xuất hiện ở ít nhất 2 project và được người dùng duyệt.

#### Scenario: Lesson mới lần đầu
- **WHEN** một lesson chỉ xuất hiện ở một project
- **THEN** lesson đó được lưu là ứng viên, không được đưa vào kiến thức global

### Requirement: Cách ly dữ liệu khách
Kiến thức global MUST NOT chứa tên khách, asset, copy, palette hay logotype riêng của một khách. Dữ liệu của project này MUST NOT được đọc khi làm project khác.

#### Scenario: Promote lesson có tên brand
- **WHEN** một lesson ứng viên nhắc tên brand của khách
- **THEN** lesson được ẩn danh hóa trước khi trình người dùng duyệt
