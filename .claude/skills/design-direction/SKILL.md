---
name: design-direction
description: Bước Directions của /design — tổng hợp brief + research thành đúng 3 direction render thật (HTML tự chứa, hero + section chính, token set theo định dạng starter kit), chụp desktop/mobile, dựng trang so sánh và gói Gate B gửi khách. Cũng dùng khi người dùng trộn direction ở Gate B.
---

Đầu vào: slug, chế độ `new` (mặc định) hoặc `mix` kèm yêu cầu trộn. Không đọc project khác.

Đọc: `ledger.md`, `brief.md`, `research/synthesis.md`, card được synthesis trỏ tới (`research/cards/Cnn.md`), `design-knowledge/anti-patterns.md`, track pack trong ledger (nếu có: mục Pattern đáng tin, Cliché), `studio-starter/styles/tokens/FORMAT.md`.

## 1. Lên 3 concept trước khi code → `directions/plan.md` (nội bộ)

Mỗi direction (`a`, `b`, `c`): tên, ý tưởng một câu, và giá trị trên 4 trục — **typography** (cặp font cụ thể, thang chữ), **palette** (nền, chữ, accent; sáng/tối), **composition** (khung hero và section, lưới, nhịp), **motion** (mức: tĩnh / tiết chế / biểu cảm; motion cụ thể).

Kiểm tra trùng: lập ma trận 3 cặp (a–b, a–c, b–c). Mỗi cặp MUST khác nhau ở **≥ 2 trục**, và MUST NOT cùng bố cục hero **và** cùng cặp font. Ba phương án chỉ khác màu → làm lại concept. Ghi ma trận vào `plan.md`.

Mỗi quyết định chính (font, palette, bố cục hero, motion) MUST trỏ về căn cứ: `brief §…`, card `Cnn`, mục synthesis (`P1`, `O2`, `K1`), hoặc nguyên tắc (`AP-NN` tránh, pattern track pack). Không có căn cứ → đổi quyết định.

Tự soát slop: với mỗi direction, đi qua `anti-patterns.md`; trùng **Dấu hiệu** mà không khớp **Ngoại lệ** có lý do → sửa concept.

## 2. Render `directions/<x>/index.html`

Một file HTML **tự chứa** (CSS/JS inline; chỉ được tải web font từ Google Fonts hoặc CDN font), mở được bằng double-click.

- Nội dung: **hero + ít nhất 1 section nội dung chính** của trang ưu tiên cao nhất (P0) trong brief. Ví dụ landing: hero + "how it works"; e-commerce: hero trang chủ + khối PDP hoặc lưới sản phẩm.
- **Copy từ brief**, đúng ngôn ngữ site (ledger). Không lorem ipsum. Không testimonial, logo, số liệu, giải thưởng không có trong đầu vào — chỗ cần thì dùng placeholder ghi rõ "Cần … từ khách" (cùng ngôn ngữ site).
- **Token set**: một `<style id="tokens">` chứa đúng định dạng FORMAT.md (một khối `:root`, đủ 55 token bắt buộc, token thêm có tiền tố `--x-`, có thể có `@import url(...)` font ở đầu). Mọi CSS còn lại của trang chỉ dùng `var(--…)` cho màu, font, cỡ chữ, khoảng cách, bo góc, motion — để port sang build là việc cơ học.
- **Font, màu, motion thật**. Motion có `@media (prefers-reduced-motion: reduce)` tắt animation trang trí, nội dung vẫn hiện đủ.
- **Ảnh**: không dùng ảnh stock ngẫu nhiên, MUST NOT dùng bất kỳ ảnh nào trong `research/shots/` hay ảnh chụp site cũ ở `input/current-site/` (ảnh chụp chỉ để phân tích). Dùng **placeholder có art direction**: khung đúng `aspect-ratio`, nền/tông theo palette, chú thích hiển thị: mục đích, tỉ lệ, crop, tông, mô tả ảnh cần có (ví dụ "4:5 · crop ngang vai · ánh sáng tự nhiên ấm · lễ tân đang gọi điện cho bệnh nhân"). Minh họa vector tự vẽ (SVG inline) được phép khi có lý do.
- Phần tử tương tác có hover và focus nhìn thấy được; layout không tràn ngang ở 375px.
- Mỗi section có `data-section="<tên>"` và `data-composition="<loại>"` (như design-build). CTA chính của hero có `data-primary-cta` (gate `layout` kiểm nó nằm trong màn hình đầu ở 1440 và 375); ảnh/nền tràn mép có chủ đích có `data-bleed`. Chữ và nội dung khác giữ lề ≥ 12px ở 375.

