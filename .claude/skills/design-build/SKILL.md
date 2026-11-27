---
name: design-build
description: Bước Build của /design — scaffold projects/<slug>/site/ từ studio-starter, port token của direction đã duyệt, dựng trang bám direction với composition theo nội dung, responsive 375/768/1440, hover/focus/disabled, reduced-motion, trạng thái ứng dụng bằng dữ liệu giả, và README bàn giao. Dùng sau Content, và cho các trang còn lại sau Gate C.
---

Đầu vào: slug, trang cần build (mặc định: trang P0 đầu tiên — Gate C cần một trang đầy đủ). Không đọc project khác.

Đọc: `ledger.md` (direction đã duyệt, khác biệt có chủ ý, xung đột), `brief.md` (page inventory, trạng thái), `content.md` (copy, image plan), `directions/<duyệt>/index.html` + `direction.md` + ảnh `directions/shots/<duyệt>-index.html/`, track pack trong ledger nếu có (Checklist UX bắt buộc), `studio-starter/README.md`.

Lệnh chạy trong `projects/<slug>/site/`. Bash cần `dangerouslyDisableSandbox: true` cho: Chromium/Playwright (shoot, gates, check:composition), `npm ci` (mạng), `git init`/`git commit` trong `site/` (sandbox chặn copy hook template của git). Server chỉ dùng cổng **4400–4499**; tắt server mình mở khi xong bằng `kill $(lsof -tiTCP:44NN -sTCP:LISTEN)` — tiến trình đổi tên thành `next-server` nên `pkill -f "next start"` không bắt được.

## 1. Scaffold (chỉ lần đầu — bỏ qua nếu `site/package.json` đã có)

```
rsync -a --exclude node_modules --exclude .next --exclude 'qa/output' --exclude 'qa/iter-*' --exclude test-results \
  studio-starter/ projects/<slug>/site/
cd projects/<slug>/site
# Dùng lại node_modules của starter khi lock giống hệt (nhanh, không cần mạng); khác → npm ci
if cmp -s package-lock.json ../../../studio-starter/package-lock.json && [ -d ../../../studio-starter/node_modules ]; then
  cp -Rc ../../../studio-starter/node_modules ./node_modules 2>/dev/null || cp -R ../../../studio-starter/node_modules ./node_modules
else npm ci; fi
npm run build
git init -q && git add -A && git commit -qm "scaffold from studio-starter"   # repo riêng của site (projects/ không vào repo studio)
```
(`cp -c` dùng clone APFS trên macOS — gần như không tốn dung lượng; `.gitignore` của starter đã bỏ `node_modules`.)
Build MUST thành công **trước khi thêm trang nào**. Lỗi → sửa môi trường, không đi tiếp. Ghi phiên bản starter (`version` trong `package.json`) vào ledger (dòng "Phiên bản starter kit"). Trang cần build lấy từ cột "Trong phạm vi build" của `brief.md`; cập nhật bảng "Trang trong phạm vi build" của ledger khi bắt đầu/xong mỗi trang.

## 2. Port token (nguồn duy nhất)

```
npm run tokens:use -- <abs>/projects/<slug>/directions/<duyệt>/index.html
npm run tokens:verify -- <abs>/projects/<slug>/directions/<duyệt>/index.html   # MUST exit 0
```
Lệnh trích `<style id="tokens">` nguyên vẹn vào `styles/tokens/tokens.css`; `tokens:verify` xác nhận file khớp token đã duyệt (bỏ qua comment/khoảng trắng) và được chạy lại ở đầu mỗi vòng Critique — khác biệt không có trong bảng Xung đột của ledger làm vòng đó trượt. MUST NOT sửa giá trị token. Nếu một vấn đề (ví dụ contrast) chỉ sửa được bằng cách đổi token → ghi vào "Xung đột với quyết định đã duyệt" trong ledger, báo người dùng kèm phương án, chờ. Token `--x-*` của direction được giữ.

