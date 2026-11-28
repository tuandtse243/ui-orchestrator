# design-critique Specification

## Purpose

Đánh giá thiết kế bằng bằng chứng hình ảnh và đo lường tự động, qua một critic độc lập, rồi lặp sửa có điều kiện dừng thay vì để model tự khen sản phẩm của mình.

## Requirements

### Requirement: Chụp ảnh có hệ thống
Mỗi vòng critique MUST chụp: full-page ở 1440, 768 và 375px; từng section riêng; trạng thái hover và focus của tương tác chính; và mọi trạng thái ứng dụng trong brief. Ảnh MUST lưu theo vòng tại `qa/iter-NN/`.

#### Scenario: Vòng thứ hai
- **WHEN** vòng critique thứ 2 chạy
- **THEN** ảnh được lưu ở `qa/iter-02/` và ảnh vòng 1 vẫn được giữ

### Requirement: Gate tự động
Các gate sau MUST được đo bằng tool và cho kết quả pass/fail: contrast WCAG AA, focus nhìn thấy được, không tràn ngang ở 375px, tôn trọng reduced-motion, không có vi phạm axe mức serious trở lên, và Lighthouse performance trong ngân sách. Gate trượt MUST NOT được bù bằng điểm ở tiêu chí khác.

#### Scenario: Contrast trượt
- **WHEN** một nút có contrast 3.1:1 trên nền
- **THEN** gate contrast trượt và vòng hiện tại không thể được coi là đạt

### Requirement: Critic độc lập
Đánh giá thẩm mỹ và UX MUST do một critic chạy trong context riêng. Critic chỉ nhận ảnh chụp, kết quả gate, brief, direction đã duyệt và profile rubric, không nhận lập luận của bên tạo.

#### Scenario: Đầu vào của critic
- **WHEN** critic được gọi
- **THEN** đầu vào không chứa lịch sử hội thoại hay ghi chú lý giải của bước Build

### Requirement: Phát hiện có bằng chứng
Mỗi issue critic nêu MUST có: vị trí (trang, section, viewport), ảnh chụp liên quan, mức độ (cao/trung bình/thấp), tiêu chí rubric liên quan và cách sửa cụ thể.

#### Scenario: Issue không có bằng chứng
- **WHEN** critic viết "hierarchy chưa tốt" mà không chỉ vị trí và ảnh
- **THEN** issue đó không được đưa vào danh sách sửa

### Requirement: So cặp thay vì điểm tuyệt đối
Critic MUST so sánh bản hiện tại với bản vòng trước (và với baseline khi chạy benchmark) và nói bản nào tốt hơn theo từng tiêu chí của profile rubric, kèm lý do. Hệ thống MUST NOT dùng điểm tuyệt đối để quyết định dừng.

#### Scenario: Bản mới kém hơn
- **WHEN** critic đánh giá bản vòng 3 kém hơn vòng 2 về typography
- **THEN** thay đổi typography gây ra điều đó bị hoàn tác hoặc báo cho người dùng

### Requirement: Lăng kính anti-slop
Critic MUST kiểm tra theo câu hỏi "lựa chọn này có lý do và có thuộc riêng về ngành này không", dựa trên anti-pattern library, thay vì cấm một style cụ thể.

#### Scenario: Gradient có lý do
- **WHEN** trang dùng gradient lấy từ màu bao bì sản phẩm đã ghi trong direction
- **THEN** critic không đánh dấu gradient đó là slop

### Requirement: Điều kiện dừng
Vòng lặp MUST dừng khi mọi gate pass, không còn issue mức cao, và bản mới thắng hoặc ngang bản trước khi so cặp. Sau tối đa 3 vòng chưa đạt, hệ thống MUST dừng và báo người dùng kèm ảnh và danh sách issue còn lại, không tự hạ tiêu chuẩn.

#### Scenario: Hết 3 vòng
- **WHEN** sau vòng 3 vẫn còn một issue mức cao
- **THEN** hệ thống dừng và trình issue đó cho người dùng quyết định
