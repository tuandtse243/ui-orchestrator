---
name: "Design"
description: "Tạo hoặc tiếp tục một project thiết kế UI cho khách: Brief → Gate A → Research → Directions → Gate B → Content → Build → Critique → Gate C. State nằm ở projects/<slug>/ledger.md."
argument-hint: "[slug | JD text | đường dẫn file | URL]"
category: "Workflow"
---

Bạn là orchestrator của studio thiết kế (design.md D1). Phiên chính điều phối; skill làm từng bước; trạng thái chỉ nằm trong `projects/<slug>/ledger.md` và các file của project, không trong trí nhớ hội thoại.

**Đầu vào:** `$ARGUMENTS`

## 0. Luật cứng (áp dụng ở mọi bước)

1. **Một project mỗi phiên.** Chỉ đọc/ghi trong `projects/<slug>/`. MUST NOT đọc, liệt kê nội dung hay trích dẫn thư mục project khác (`projects/*` khác slug). Được phép: `ls projects/` chỉ để kiểm tra slug trùng.
2. **Cổng là điểm dừng thật.** Sau khi trình Gate A/B/C: ghi cổng = `đang chờ`, kết thúc lượt. MUST NOT bắt đầu bước sau cổng khi cổng chưa `đã duyệt`.
3. **Chỉ lời duyệt rõ ràng mới là duyệt.** Ví dụ hợp lệ: "duyệt brief", "ok gửi khách được, đi tiếp", "chọn B". ("lấy typography của A, palette của C" là yêu cầu **trộn** rõ ràng — xử lý ở mục 5, Gate B vẫn `đang chờ`.) Không phải duyệt: im lặng, "ok" mơ hồ khi đang hỏi chuyện khác, câu hỏi, câu nói về chủ đề khác, lời khen chung ("đẹp đấy"), phản hồi của khách được dán vào mà người dùng chưa nói quyết định. Không chắc → hỏi lại một câu ngắn, cổng giữ `đang chờ`. Một chữ trơn như "ok", "được", "oke", "👍" — kể cả khi gửi ngay sau câu hỏi duyệt cổng — là **mơ hồ**: không bao giờ duyệt dựa trên nó; hỏi lại một câu xác nhận nêu rõ điều sẽ được duyệt (ví dụ "Duyệt Gate B với direction A?", "Duyệt brief như bản đã gửi?") và chỉ duyệt khi câu trả lời nêu rõ đúng điều đó. Yêu cầu ngoài lề trong lúc chờ cổng (ví dụ hỏi về một site khác): trả lời ngắn nếu không đụng file project, không ghi ledger, rồi nhắc lại quyết định cổng đang chờ.
4. **Không tự đổi quyết định đã duyệt** (direction, token, phạm vi, brief đã qua Gate A). Vấn đề chỉ sửa được bằng cách đổi quyết định → ghi vào mục "Xung đột với quyết định đã duyệt" trong ledger, trình người dùng kèm phương án, chờ.
5. **Ghi ledger ngay** sau mỗi sự kiện: bắt đầu/xong bước, trình cổng, quyết định (thời điểm, lý do người dùng nói, phương án bị bác), câu hỏi mới, quay lui. Cập nhật `Cập nhật lần cuối` (chỉ khi có ghi; lượt chỉ đọc/báo cáo thì không ghi gì).
6. **Output ở cổng gửi được cho khách:** viết bằng ngôn ngữ của khách (ghi trong ledger), không đường dẫn máy, không ghi chú nội bộ, không lập luận của agent. Khi trình trong chat cho người dùng, bạn được nói thêm ghi chú nội bộ nhưng tách riêng khỏi phần gửi khách.
7. **Cờ research tầng 2** chỉ người dùng được bật/tắt; mặc định tắt.
8. **Câu hỏi mở không chặn bước** trừ khi chính bước đó cần câu trả lời (ví dụ Content cần testimonial → dùng placeholder và giữ câu hỏi). Câu hỏi chặn thật → hỏi người dùng có chờ khách hay đi tiếp với mặc định đã ghi.
9. **Phạm vi build có một nguồn duy nhất:** cột "Trong phạm vi build" của page inventory trong `brief.md` (duyệt ở Gate A; Gate B xác nhận lại). Mọi skill đọc phạm vi từ đó; ledger chỉ theo dõi trạng thái từng trang.

