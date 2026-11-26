---
name: design-critique
description: Bước Critique của /design — mỗi vòng chụp ảnh có hệ thống + chạy đủ gate, gọi subagent design-critic với đúng đầu vào cho phép, lọc issue thiếu bằng chứng, sửa và chạy lại; dừng khi mọi gate pass, không còn issue cao và so cặp không kém; tối đa 3 vòng rồi báo người dùng. Ảnh lưu ở projects/<slug>/qa/iter-NN/.
---

Đầu vào: slug, trang vừa build. Điều kiện: `site/` build được. Không đọc project khác.

Đọc: `ledger.md` (profile, track pack, direction đã duyệt, số vòng đã chạy, khác biệt có chủ ý, xung đột), `site/qa/shoot.config.json`, `site/qa/gates.config.json`.

Đường dẫn: `S=<abs>/projects/<slug>/site`, `Q=<abs>/projects/<slug>/qa`. Lệnh chạy trong `$S`. Chromium cần Bash `dangerouslyDisableSandbox: true`. Cổng 4400–4499; tắt server khi xong vòng.

## 0. Chuẩn bị vòng N

- N = số vòng đã ghi trong ledger + 1 (vòng đếm theo trang đang critique). N > 3 → không chạy, sang mục 6.
- Shoot config MUST phủ: full-page 1440/768/375, từng section (`[data-section]`), hover + focus của tương tác chính, **mọi trạng thái ứng dụng trong brief**, và mục "Chụp thêm" của track pack đã nạp (nếu có). Thiếu → bổ sung config trước khi chụp.

## 1. Chụp và gate (đủ, không chạy một phần)

```
npm run lint:tokens && npm run build
STUDIO_QA_ROUTES=1 node node_modules/next/dist/bin/next start -p 44NN        # nền
npm run shoot -- --iter N --qa-dir $Q --base-url http://localhost:44NN --strict
npm run gates -- --base-url http://localhost:44NN --out $Q/iter-NN/gates.json
```
- `shoot --iter` từ chối ghi đè vòng đã có (exit 2) — đúng ý: ảnh vòng trước MUST được giữ. Không dùng `--force` cho vòng đã critique.
- Gates chạy **đủ** (axe, contrast, focus-visible, overflow, reduced-motion, Lighthouse). MUST NOT dùng `--only`, `--no-lighthouse`, `--allow-partial`; MUST NOT nới `budget`, `failImpacts`, thêm `axe.exclude` hay bớt route để qua gate.
- `lint:tokens` lỗi là lỗi build (giá trị viết cứng) — sửa trước khi chụp.
- Tắt server sau khi chụp + gate xong.

## 2. Gọi critic (context độc lập)

Gọi Agent tool `subagent_type: design-critic`. Prompt **chỉ** chứa đường dẫn tuyệt đối tới:
1. `$Q/iter-NN/` (ảnh + `manifest.json`) và `$Q/iter-NN/gates.json`
2. `brief.md`
3. `directions/<duyệt>/direction.md` và thư mục ảnh `directions/shots/<duyệt>-index.html/`
4. id profile (từ ledger) + `design-knowledge/rubric-profiles.yaml`
5. `$Q/iter-(NN-1)/` nếu N > 1; baseline `benchmark/baseline/<brief>/shots/` chỉ khi đang chạy benchmark
6. `design-knowledge/anti-patterns.md`
7. track pack đã nạp (nếu ledger ghi)
8. hai bảng trích từ ledger: "Khác biệt có chủ ý so với direction", "Xung đột với quyết định đã duyệt" (dán nguyên bảng)
9. file output `$Q/iter-NN/critique.md`

MUST NOT đưa: lịch sử hội thoại, tóm tắt của bạn về thiết kế, lý giải của bước Build, `BUILD-NOTES.md`, `content.md`, mã nguồn, nhận xét kiểu "vòng này đã sửa X". Lưu nguyên prompt đã gửi vào `$Q/iter-NN/critic-input.md` để kiểm tra được.

## 3. Lọc issue → `$Q/iter-NN/triage.md`

- Giữ issue có đủ: vị trí (trang · section · viewport), ảnh tồn tại trong `$Q/iter-NN/` hoặc ảnh direction, mức độ, tiêu chí rubric, cách sửa cụ thể. Thiếu bất kỳ trường nào (ví dụ "hierarchy chưa tốt" không có vị trí/ảnh) → **không đưa vào danh sách sửa**, ghi vào mục "Bị loại: thiếu bằng chứng".
- Mở ảnh của từng issue cao để xác nhận nó có thật.
- Issue thuộc "Xung đột quyết định đã duyệt" → không sửa; chuyển vào ledger mục Xung đột, báo người dùng kèm phương án, chờ quyết định.

## 4. Điều kiện dừng

Vòng N **đạt** khi cả ba:
1. `gates.json` có `"pass": true` và `"complete": true`;
2. không còn issue mức cao hợp lệ;
3. so cặp (N > 1): không tiêu chí nào "kém hơn" vòng trước. (N = 1: chỉ xét 1 và 2.)

Không dùng điểm tuyệt đối để quyết định dừng. Đạt → mục 7.

## 5. Sửa và lặp

- Sửa theo `triage.md`: mọi issue cao, rồi trung bình; thấp nếu rẻ. Không đổi token, direction hay phạm vi đã duyệt.
- **Regression**: một tiêu chí "kém hơn" vòng trước → xác định thay đổi gây ra (diff trong repo git của `site/`), hoàn tác thay đổi đó; nếu hoàn tác làm hỏng một sửa lỗi cần thiết → báo người dùng hai phương án, chờ.
- Sau khi sửa: `cd $S && git add -A && git commit -qm "critique iter-NN fixes"`. Ghi ledger: vòng N xong, gate pass/fail, số issue cao/trung bình còn lại. Quay lại mục 0 với N + 1.

## 6. Hết 3 vòng chưa đạt

Dừng. MUST NOT hạ tiêu chuẩn (không đổi ngưỡng gate, không hạ mức issue, không bỏ ảnh/trạng thái khỏi config). Trình người dùng: gate còn trượt (ảnh + chi tiết), issue cao còn lại (ảnh + vị trí + cách sửa đề xuất), tiêu chí kém hơn; hỏi quyết định (sửa thêm theo hướng nào, đổi quyết định đã duyệt, hay chấp nhận có ghi chú). Ghi ledger Critique = `đang chờ` người dùng. Không tự trình Gate C.

## 7. Báo cáo và gói Gate C

- `$Q/report.md` (nội bộ): mỗi vòng một dòng — gate pass/fail, số issue theo mức, so cặp, thay đổi chính, ảnh tiêu biểu.
- `gate-c.md` (gửi khách, ngôn ngữ của khách, không đường dẫn máy, không AP/profile/critic): trang đã hoàn thiện; ảnh 1440 và 375 đính kèm; preview link nếu có (Vercel — chỉ khi người dùng đã xác thực); chất lượng đã kiểm (tiếp cận, hiển thị mobile, tốc độ — nói bằng lời thường); nội dung/ảnh còn chờ khách cung cấp; câu hỏi cần khách trả lời.
- Ledger: Critique xong, số vòng, kết quả gate cuối, cập nhật **Chỉ số benchmark** (số vòng critique, kết quả gate), `Bước hiện tại` = Gate C. `/design` trình Gate C và dừng.
