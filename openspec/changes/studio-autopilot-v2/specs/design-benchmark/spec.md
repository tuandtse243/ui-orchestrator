# Spec Delta

## MODIFIED Requirements

### Requirement: Kiểm tra regression khi đổi skill
Khi một skill, track pack, profile rubric, hoặc model gán cho một vai agent thay đổi, bộ benchmark liên quan MUST được chạy lại với cùng brief và cùng viewport, và kết quả MUST được so với phiên bản trước. Việc chuyển một vai sang model rẻ hơn MUST chỉ được giữ khi so mù không cho thấy chất lượng giảm.

#### Scenario: Sửa skill direction
- **WHEN** `design-direction` được sửa
- **THEN** cả ba brief được chạy lại đến Gate B và người dùng so mù với phiên bản trước

#### Scenario: Chuyển builder sang Sonnet
- **WHEN** vai direction builder và page builder chuyển từ Opus sang Sonnet
- **THEN** cả ba brief được chạy lại hết quy trình, người dùng so mù với lượt chạy Opus trước đó, và nếu người dùng chọn bản Opus ở đa số brief thì vai đó trở lại Opus

#### Scenario: Ghi chi phí theo model
- **WHEN** một lượt benchmark sau khi đổi model hoàn thành
- **THEN** bản ghi lượt chạy có thời gian, số vòng critique, kết quả gate và token ước tính theo từng model
