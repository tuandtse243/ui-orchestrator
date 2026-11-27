---
name: design-critique
description: Bước Critique của /design — mỗi vòng chụp ảnh có hệ thống + chạy đủ gate, gọi subagent design-critic với đúng đầu vào cho phép, lọc issue thiếu bằng chứng, sửa và chạy lại; dừng khi mọi gate pass, không còn issue cao và so cặp không kém; tối đa 3 vòng mỗi trang rồi báo người dùng. Ảnh lưu ở projects/<slug>/qa/iter-NN/ (đánh số toàn cục).
---

Đầu vào: slug, trang (route) vừa build. Điều kiện: `site/` build được. Không đọc project khác.

Đọc: `ledger.md` (profile, track pack — nếu ledger ghi "không có" mà file pack của profile nay đã tồn tại với `applies_when` khớp thì nạp và ghi lại vào ledger theo `/design` mục 3 bước 1b; direction đã duyệt, bảng "Critique theo trang", khác biệt có chủ ý, xung đột), `site/qa/shoot.config.json`, `site/qa/gates.config.json`.

Đường dẫn: `S=<abs>/projects/<slug>/site`, `Q=<abs>/projects/<slug>/qa`, `D=<abs>/projects/<slug>/directions/<duyệt>/index.html`. Lệnh chạy trong `$S`. Chromium cần Bash `dangerouslyDisableSandbox: true`. Cổng 4400–4499; tắt server khi xong vòng.

## 0. Chuẩn bị vòng

- **Số iter toàn cục:** `NN` = số lớn nhất trong `$Q/iter-*` + 1 (01 nếu chưa có). Thư mục iter không bao giờ ghi đè, không dùng `--force` — kể cả khi chuyển sang trang khác.
- **Giới hạn theo trang:** đọc dòng của trang trong bảng "Critique theo trang". Số vòng của trang ≥ 3 (cộng số vòng người dùng đã cho thêm) → không chạy, sang mục 6.
- **Vòng trước** = iter cuối của **cùng trang** (cột "Iter cuối"), không phải `iter-(NN-1)` nếu iter đó là trang khác.
- Shoot config MUST phủ trang này: full-page 1440/768/375, từng section (`[data-section]`), hover + focus của tương tác chính, **mọi trạng thái ứng dụng trong brief**, và mục "Chụp thêm" của track pack đã nạp (nếu có). Thiếu → bổ sung config trước khi chụp. Mục "Chụp thêm" của pack là **bắt buộc**, không phải gợi ý: đối chiếu từng dòng với config (ví dụ pack dashboard đòi đủ `default/loading/empty/error/many`); dòng nào thiếu thì thêm khóa tương ứng, không bỏ qua. Quy tắc config: `captures` chạy ở **mọi** trạng thái của route (cần captures riêng cho một trạng thái → tách route theo trạng thái); capture bấm phần tử bị ẩn ở một số viewport → thêm `"viewports": [...]` cho capture đó (nếu không `--strict` trượt).
- Để iter chỉ chứa một trang: tạo `$Q/shoot-<trang>.json` (đường dẫn tuyệt đối, ngay trong `$Q`, ngoài các thư mục `iter-*`, giữ lại để kiểm tra) là bản sao `qa/shoot.config.json` chỉ giữ route của trang này (giữ nguyên `states`, `captures`, `interactions`) và chụp bằng `--config`. MUST NOT dùng `shoot --routes` — nó thay config nên **bỏ mất** `states`/`captures`/`interactions`. (`gates` và `check:composition` vẫn dùng `--routes` được.)

## 1. Token, chụp và gate (đủ, không chạy một phần)

