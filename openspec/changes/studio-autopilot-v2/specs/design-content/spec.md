# Spec Delta

## MODIFIED Requirements

### Requirement: Không bịa bằng chứng
Hệ thống MUST NOT trình bất kỳ testimonial, logo khách hàng, số liệu, giải thưởng hay tuyên bố sản phẩm nào không có trong đầu vào như là thông tin thật. Chỗ cần bằng chứng mà chưa có SHALL được điền nội dung mẫu khớp domain, và mỗi giá trị mẫu MUST có nhãn "Mẫu" (hoặc "Sample" theo ngôn ngữ site) hiển thị trên site, được đánh dấu trong code, và được ghi vào bảng giá trị mẫu cần thay của project.

#### Scenario: Thiếu testimonial
- **WHEN** bố cục có section testimonial nhưng brief không có testimonial nào
- **THEN** section hiển thị testimonial mẫu khớp domain có nhãn "Mẫu", giá trị đó nằm trong bảng giá trị mẫu cần thay, và câu hỏi xin testimonial thật được thêm vào ledger

#### Scenario: Số liệu mẫu
- **WHEN** hero cần một con số chứng minh mà đầu vào không có
- **THEN** con số mẫu hiển thị kèm nhãn "Mẫu" và không có giá trị mẫu nào thiếu nhãn trên trang

## ADDED Requirements

### Requirement: Câu chữ chính sách luôn là placeholder
Câu chữ về chính sách, cảnh báo y tế hoặc gần y tế, quyền riêng tư, điều khoản, đổi trả, bảo hành và tuân thủ MUST lấy nguyên văn từ khách. Khi chưa có, hệ thống MUST hiện placeholder ghi rõ cần khách cung cấp và MUST NOT sinh nội dung mẫu cho các mục này.

#### Scenario: Thiếu chính sách đổi trả
- **WHEN** trang sản phẩm cần chính sách đổi trả và đầu vào không có
- **THEN** trang hiện placeholder "[Cần văn bản từ khách: chính sách đổi trả]" chứ không hiện một chính sách mẫu

### Requirement: Audit content độc lập
Trước khi Build bắt đầu, content MUST qua một audit chạy trong context riêng: mọi con số, tên riêng và trích dẫn MUST truy được về đầu vào, hoặc là giá trị mẫu có nhãn, hoặc là placeholder.

#### Scenario: Con số không nhãn
- **WHEN** content có "Hơn 500 phòng khám tin dùng" mà đầu vào không có con số này và không có nhãn mẫu
- **THEN** audit báo fail và chỉ ra câu đó

### Requirement: Bản nháp content trước Gate B
Hệ thống SHALL soạn bản nháp content (cấu trúc section, copy không phụ thuộc giọng văn, microcopy form, trạng thái rỗng/lỗi) song song với bước Directions. Sau khi Gate B được duyệt, bản nháp MUST được chỉnh theo giọng văn của direction đã chọn trước khi dùng để build.

#### Scenario: Chỉnh giọng sau Gate B
- **WHEN** người dùng chọn direction có giọng văn trang trọng
- **THEN** bản content cuối dùng giọng trang trọng, và không còn câu nào của bản nháp chưa qua bước chỉnh giọng
