# Spec Delta

## MODIFIED Requirements

### Requirement: Bàn giao
Khi hoàn thành, site MUST có README hướng dẫn chạy, cấu trúc token và component, cùng báo cáo gate cuối cùng. Báo cáo bàn giao MUST mở đầu bằng bảng mọi giá trị mẫu còn trên site (vị trí, giá trị mẫu, nội dung cần khách cung cấp).

#### Scenario: Khách nhận code
- **WHEN** project được đánh dấu bàn giao
- **THEN** thư mục site có README và báo cáo gate mới nhất đều pass

#### Scenario: Còn giá trị mẫu khi bàn giao
- **WHEN** site còn hai testimonial mẫu và một con số mẫu lúc bàn giao
- **THEN** báo cáo bàn giao mở đầu bằng bảng liệt kê đủ ba giá trị đó, và số dòng trong bảng bằng số giá trị được đánh dấu mẫu trong code

## ADDED Requirements

### Requirement: Shared layer trước các trang
Trước khi build trang, hệ thống MUST xây phần dùng chung (token, layout, header/footer, component dùng chung) bằng một agent duy nhất. Sau khi phần này xong, nó MUST được coi là đã khoá với các agent build trang.

#### Scenario: Trang cần component chung mới
- **WHEN** một page-builder thấy cần thêm một component dùng chung
- **THEN** agent đó tạo component trong thư mục của trang mình hoặc báo lead, không sửa phần dùng chung đã khoá

### Requirement: Các trang còn lại build song song
Sau khi trang đầu tiên được duyệt (hoặc khi không cần Gate C), các trang còn lại trong build scope SHALL được build song song, mỗi trang một agent, và mỗi agent chỉ ghi vào thư mục route của trang mình.

#### Scenario: Ba trang còn lại
- **WHEN** Gate C được duyệt và còn 3 trang trong build scope
- **THEN** 3 page-builder chạy cùng lúc, mỗi agent một trang, và lead ghi kết quả từng trang vào ledger