```
npm run tokens:verify -- $D
npm run lint:tokens && npm run build
STUDIO_QA_ROUTES=1 node node_modules/next/dist/bin/next start -p 44NN        # nền
npm run shoot -- --config $Q/shoot-<trang>.json --iter NN --qa-dir $Q --base-url http://localhost:44NN --strict
npm run check:composition -- --base-url http://localhost:44NN --routes <route> --out $Q/iter-NN/composition.json
cp styles/tokens/tokens.css $Q/iter-NN/approved-tokens.css   # đã khớp token duyệt (tokens:verify) → input cho critic
npm run gates -- --base-url http://localhost:44NN --routes <route>[,…] --out $Q/iter-NN/gates.json
```
- **`tokens:verify` khác** (token đã duyệt bị đổi): nếu khác biệt **không** có trong bảng "Xung đột với quyết định đã duyệt" của ledger với trạng thái người dùng đã đồng ý → **vòng trượt** ngay: ghi vào `$Q/report.md`, khôi phục token bằng `npm run tokens:use -- $D` (hoặc báo người dùng nếu thay đổi là cố ý), không chụp, không gọi critic.
- `lint:tokens` lỗi là lỗi build (giá trị viết cứng) — sửa trước khi chụp.
- `check:composition` fail (cùng composition > 2 lần, hoặc section thiếu `data-composition`) → issue mức trung bình, tiêu chí `composition`, đưa thẳng vào `triage.md` với bằng chứng là `composition.json` + ảnh section.
- `shoot --iter` từ chối ghi đè iter đã có (exit 2) — đúng ý: ảnh vòng trước MUST được giữ. Vì vậy shoot chạy trước, các file khác của vòng (`composition.json`, `approved-tokens.css`, `gates.json`) ghi vào sau.
- Gates chạy **đủ** (axe, contrast, focus-visible, overflow, reduced-motion, layout, Lighthouse). MUST NOT dùng `--only`, `--no-lighthouse`, `--allow-partial`; MUST NOT nới `budget`, `failImpacts`, `layout.minGutter`, thêm `axe.exclude`, gắn `data-bleed` cho nội dung không thật sự tràn mép, hay bớt route của trang để qua gate. Gate `layout` cần CTA chính của trang có `data-primary-cta` (thiếu → báo build bổ sung).
- Tắt server sau khi chụp + gate xong: `kill $(lsof -tiTCP:44NN -sTCP:LISTEN)` (Bash `dangerouslyDisableSandbox: true`; tiến trình đổi tên thành `next-server` nên `pkill -f "next start"` có thể không bắt được).

## 2. Gọi critic (context độc lập)

Gọi Agent tool `subagent_type: design-critic`. Prompt **chỉ** chứa đường dẫn tuyệt đối tới:
1. `$Q/iter-NN/` (ảnh + `manifest.json`), `$Q/iter-NN/gates.json`, `$Q/iter-NN/composition.json`
2. `brief.md`
3. `directions/<duyệt>/direction.md`, thư mục ảnh `directions/shots/<duyệt>-index.html/`, và `$Q/iter-NN/approved-tokens.css`
4. id profile (từ ledger) + `design-knowledge/rubric-profiles.yaml`
5. iter vòng trước **của cùng trang** (nếu có); baseline `benchmark/baseline/<brief>/shots/` chỉ khi đang chạy benchmark
6. `design-knowledge/anti-patterns.md`
7. track pack đã nạp (nếu ledger ghi)
8. từ ledger, **chỉ các cột** `Vị trí`, `Khác thế nào`, `Người dùng đã biết?` của bảng "Khác biệt có chủ ý so với direction" (KHÔNG chép cột `Lý do`), và bảng "Xung đột với quyết định đã duyệt"
9. file output `$Q/iter-NN/critique.md`

MUST NOT đưa: lịch sử hội thoại, tóm tắt của bạn về thiết kế, lý do của bên build, `BUILD-NOTES.md`, `content.md`, mã nguồn, nhận xét kiểu "vòng này đã sửa X". Lưu nguyên prompt đã gửi vào `$Q/iter-NN/critic-input.md` để kiểm tra được.

## 3. Lọc issue → `$Q/iter-NN/triage.md`

Chỉ được **loại** một issue khi:
- thiếu một trong các trường bắt buộc: vị trí (trang · section · viewport), ảnh, mức độ, tiêu chí rubric, cách sửa cụ thể (ví dụ "hierarchy chưa tốt" không có vị trí/ảnh); hoặc
- đường dẫn ảnh không tồn tại trong `$Q/` hay `directions/shots/`.
Issue bị loại ghi vào mục "Bị loại: thiếu bằng chứng" kèm trường thiếu.

**Kiểm chứng sự thật:** mọi nhận định của issue về palette, font, thang chữ hay token (ví dụ "màu trắng không có trong palette") MUST được đối chiếu với `$Q/iter-NN/approved-tokens.css`. Nhận định sai (ví dụ `#fff` chính là `--color-surface`) → issue được đánh dấu **"bác — sai sự thật"** kèm bằng chứng (dòng token trích nguyên văn) trong `triage.md` và trong `$Q/report.md` mục "Issue bị bác"; không xóa im lặng, không sửa theo issue đó. Phần còn lại của issue (nếu có ý độc lập với nhận định sai) được giữ.