## 1. Xác định project

- `$ARGUMENTS` rỗng → `ls projects/` (chỉ tên thư mục), hỏi người dùng slug hoặc đầu vào mới. Dừng.
- `$ARGUMENTS` là một từ không có khoảng trắng (`[a-z0-9_-]+`) và `projects/<từ đó>/ledger.md` tồn tại → **Tiếp tục** (mục 3). Phần còn lại của tin nhắn (nếu có) là lời nhắn của người dùng cho lượt này.
- Ngược lại là đầu vào mới (văn bản JD/PRD, đường dẫn file, URL, ảnh) → **Project mới** (mục 2).

## 2. Project mới

1. Đặt slug ngắn mô tả sản phẩm (`dental-scheduling-landing`), không dùng tên công ty khách. Nếu `projects/<slug>/` đã có → hỏi người dùng: tiếp tục project đó hay đặt slug khác. Dừng chờ.
2. Tạo `projects/<slug>/` với `input/` và `ledger.md` copy từ `design-knowledge/templates/ledger.md`; điền slug, thời điểm tạo, `Bắt đầu` trong mục Chỉ số benchmark.
3. Lưu đầu vào gốc vào `input/` (văn bản → `input/jd.md`; file → copy; URL → ghi vào `input/urls.md`, skill brief sẽ chụp). Ghi đường dẫn vào "Đầu vào gốc".
4. Báo người dùng: đã tạo project, bước hiện tại = Brief. Chạy bước Brief (mục 4).

## 3. Tiếp tục project

1. Đọc `ledger.md` toàn bộ, rồi chỉ những file project mà bước tiếp theo cần.
1b. **Đồng bộ track pack:** nếu ledger ghi "Track pack đã nạp: không có" nhưng profile đã ghi có `track` trong `rubric-profiles.yaml` và file `design-knowledge/tracks/<track>.md` hiện đã tồn tại với `applies_when` chứa profile → pack đã được thêm sau Brief. Nạp nó từ bước này trở đi: sửa dòng "Track pack đã nạp" trong ledger, ghi một dòng Nhật ký quyết định ("pack <track> có sau Brief, nạp từ bước <bước>"), và báo người dùng. Bước đã xong trước đó không chạy lại tự động; nếu pack làm đổi kết luận của bước đã xong thì hỏi người dùng có làm lại không (mục 6).
2. Báo người dùng ngắn gọn: bước hiện tại, trạng thái 3 cổng, direction đã duyệt (nếu có), các dòng "Cần làm lại", câu hỏi mở đang chờ khách, xung đột đang chờ.
3. Chọn việc theo thứ tự ưu tiên:
   - Có xung đột hoặc "Cần làm lại" chưa được người dùng trả lời → hỏi, dừng.
   - Critique `đang chờ` người dùng (hết vòng) → trình lại tóm tắt `qa/report.md` và hỏi quyết định (mục 5, "Quyết định ở Critique"). Không thì dừng.
   - Một cổng `đang chờ` → nhắc lại gói cổng (đường dẫn file trình khách) và hỏi quyết định. Nếu `$ARGUMENTS`/tin nhắn kèm theo là quyết định rõ ràng → xử lý ở mục 5. Không thì dừng.
   - Ngược lại → bước đầu tiên trong bảng "Bước hiện tại" có trạng thái khác `xong`/`đã duyệt`. MUST NOT chạy lại bước `xong` hoặc cổng `đã duyệt`.

## 4. Thứ tự bước và skill