Component chỉ dùng `var(--…)` và mixin trong `styles/_mixins.scss`. Không màu, không cỡ chữ viết cứng. Kiểm tra: `npm run lint:tokens` MUST exit 0 (báo `file:line:col` khi vi phạm).

## 3. Dựng trang

- **Copy và ảnh** lấy từ `content.md`; placeholder bằng chứng giữ nguyên chữ "Cần … từ khách". Ảnh theo image plan: chưa có ảnh → khung placeholder có art direction như direction (tỉ lệ, tông, mô tả). MUST NOT dùng ảnh trong `research/shots/`.
- **Bám direction**: hero và section đầu tiên của trang chính MUST giữ bố cục, typography và palette của direction đã duyệt — mở ảnh direction và so trực tiếp. Mọi khác biệt có chủ ý (ví dụ chuyển từ hero 2 cột sang 1 cột ở 768 vì nội dung dài hơn) MUST ghi vào ledger mục "Khác biệt có chủ ý so với direction" kèm lý do. Không ghi = lỗi bám direction ở Critique.
- **Composition theo nội dung**: mỗi section chọn bố cục theo mục đích và nội dung của nó (bước tuần tự → timeline/đánh số; so sánh → bảng; một ý lớn → full-bleed; FAQ → accordion…). Gắn `data-section="<tên>"` và `data-composition="<loại>"` (ví dụ `split-media`, `card-grid-3`, `steps`, `table`, `accordion`, `full-bleed`, `list`) lên mỗi section. Cùng một `data-composition` MUST NOT xuất hiện quá **2 lần** trên một trang. Kiểm tra trên trang đã render (đếm cả section sinh từ `map`/component dùng lại), với server đang chạy (mục 5):
  ```
  npm run check:composition -- --base-url http://localhost:44NN --routes <route>   # exit 1: lặp > 2 lần hoặc section thiếu data-composition
  ```
