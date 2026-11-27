# design-research Specification

## Purpose

Thu thập và phân tích một số ít reference chất lượng cao, có bằng chứng ảnh chụp, để làm nguyên liệu cho direction mà không sao chép thiết kế của người khác.

## Requirements

### Requirement: Kế hoạch research theo nhiều góc
Trước khi tìm, hệ thống MUST lập kế hoạch có ít nhất các góc: cùng ngành, ngành lân cận, typography, layout, UX pattern của loại trang chính, và ít nhất một góc ngoài ngành.

#### Scenario: Kế hoạch cho e-commerce
- **WHEN** brief là cửa hàng skincare
- **THEN** kế hoạch có góc về trang chi tiết sản phẩm và ít nhất một góc ngoài ngành mỹ phẩm

### Requirement: Ba tầng truy cập
Research SHALL dùng tầng 1 (nguồn công khai, chụp site gốc, reference người dùng đưa) mặc định. Tầng 2 (browser đã đăng nhập của người dùng) MUST chỉ dùng khi ledger của project bật cờ cho phép. Hệ thống MUST NOT vượt login, paywall hay cơ chế chống bot.

#### Scenario: Tầng 2 chưa bật
- **WHEN** cần UX pattern từ một nguồn yêu cầu đăng nhập và cờ tầng 2 đang tắt
- **THEN** hệ thống bỏ qua nguồn đó, ghi giới hạn vào source log và đề xuất người dùng bật nếu cần

#### Scenario: Bị chặn
- **WHEN** một trang trả về captcha hoặc chặn truy cập tự động
- **THEN** hệ thống ghi nguồn là không truy cập được và không thử cách vượt qua

### Requirement: Reference card có bằng chứng
Mỗi reference MUST có card ghi: URL, thời điểm chụp, đường dẫn ảnh chụp, tag phân loại, `observed` (chỉ điều thấy trong ảnh), `inferred` (suy luận kèm mức tin cậy), `borrow` (nguyên tắc sẽ học), `do_not_copy` (yếu tố thuộc riêng thương hiệu đó), và `not_for`.

#### Scenario: Không có ảnh chụp
- **WHEN** không chụp được trang của một reference
- **THEN** card ghi rõ không có ảnh và phần `observed` để trống

### Requirement: Ngân sách research
Mỗi project MUST giữ tối đa 12 reference card, trong đó ít nhất 3 card từ ngoài ngành. Phải loại bỏ reference trùng hoặc kém liên quan trước khi tổng hợp.

#### Scenario: Thu được quá nhiều
- **WHEN** giai đoạn tìm kiếm trả về 40 ứng viên
- **THEN** chỉ 12 ứng viên tốt nhất được làm card, có ghi lý do chọn

### Requirement: Báo cáo tổng hợp
Research MUST kết thúc bằng `synthesis.md` gồm: pattern lặp lại, cliché của ngành cần tránh, và cơ hội khác biệt. Mỗi điểm MUST trỏ về các card làm bằng chứng.

#### Scenario: Cliché ngành
- **WHEN** 5/8 reference cùng ngành dùng hero căn giữa trên ảnh full màn hình
- **THEN** synthesis ghi đây là cliché của ngành và trỏ về 5 card đó

### Requirement: Không lưu asset có bản quyền như của project
Ảnh chụp reference MUST chỉ dùng để phân tích và MUST NOT được dùng làm asset trong direction hay site.

#### Scenario: Ảnh sản phẩm trong reference
- **WHEN** direction cần ảnh minh họa
- **THEN** hệ thống không dùng ảnh nào lấy từ thư mục ảnh chụp reference
