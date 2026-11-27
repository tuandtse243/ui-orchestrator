# Ledger · {{slug}}

> Nguồn sự thật của project (spec design-workflow "Ledger là nguồn sự thật"). Phiên mới khôi phục trạng thái chỉ từ file này và các file trong `projects/{{slug}}/`. Chỉ `/design` và các skill `design-*` ghi vào đây; mỗi lần ghi cập nhật `Cập nhật lần cuối`.
> Trạng thái cổng: `chưa tới` · `đang chờ` · `đã duyệt` · `cần làm lại`. Trạng thái bước: `chưa tới` · `đang làm` · `xong` · `cần làm lại` (Critique có thể `đang chờ` người dùng sau 3 vòng).

- Tạo lúc: {{YYYY-MM-DD HH:MM}}
- Cập nhật lần cuối: {{YYYY-MM-DD HH:MM}}
- Đầu vào gốc: {{JD dán vào / đường dẫn file / URL}} → lưu ở `input/`
- Ngôn ngữ trao đổi với khách: {{vi | en | …}} · Ngôn ngữ site: {{en | vi | …}}
- Phiên bản starter kit (`studio-starter/package.json` → `version`, ghi khi scaffold): {{—}}

## Bước hiện tại

`{{Brief | Gate A | Research | Directions | Gate B | Content | Build | Critique | Gate C | Bàn giao}}`

| # | Bước | Trạng thái | Output | Ghi chú |
|---|---|---|---|---|
| 1 | Brief | chưa tới | `brief.md`, `gate-a.md` | |
| 2 | Gate A | chưa tới | | |
| 3 | Research | chưa tới | `research/cards/`, `research/synthesis.md`, `research/source-log.md` | card: {{n}}/12 · ngoài ngành: {{k}} (≥3) |
| 4 | Directions | chưa tới | `directions/{a,b,c}/`, `directions/compare.html`, `gate-b.md` | |
| 5 | Gate B | chưa tới | | |
| 6 | Content | chưa tới | `content.md` | |
| 7 | Build | chưa tới | `site/` | trang đầu tiên (cho Gate C) |
| 8 | Critique | chưa tới | `qa/iter-NN/`, `qa/report.md` | xem bảng "Critique theo trang" |
| 9 | Gate C | chưa tới | `gate-c.md` | |
| 10 | Các trang còn lại (Build + Critique) | chưa tới | `site/` | xem bảng "Trang trong phạm vi build" |
| 11 | Bàn giao | chưa tới | `site/README.md`, `site/qa-report/gates.json` | |

## Phân loại

| Chiều | Giá trị | Lý do ngắn |
|---|---|---|
| Business type (`business_types` trong `rubric-profiles.yaml`) | {{saas_app \| internal_tool \| ecommerce \| marketing_landing \| saas_marketing \| service_business \| corporate \| portfolio \| editorial}} · ngành: {{…}} | |
| Design style | {{…}} | |
| Experience | {{…}} | |
| Architecture | {{…}} | |
| Expression | {{low \| medium \| high}} | |
| Density | {{sparse \| medium \| dense}} | |

- Profile rubric: `{{landing | ecommerce | dashboard | creative | editorial | corporate}}` (dòng `mapping` khớp: {{…}}; tie-break: {{không | lý do}})
- Track pack đã nạp: `{{design-knowledge/tracks/<track>.md | không có}}` — chỉ nạp khi `applies_when` chứa profile trên.

## Trạng thái cổng

| Cổng | Trạng thái | Trình lúc | Quyết định lúc | File trình khách |
|---|---|---|---|---|
| Gate A (brief) | chưa tới | | | `gate-a.md` |
| Gate B (direction) | chưa tới | | | `gate-b.md`, `directions/compare.html` |
| Gate C (trang đầy đủ đầu tiên) | chưa tới | | | `gate-c.md` |

Chỉ chuyển một cổng sang `đã duyệt` khi người dùng nói rõ duyệt (và với Gate B: nói rõ chọn direction nào hoặc trộn gì). Im lặng hoặc câu trả lời không liên quan → giữ `đang chờ`.

## Direction đã duyệt

- Direction: {{chưa có | a | b | c | m1 (bản trộn)}} — tên: {{…}}
- File: `directions/{{x}}/index.html`, `directions/{{x}}/direction.md`, ảnh: `directions/shots/{{x}}-index.html/{1440,375}/…`
- Token set: `<style id="tokens">` trong `directions/{{x}}/index.html` (đối chiếu bằng `npm run tokens:verify -- <file này>`)
- Phạm vi build: theo cột "Trong phạm vi build" của page inventory trong `brief.md` (đã qua Gate A, Gate B xác nhận lại) — không chép lại ở đây.