- **Component**: tách component dùng lại khi cùng một UI xuất hiện ≥2 lần; dùng Radix wrapper có sẵn trong `components/ui/` cho dialog, menu, tabs, popover, select; style bằng SCSS module.
- **Responsive**: thiết kế chủ đích ở 375, 768, 1440 (không chỉ co lại); không tràn ngang; vùng chạm ≥ 44px trên mobile; chữ và nội dung giữ lề ≥ 12px ở 375 — chỉ ảnh/nền tràn mép có chủ đích được gắn `data-bleed`.
- **375 trước** (mọi track, bài học L-001; bổ sung cho mục Responsive ở trên): 375 là nơi gate trượt đầu tiên — lề chữ < 12px, tràn ngang, CTA chính ngoài màn hình đầu, vùng cuộn ngang thiếu phần tử focus được. Chữ ẩn trực quan dùng mixin `visually-hidden` của starter (sr-only tự chế không clip vẫn bị gate tính là sát mép). Dựng xong mỗi section thì xem ở 375 (server đang chạy, khung 375) trước khi tinh chỉnh 1440; trước khi chuyển sang Critique chạy bước "375 trước" ở mục 5.
- **CTA chính** của mỗi trang gắn `data-primary-cta` và MUST nằm trong màn hình đầu ở 1440 và 375 (gate `layout` kiểm).
- **Tương tác**: mọi phần tử tương tác có hover, `:focus-visible` nhìn thấy được (dùng `--color-focus`, `--focus-ring-width`), và `disabled` khi phù hợp (nút gửi khi đang gửi, hết hàng…).
- **Motion**: theo mức motion của direction; animation trang trí tắt dưới `prefers-reduced-motion: reduce` (globals đã thu ngắn duration; JS/rAF motion phải tự kiểm tra `matchMedia`). Nội dung không được bắt đầu ở opacity 0 mà không có phương án reduced-motion.
- **Trạng thái ứng dụng** (mọi trạng thái brief liệt kê): đọc `?state=` bằng `parseState` trong `lib/states.ts` (thêm giá trị riêng nếu cần, ví dụ `out-of-stock`, `submitting`, `success`), dữ liệu giả trong `lib/fixtures/`, phần tử gốc của trạng thái có `data-state="<state>"`. Mở được mọi trạng thái mà không cần backend. Form marketing cũng dùng cơ chế này cho lỗi/thành công.
- **Màn hình ứng dụng (bảng, form, trạng thái)** — khi brief có màn hình dữ liệu/form:
  - **Bảng dài**: lấy `components/data-table/OrdersTable` làm **điểm xuất phát** (đã có: vùng cuộn ngang `role=region`, các nhánh `data-state` loading/empty/error) — thay cột/fixture và **tự thêm** những gì starter chưa có: header dính, cột nhận diện dính, số căn phải + `tabular-nums`, `aria-sort` + nút sort trên header, ô chọn hàng có nhãn (`data-shoot="row-select"`), `data-shoot="row"`/`"sort"` cho shoot, bàn phím đi hết (Tab tới vùng cuộn/hàng/nút, Enter/Space kích hoạt). ≥200 dòng: phân trang hoặc cuộn ảo, không render vô hạn thiếu header dính. Ở 375 bảng cuộn ngang **bên trong** vùng `role="region"` có `aria-label` và `tabIndex={0}`; trang không được tràn ngang (gate `overflow`).
  - **Form**: lỗi inline khi blur/gửi (client) cộng một nhánh lỗi kiểu server từ dữ liệu giả (ví dụ giá trị `taken` → lỗi); error summary đầu form có link tới trường, focus chuyển vào summary; nút gửi disabled khi đang gửi.
  - **Mọi trạng thái mở được bằng dữ liệu giả**: `parseState(searchParams.state, [...])` với danh sách trạng thái của màn hình (tối thiểu `default`, `loading`, `empty`, `error`, `many` cho danh sách), dữ liệu ở `lib/fixtures/` (`many` ≥200 dòng sinh bằng hàm, không dán tay — `ORDERS_MANY` của starter là 240 dòng), phần tử gốc mỗi trạng thái có `data-state="<state>"`. Không dùng timer làm trạng thái xuất hiện để chụp ổn định; `loading` render skeleton tĩnh. Route chi tiết cũng có `loading`/`error`.
  - **`/__states`** là chỉ mục QA của starter (liệt kê state, chỉ mở khi `STUDIO_QA_ROUTES=1`): thêm màn hình/state mới của site vào đó (link tới từng `?state=`) để QA mở nhanh; không ra production.
  - **Nối vào shoot config (mục 4)** để critique chụp hết: mỗi route màn hình có `"states": [...]` đúng bằng tập trạng thái đã dựng (`assertState` mặc định bật, thiếu `data-state` → `state-missing`); `captures` chạy ở mọi trạng thái của route nên tách route theo trạng thái khi captures khác nhau; phần tử cần chụp tương tác gắn `data-shoot="<tên>"` (`row`, `sort`, `row-select`, `filters-toggle`); capture bấm phần tử chỉ hiện ở một số viewport có `"viewports": [...]`.
- **Checklist track pack** (nếu ledger có pack): đi qua "Checklist UX bắt buộc", đánh dấu từng mục đã làm hoặc lý do không áp dụng (ghi vào `site/BUILD-NOTES.md` — file này không gửi cho critic).
- Thay trang kit mẫu `app/page.tsx` bằng trang thật; xóa demo `components/kit/` nếu không dùng. Giữ `qa/`, `lib/states.ts`, `/__fixtures` (chỉ mở khi `STUDIO_QA_ROUTES=1`, 404 ở production). Route `/__states` dùng `components/data-table/OrdersTable` và `lib/fixtures/orders.ts`: **giữ cả ba cùng nhau**, hoặc nếu site không cần bảng mẫu thì xóa `app/%5F%5Fstates/` **cùng lúc** với `components/data-table/` và `lib/fixtures/orders.ts`, rồi bỏ route `/__states` khỏi `qa/shoot.config.json` và `qa/gates.config.json`. Không xóa một nửa (build sẽ lỗi).

## 4. Cấu hình QA cho Critique