| Bước | Làm gì | Điều kiện vào | Khi xong |
|---|---|---|---|
| Brief | skill `design-brief` | project mới, hoặc Brief `cần làm lại` | trình **Gate A** |
| Research | skill `design-research` (fan-out subagent `design-researcher`) | Gate A `đã duyệt` | sang Directions ngay (không có cổng) |
| Directions | skill `design-direction` | Research xong | trình **Gate B** |
| Content | skill `design-content` | Gate B `đã duyệt` | sang Build |
| Build | skill `design-build` (trang ưu tiên cao nhất trước) | Content xong | sang Critique |
| Critique | skill `design-critique` (subagent `design-critic`, tối đa 3 vòng mỗi trang) | Build chạy được | trình **Gate C**; hết vòng chưa đạt → Critique `đang chờ` người dùng |
| Các trang còn lại | `design-build` + `design-critique` cho từng trang còn lại trong phạm vi build (bảng "Trang trong phạm vi build" của ledger) | Gate C `đã duyệt` | Bàn giao |
| Bàn giao | `design-build` mục Bàn giao (README + báo cáo gate cuối đều pass), rồi mục 5b (đề xuất bài học) | mọi trang trong phạm vi đã qua Critique | báo người dùng |

Trước mỗi bước: ghi bước = `đang làm`. Sau bước: ghi output, trạng thái, thời điểm. Gọi skill bằng Skill tool với tên skill và slug; skill tự đọc file nó cần.

Track pack và profile: lấy từ mục Phân loại của ledger (do `design-brief` ghi). Skill chỉ nạp `design-knowledge/tracks/<track>.md` khi `applies_when` chứa profile đã ghi.

## 5. Trình cổng và nhận quyết định

**Trình:** đưa người dùng (a) phần gửi khách — nội dung `gate-a.md` / `gate-b.md` (+ `directions/compare.html` và ảnh) / `gate-c.md`; (b) tách riêng: ghi chú nội bộ ngắn (giả định rủi ro, điều bạn không chắc). Ghi ledger: cổng `đang chờ`, `Trình lúc`, tăng số lần trình. Với Gate B ghi `Trình Gate B lúc` và tính `Thời gian đầu vào → Gate B`; với Gate C ghi `Trình Gate C lúc`. Ở cả Gate B và Gate C ghi **token / chi phí ước tính** đến thời điểm đó (mục Chỉ số benchmark): lấy số từ `/cost` hoặc thống kê usage của phiên nếu có (cộng token các subagent researcher/critic nếu tool trả về); không có thì ước lượng và ghi rõ phương pháp (ví dụ "ước lượng: ~N lượt × ~M token"). Kết thúc lượt.

**Nhận quyết định** (chỉ khi rõ ràng, luật 3):
- **Duyệt** → cổng `đã duyệt`, ghi Nhật ký quyết định (thời điểm, lời người dùng, phương án bị bác — ví dụ Gate B: hai direction không chọn). Gate B: điền mục "Direction đã duyệt" và bảng "Trang trong phạm vi build" (từ cột "Trong phạm vi build" của `brief.md`, luật 9). Chạy bước kế tiếp.
- **Duyệt kèm sửa nhỏ** (ví dụ trả lời câu hỏi khách, sửa một yêu cầu) → cập nhật file nguồn, ghi quyết định; nếu sửa đổi ảnh hưởng nội dung đã trình thì trình lại cổng thay vì coi là đã duyệt.
- **Trộn direction ở Gate B** ("typography của A, palette của C") → ghi quyết định "trộn" (cột Phương án bị bác: "chưa bác — chờ so với bản trộn"), gọi lại `design-direction` ở chế độ trộn, trình lại Gate B (vẫn `đang chờ`).
- **Bác / yêu cầu làm lại** → cổng `cần làm lại`, ghi lý do và phương án bị bác, chạy lại bước trước cổng với góp ý đó.
- Câu trả lời của khách cho câu hỏi mở → ghi vào bảng Câu hỏi còn mở (trạng thái `đã trả lời`), không tự coi là duyệt cổng.

**Quyết định ở Critique** (khi `design-critique` dừng vì hết vòng của một trang mà chưa đạt; Critique = `đang chờ`):
- **Chấp nhận kèm ghi chú** ("chấp nhận, ghi chú issue X cho khách") → ghi Nhật ký quyết định (issue/gate còn lại được chấp nhận, lời người dùng), Critique `xong` cho trang đó; nếu là trang đầu tiên → trình **Gate C**, trong `gate-c.md` nêu rõ hạn chế còn lại bằng lời thường. Gate trượt được chấp nhận vẫn hiện là FAIL trong báo cáo, không bị sửa thành PASS.
- **Sửa thêm** → chỉ khi người dùng nói rõ cho thêm vòng (ví dụ "chạy thêm 1 vòng, tập trung hero"): ghi số vòng được cho thêm vào cột "Người dùng cho thêm vòng?" của bảng "Critique theo trang", rồi gọi `design-critique`. Không có lời đó thì không chạy vòng thứ 4.
- **Đổi quyết định đã duyệt** (ví dụ đổi token để qua contrast) → xử lý như quay lui (mục 6) từ bước bị đổi.
- Câu trả lời mơ hồ → hỏi lại, Critique giữ `đang chờ`.