## Trang trong phạm vi build

Một dòng mỗi trang có "Trong phạm vi build = có" trong `brief.md`. `design-build` / `design-critique` cập nhật.

| Trang (route) | Ưu tiên | Build | Critique | Ghi chú |
|---|---|---|---|---|
| {{/}} | P0 | chưa tới | chưa tới | trang cho Gate C |

## Critique theo trang

Thư mục `qa/iter-NN/` đánh số **toàn cục** (tiếp tục qua các trang, không bao giờ ghi đè). Giới hạn 3 vòng tính **theo trang**; "vòng trước" = iter trước của **cùng trang**.

| Trang (route) | Số vòng (tối đa 3, trừ khi người dùng cho thêm) | Iter đầu | Iter cuối | Kết quả | Người dùng cho thêm vòng? |
|---|---|---|---|---|---|
| {{/}} | 0 | | | | không |

## Nhật ký quyết định

Mỗi quyết định ở cổng hoặc khi người dùng chốt/bác một phương án. Không xóa dòng cũ; quyết định bị thay thế thì thêm dòng mới trỏ về dòng cũ.

| # | Thời điểm | Bước/Cổng | Quyết định | Chấp nhận / Bác | Phương án bị bác | Lý do (lời người dùng, nếu có) |
|---|---|---|---|---|---|---|
| D1 | | | | | | |

## Research tầng 2

- Cờ cho phép tầng 2 (browser đã đăng nhập): **tắt**
- Bật lúc / bởi: {{—}} · Nguồn được phép: {{—}}
- Chỉ người dùng được bật cờ này. Quy tắc dùng: `design-knowledge/research-sources.md` mục 3.

## Câu hỏi còn mở

Câu hỏi gửi khách (từ brief, content…) và câu hỏi cho người dùng. Đóng câu hỏi bằng cách ghi câu trả lời và thời điểm, không xóa.

| # | Câu hỏi | Vì sao ảnh hưởng thiết kế | Nguồn (bước) | Hỏi ai | Trạng thái | Trả lời |
|---|---|---|---|---|---|---|
| Q1 | | | | khách | mở | |

## Cần làm lại

Ghi khi người dùng quay lại một bước (spec design-workflow "Người dùng có thể ngắt và sửa"). Mỗi output phía sau bị ảnh hưởng một dòng; xóa đánh dấu chỉ khi đã làm lại hoặc người dùng nói giữ nguyên.

| Output / bước | Lý do | Đánh dấu lúc | Người dùng đã trả lời làm lại? |
|---|---|---|---|
| | | | |

## Khác biệt có chủ ý so với direction

Mọi chỗ bản build khác direction đã duyệt ở hero và section đầu (bố cục, typography, palette) — spec design-build "Bám direction". Khác biệt không có ở đây bị critic báo là lỗi bám direction.

| # | Vị trí (trang · section · viewport) | Khác thế nào | Lý do | Người dùng đã biết? |
|---|---|---|---|---|
| | | | | |

## Xung đột với quyết định đã duyệt

Vấn đề chỉ sửa được bằng cách đổi direction, token hoặc phạm vi đã duyệt. Không tự đổi; chờ người dùng.

| # | Vấn đề | Bằng chứng | Phương án đề xuất | Trạng thái |
|---|---|---|---|---|
| | | | | |

## Bài học đã đề xuất

Điền ở bước Bàn giao (`/design` mục 5b); ghi số hiệu P của project này (P kế tiếp = số P lớn nhất trong `candidates.md` + 1, giữ nguyên khi chạy lại): ID các dòng trong `design-knowledge/lessons/candidates.md` đã thêm/tăng count (tối đa 3). Chỉ ghi ID và một dòng tóm tắt đã ẩn danh; không chép tên khách.

| ID | Tóm tắt (ẩn danh) | Thêm mới / tăng count |
|---|---|---|
| | | |

## Chỉ số benchmark

| Chỉ số | Giá trị |
|---|---|
| Bắt đầu (nhận đầu vào) | {{YYYY-MM-DD HH:MM}} |
| Trình Gate B lúc | |
| Thời gian đầu vào → Gate B | |
| Số vòng critique | 0 |
| Kết quả gate cuối (`qa/iter-NN/gates.json`) | |
| Token / chi phí ước tính đến Gate B | |
| Trình Gate C lúc | |
| Token / chi phí ước tính đến Gate C | |
| Số lần trình mỗi cổng (A / B / C) | 0 / 0 / 0 |
