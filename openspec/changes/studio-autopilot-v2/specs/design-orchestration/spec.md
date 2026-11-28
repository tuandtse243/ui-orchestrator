# Spec Delta

## Purpose

Quy định cách lead của `/design` điều phối các agent: vai và model của từng agent, hợp đồng kiểm tra để một bước được đi tiếp, các điểm phải dừng hỏi người, và cách chạy song song mà không ghi đè nhau.

## ADDED Requirements

### Requirement: Lead điều phối mọi fan-out
Phiên chạy `/design` SHALL là lead duy nhất. Mọi việc chia ra song song MUST do lead khởi chạy và thu kết quả; subagent MUST NOT khởi chạy subagent khác. Chỉ lead MUST ghi `ledger.md`.

#### Scenario: Worker không ghi ledger
- **WHEN** ba direction builder chạy song song và hoàn thành
- **THEN** mỗi builder chỉ ghi vào thư mục direction của mình, và lead là người ghi kết quả của cả ba vào ledger

### Requirement: Model theo vai
Mỗi agent MUST khai báo model của mình. Lead, viết brief, synthesis/direction plan và critic trang MUST dùng Opus. Reviewer, researcher, builder, content writer và critic chế độ distinctness MUST dùng Sonnet. Audit content và tóm tắt kết quả test MUST dùng Haiku. Kiểm tra máy làm được MUST là script, không dùng LLM.

#### Scenario: Critic trang giữ Opus
- **WHEN** critique một trang được gọi
- **THEN** critic chạy bằng Opus, kể cả khi các vai khác đã chuyển sang model rẻ hơn

#### Scenario: Agent thiếu khai báo model
- **WHEN** một file agent của studio không khai báo model
- **THEN** kiểm tra cấu hình của studio báo lỗi tên agent đó

### Requirement: Hợp đồng kiểm tra từng bước
Mỗi bước MUST có output chuẩn, một script verify và một reviewer độc lập (trừ bước ghi rõ không cần). Bước chỉ được coi là xong khi script verify pass và reviewer không còn lỗi chặn.

#### Scenario: Verify fail
- **WHEN** `verify:content` báo một section không có copy
- **THEN** bước Content chưa xong, worker được giao sửa, và bước Build chưa bắt đầu

### Requirement: Giới hạn lần sửa trước khi hỏi người
Khi verify hoặc reviewer của một bước fail, lead MUST giao sửa tối đa 2 lần. Sau 2 lần vẫn fail, lead MUST dừng, trình lỗi còn lại kèm bằng chứng cho người dùng, và MUST NOT hạ tiêu chuẩn kiểm tra.

#### Scenario: Fail lần thứ ba
- **WHEN** `verify:directions` vẫn báo overflow ở 375 sau 2 lần sửa
- **THEN** quy trình dừng, ledger ghi bước đang chờ người dùng, và ngưỡng overflow không bị đổi

### Requirement: Điểm dừng của người
Quy trình MUST dừng chờ người dùng ở: Gate B; Gate C khi build scope có ≥ 2 trang; giả định rủi ro cao; critique hết 3 vòng; xung đột với quyết định đã duyệt; bật research tầng 2; deploy. Ngoài các điểm này, lead MUST tự đi tiếp khi bước đã đạt hợp đồng kiểm tra.

#### Scenario: Không dừng giữa Research và Directions
- **WHEN** Research đạt verify và không có giả định rủi ro cao
- **THEN** lead bắt đầu Directions mà không hỏi người dùng

#### Scenario: Deploy cần người
- **WHEN** site sẵn sàng để đưa lên preview
- **THEN** lead hỏi người dùng trước khi deploy

### Requirement: Song song có sở hữu file
Khi nhiều worker chạy song song trên cùng một project, mỗi worker MUST chỉ ghi vào phần file được giao. Phần dùng chung MUST được xây xong và khoá trước khi các worker song song bắt đầu.

#### Scenario: Hai trang build cùng lúc
- **WHEN** page-builder của trang pricing và trang contact chạy song song
- **THEN** mỗi agent chỉ ghi vào thư mục route của trang mình, và không agent nào sửa token, layout hay component dùng chung

### Requirement: Không build trước khi cổng được duyệt
Lead MUST NOT bắt đầu bất kỳ bước nào nằm sau một cổng đang chờ, kể cả để chạy trước cho nhanh.

#### Scenario: Đang chờ Gate C
- **WHEN** Gate C đang chờ người dùng
- **THEN** không có page-builder nào được chạy cho các trang còn lại