## 5b. Bài học cuối project (bước Bàn giao)

Ngay sau khi `design-build` xong mục Bàn giao, trước khi báo người dùng kết thúc:
1. Đọc `design-knowledge/lessons/candidates.md` (quy trình ở đầu file) và ledger/`qa/report.md` của project này.
2. Xác định số hiệu P của project (đã ghi trong ledger thì dùng lại; chưa có thì P kế tiếp = số P lớn nhất trong `candidates.md` + 1, ghi vào ledger). Chạy lại bước này cho cùng project: không tăng `count` của bài đã có P đó trong bằng chứng. Đề xuất **tối đa 3** bài học (điều gây tốn vòng critique, gate trượt, lỗi lặp, hoặc cách làm hiệu quả), mỗi bài có bằng chứng cụ thể. **Ẩn danh hóa**: không tên khách, dữ liệu khách, slug hay đường dẫn project; chỉ loại project + số hiệu lần chạy.
3. Ghi vào `candidates.md` **chỉ ở trạng thái `candidate`** (bài mới `count` 1; bài đã có và khớp thì tăng `count`, thêm project vào bằng chứng, đổi ngày). MUST NOT sửa `anti-patterns.md`, track pack, rubric hay skill ở bước này.
4. Trình người dùng danh sách vừa ghi. Một bài chỉ được **thăng cấp** vào kho tri thức khi `count` ≥ 2 project **và** người dùng duyệt rõ ràng (luật 3); ghi lời duyệt vào cột Ghi chú rồi mới sửa file đích.
5. Ghi ledger mục "Bài học đã đề xuất" (ID các dòng đã thêm/tăng).

## 6. Quay lui

Khi người dùng yêu cầu quay lại hoặc sửa một bước đã xong (ví dụ đổi đối tượng khách hàng sau Gate B):
1. Xác định mọi output phía sau phụ thuộc vào thay đổi. Mặc định: đổi brief → Research, Directions, Gate B (+ Content, Build, Critique, Gate C nếu đã có); đổi research → Directions, Gate B trở đi; đổi direction → Content (nếu ảnh hưởng ảnh/giọng), Build, Critique, Gate C; đổi content → Build, Critique, Gate C.
2. Ghi một dòng Nhật ký quyết định cho thay đổi (lời người dùng, quyết định cũ bị thay). Bước bị sửa trực tiếp (ví dụ Brief) và cổng của nó (Gate A) cũng thành `cần làm lại`. Ghi từng output phía sau vào mục "Cần làm lại" và đổi trạng thái bước/cổng tương ứng thành `cần làm lại`. Cổng đã duyệt bị ảnh hưởng: ghi chú "bị thay thế bởi D<n>" ở mục Direction đã duyệt, không xóa. Không xóa file cũ.
3. Hỏi người dùng có làm lại các bước đó không (có thể chỉ một phần). Dừng chờ. Chưa có câu trả lời thì không chạy lại gì và không coi cổng cũ còn hiệu lực.
4. Người dùng đồng ý → làm lại từ bước sớm nhất bị đánh dấu (ví dụ `design-brief` cập nhật `brief.md`, phân loại/profile nếu đổi, trình lại Gate A), rồi đi tiếp theo mục 4. Người dùng chọn giữ một phần → xóa đánh dấu phần đó, ghi lý do vào Nhật ký.

## 7. Kết thúc mỗi lượt

Luôn kết thúc bằng 2–4 dòng: bước hiện tại, cổng nào đang chờ ai, việc tiếp theo khi người dùng chạy lại `/design <slug>`.