Cập nhật `qa/shoot.config.json` và `qa/gates.config.json` cho các trang thật:
- `routes`: mỗi trang đã build; `sections: "[data-section]"`; `interactions` hover + focus cho CTA chính (gắn `data-shoot="<tên>"` vào CTA); `states` cho mọi trạng thái brief liệt kê.
- Thêm mục "Chụp thêm" của track pack (nếu có) bằng đúng khóa cấu hình pack ghi (`"viewport": true`, `"captures": [{ "name", "scrollY", "click" }]`, `interactions[].scrollY`, `states`) — xem `studio-starter/README.md` mục Shoot.
- `qa/gates.config.json`: giữ mặc định `layout` (lề 12px ở 375; CTA chính qua `data-primary-cta`); chỉ đặt `layout.primaryCta` khi mọi route có cùng selector.
- `baseUrl`: `http://localhost:44NN` (cổng bạn sẽ chạy).

## 5. Kiểm tra trước khi chuyển sang Critique

```
npm run tokens:verify -- <abs>/projects/<slug>/directions/<duyệt>/index.html
npm run lint:tokens && npm run build && npm run typecheck   # build trước: tái tạo .next/types sau khi xóa /__states, tránh TS2307 từ type cũ
STUDIO_QA_ROUTES=1 node node_modules/next/dist/bin/next start -p 44NN   # nền; không dùng `npx next start`
npm run check:composition -- --base-url http://localhost:44NN --routes <route>
```
**375 trước** (L-001): với server đang chạy, chụp riêng 375 rồi chạy gate nhanh; sửa hết lỗi 375 trước khi soát 768/1440:
```
npm run shoot -- --out $TMPDIR/smoke-375 --viewports 375   # không --strict: capture/interaction có "viewports" không gồm 375 bị tính issue "share no width" khi chỉ chụp 375
npm run gates -- --no-lighthouse --allow-partial --out $TMPDIR/gates-375.json   # mọi gate trừ Lighthouse, ở mọi viewport cấu hình; đọc trước các mục 375: layout (lề 12px, CTA @375), overflow @375, axe/contrast @375
```
Đọc dòng tổng kết của shoot (hoặc `manifest.json`): `summary.failures` MUST = 0 (không `--strict` thì shoot vẫn exit 0 khi có `state-missing`/`http-error`). Mở các ảnh 375 (mọi trạng thái) xem lề, tràn ngang, CTA trong màn hình đầu.

Mở nhanh từng route và trạng thái (curl hoặc `npm run shoot -- --out $TMPDIR/smoke --strict`; dùng config, không dùng `--routes` vì nó bỏ `states`/`captures`) để chắc mọi route trả 200 và `data-state` đúng. Tắt server sau khi xong. Bất kỳ lệnh nào lỗi → sửa, không chuyển bước.

## 6. Bàn giao (khi trang cuối đã qua Critique và Gate C đã duyệt)

`site/README.md` viết bằng ngôn ngữ của khách (mặc định tiếng Anh nếu ledger không ghi), gồm: chạy dev / build / start; cấu trúc thư mục; **token** (file `styles/tokens/tokens.css`, nhóm token, cách đổi theme bằng `tokens:use`, quy tắc không viết cứng + `lint:tokens`); **component** (danh sách component chính và nơi dùng); trạng thái ứng dụng và cách mở (`?state=`); ảnh còn là placeholder và nội dung còn cần khách cung cấp; **báo cáo gate mới nhất**: copy `qa/iter-NN/gates.json` mới nhất vào `site/qa-report/gates.json` và tóm tắt PASS/FAIL từng gate trong README. Báo cáo bàn giao MUST là bản mọi gate đều pass; chưa pass thì không đánh dấu bàn giao. Sau bàn giao, `/design` chạy mục 5b (đề xuất tối đa 3 bài học ẩn danh vào `design-knowledge/lessons/candidates.md`); build không tự ghi bài học và không đưa bài học vào README của khách.

## 7. Kết thúc

Ledger: Build xong cho trang nào, khác biệt có chủ ý, xung đột (nếu có), `Bước hiện tại` = Critique. Không tự chạy Gate C.
