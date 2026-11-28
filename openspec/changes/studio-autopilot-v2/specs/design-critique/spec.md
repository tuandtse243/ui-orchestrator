# Spec Delta

## ADDED Requirements

### Requirement: Critique các trang song song
Khi nhiều trang đã được build, critique của các trang SHALL chạy song song, mỗi trang một critic với đầu vào riêng của trang đó. Các vòng của cùng một trang MUST chạy lần lượt. Ảnh chụp và kết quả gate MUST lưu tách theo trang để critic của trang này không nhận ảnh của trang khác.

#### Scenario: Hai trang critique cùng lúc
- **WHEN** trang pricing và trang contact cùng đã build xong
- **THEN** hai critic chạy cùng lúc, mỗi critic chỉ nhận ảnh và kết quả gate của trang mình, và mỗi trang có giới hạn 3 vòng riêng

### Requirement: Một bản build cho critique song song
Khi critique nhiều trang song song, hệ thống MUST dùng một bản build và một server chung để chụp ảnh và chạy gate cho mọi trang, thay vì mỗi trang một server.

#### Scenario: Chạy gate cho ba trang
- **WHEN** ba trang cần chụp ảnh và chạy gate trong cùng một vòng
- **THEN** cả ba trang được chụp và kiểm tra trên cùng một server đang chạy

### Requirement: Kết quả test được tóm tắt thành việc cần sửa
Sau khi chạy gate, kết quả MUST được tóm tắt thành danh sách lỗi có thể sửa (trang, viewport, gate, phần tử, cách sửa) trước khi giao cho agent sửa. Bản tóm tắt MUST NOT đổi kết quả pass/fail của gate.

#### Scenario: Gate contrast fail
- **WHEN** gate contrast báo 2 phần tử fail ở 375
- **THEN** danh sách sửa có 2 mục, mỗi mục ghi trang, viewport 375, phần tử và tỉ lệ contrast đo được