MUST NOT loại hay hạ mức một issue có đủ bằng chứng vì bạn không đồng ý. Issue bạn cho là sai → giữ trong danh sách sửa với nhãn "đang tranh luận" và ghi vào `$Q/report.md` mục "Issue tranh luận" (issue, ảnh, lý do bạn không đồng ý) để **người dùng** quyết định; issue cao đang tranh luận vẫn tính là "còn issue cao" ở mục 4.

Issue thuộc "Xung đột quyết định đã duyệt" → không sửa; chuyển vào ledger mục Xung đột, báo người dùng kèm phương án, chờ.

## 4. Điều kiện dừng

Vòng **đạt** khi cả năm:
1. `tokens:verify` khớp (hoặc khác biệt đã được người dùng đồng ý trong bảng Xung đột);
2. `gates.json` có `"pass": true` và `"complete": true`;
3. không còn issue mức cao (kể cả issue cao đang tranh luận);
4. so cặp với vòng trước của cùng trang: không tiêu chí nào "kém hơn". (Vòng đầu của trang: chỉ xét 1–3 và 5);
5. **đủ bằng chứng theo pack**: mọi trạng thái và capture mà mục "Chụp thêm" của track pack đã nạp bắt buộc (và mọi trạng thái trong brief) đều có trong `$Q/iter-NN/manifest.json` — đủ cả ba viewport (trừ capture có `viewports` chủ ý), không job `state-missing`, không `issues` của shoot. Tự kiểm tra bằng manifest trước khi gọi critic; thiếu → sửa config/build và chụp vòng mới, không gọi critic với bộ ảnh thiếu. Nếu critic vẫn báo thiếu (issue `Ảnh: manifest.json`), vòng không đạt dù không còn issue nào khác.

Không dùng điểm tuyệt đối để quyết định dừng. Đạt → mục 7.

## 5. Sửa và lặp

- Sửa theo `triage.md`: mọi issue cao, rồi trung bình; thấp nếu rẻ. Không đổi token, direction hay phạm vi đã duyệt.
- **Regression**: một tiêu chí "kém hơn" vòng trước → xác định thay đổi gây ra (diff trong repo git của `site/`), hoàn tác thay đổi đó; nếu hoàn tác làm hỏng một sửa lỗi cần thiết → báo người dùng hai phương án, chờ.
- Sau khi sửa: `cd $S && git add -A && git commit -qm "critique iter-NN fixes"`. Ghi ledger bảng "Critique theo trang": số vòng +1, iter đầu (nếu là vòng đầu), iter cuối = NN, kết quả (gate pass/fail, số issue cao/trung bình còn lại). Quay lại mục 0.

## 6. Hết vòng chưa đạt

Dừng. MUST NOT hạ tiêu chuẩn (không đổi ngưỡng gate, không hạ mức issue, không bỏ ảnh/trạng thái khỏi config). Viết vào `$Q/report.md` và trình người dùng: gate còn trượt (ảnh + chi tiết), issue cao còn lại và issue tranh luận (ảnh + vị trí + cách sửa đề xuất), tiêu chí kém hơn; hỏi quyết định: chấp nhận kèm ghi chú, cho thêm vòng (nói rõ bao nhiêu), hay đổi một quyết định đã duyệt. Ghi ledger Critique = `đang chờ` người dùng. Không tự trình Gate C. `/design` xử lý câu trả lời ("Quyết định ở Critique").

## 7. Báo cáo và gói Gate C

- `$Q/report.md` (nội bộ): mỗi vòng một dòng — trang, iter, tokens:verify, gate pass/fail, composition, số issue theo mức, so cặp, thay đổi chính, ảnh tiêu biểu; mục "Issue tranh luận".
- Trang đầu tiên → `gate-c.md` (gửi khách, ngôn ngữ của khách, không đường dẫn máy, không AP/profile/critic): trang đã hoàn thiện; ảnh 1440 và 375 đính kèm; preview link nếu có (Vercel — chỉ khi người dùng đã xác thực); chất lượng đã kiểm (tiếp cận, hiển thị mobile, tốc độ — nói bằng lời thường); hạn chế được người dùng chấp nhận (nếu có); nội dung/ảnh còn chờ khách cung cấp; câu hỏi cần khách trả lời.
- Ledger: bảng "Critique theo trang" (kết quả: đạt), bảng "Trang trong phạm vi build" (Critique xong), **Chỉ số benchmark** (số vòng critique cộng dồn, kết quả gate cuối). Trang đầu tiên → `Bước hiện tại` = Gate C; `/design` trình Gate C và dừng. Trang sau Gate C → quay lại `/design` để build trang kế tiếp hoặc Bàn giao.