Kiểm tra mỗi file (Bash, `dangerouslyDisableSandbox: true` cho Chromium):
```
npm --prefix studio-starter run tokens:check -- <abs>/projects/<slug>/directions/<x>/index.html
npm --prefix studio-starter run lint:tokens -- <abs>/projects/<slug>/directions/<x>/index.html
npm --prefix studio-starter run gates -- --only contrast,overflow,layout --allow-partial \
  --url file://<abs>/projects/<slug>/directions/<x>/index.html --out <abs>/projects/<slug>/directions/<x>/gates.json
```
Token lỗi, `lint:tokens` báo giá trị viết cứng ngoài `<style id="tokens">` (trong `<style>` khác, `style="…"` hay thuộc tính SVG `fill`/`stroke`), hoặc gate trượt → sửa trước khi trình. (Contrast trượt ở đây là lúc rẻ nhất để sửa palette.) Màu cần thêm → thêm token `--x-…` vào khối tokens.

## 3. `directions/<x>/direction.md` (nội bộ, nguồn cho Gate B)

Mục: **Tên**, **Biện luận** (3–5 câu), **Cảm xúc mục tiêu**, **Điểm mạnh**, **Điểm yếu**, **Rủi ro**, **Độ phức tạp triển khai** (thấp/vừa/cao + vì sao), **Quyết định chính** (bảng: quyết định · giá trị · căn cứ `brief §… | Cnn | Pn/On/Kn | AP-NN`), **Ảnh cần có** (danh sách placeholder: vị trí, tỉ lệ, crop, tông, mô tả).

## 4. Chụp và trang so sánh

```
P=<abs>/projects/<slug>/directions
npm --prefix studio-starter run shoot -- --url file://$P/a/index.html --url file://$P/b/index.html \
  --url file://$P/c/index.html --viewports 1440,375 --sections '[data-section]' --first-screen --out $P/shots
```
Ảnh nằm ở `directions/shots/<x>-index.html/{1440,375}/full.png`, `viewport.png` (màn hình đầu) và `section-<data-section>.png` cho mỗi section. Kiểm tra `manifest.json` đều `ok`, `sectionsFound` > 0 và không có `issues` (thiếu section → direction chưa gắn `data-section`, sửa rồi chụp lại); mở xem từng ảnh: font đã tải, không vỡ layout.

`directions/compare.html` — trang tự chứa đặt **3 direction cạnh nhau**: mỗi cột một direction (tên, ý tưởng một câu, ảnh desktop 1440 và mobile 375 bằng đường dẫn tương đối `shots/…`, link mở `a/index.html`). Không ghi chú nội bộ, không mã AP/card. Viết bằng ngôn ngữ của khách.

Trước khi trình, hai lớp kiểm tra trùng:
1. **Tự kiểm**: xem ba ảnh 1440 cạnh nhau; đối chiếu ma trận trục trong `plan.md`.
2. **Critic độc lập**: gọi Agent tool `subagent_type: design-critic` ở **chế độ distinctness**. Prompt chỉ gồm đường dẫn tuyệt đối tới 6 ảnh `$P/shots/<x>-index.html/{1440,375}/full.png` (x = a, b, c), tên + giá trị 4 trục của mỗi direction (trích từ `plan.md`, không kèm biện luận), và file output `$P/distinctness.md`.

Một trong hai lớp thấy cặp gần trùng (khác < 2 trục, hoặc cùng bố cục hero + cùng cặp font) → làm lại direction được chỉ ra (quay lại mục 1 cho direction đó), chụp lại, chạy lại critic distinctness. Không trình Gate B khi còn cặp gần trùng.

## 5. `gate-b.md` (gửi khách)

Ngôn ngữ của khách; không đường dẫn máy, không tên file nội bộ, không AP/card/profile. Gồm: một câu mục đích; với mỗi direction — tên, ý tưởng, hợp với điều gì, đánh đổi (điểm yếu/rủi ro nói bằng lời thường), độ phức tạp; cách chọn: "chọn một hướng, hoặc nói rõ yếu tố muốn kết hợp (ví dụ chữ của A, màu của C)"; nhắc ảnh trong bản nháp là khung minh họa vị trí ảnh, chưa phải ảnh thật; tệp đính kèm: trang so sánh và 3 trang HTML.

## 6. Chế độ trộn (`mix`)

Khi người dùng yêu cầu trộn (ví dụ "typography của A, palette của C"):
1. Ghi yêu cầu nguyên văn vào Nhật ký quyết định (do `/design` làm) và tạo `directions/m<N>/` (`m1`, `m2`…).
2. Dựng direction mới: lấy đúng các token/quy tắc được chỉ định từ nguồn, phần còn lại lấy từ direction nền (hỏi nếu không rõ direction nền là cái nào). Kiểm tra cặp phối có còn hợp (contrast, cặp font với palette); phải điều chỉnh gì thì ghi trong `direction.md` mục "Điều chỉnh khi trộn".
3. Render, chạy tokens:check + gates như mục 2, viết `direction.md` (mỗi quyết định trỏ về direction nguồn), chụp, thêm cột vào `compare.html`, cập nhật `gate-b.md` để trình lại.
4. Gate B vẫn `đang chờ` — không coi yêu cầu trộn là duyệt.

## 7. Kết thúc

Ledger: Directions xong (hoặc bản trộn `m<N>` xong), `Bước hiện tại` = Gate B. `/design` trình Gate B và dừng. Không bắt đầu Content hay Build.
