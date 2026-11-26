# Nguồn research — kết quả đã thử (M0 · task 5.1–5.3)

File này thay danh sách nguồn ước lượng trong `AI-UI-Design-System-Handover.md` (mục *Stage 03 — Research sources*, khoảng dòng 360–400) bằng kết quả **đã chạy thử** ngày 2026-11-26. Nguồn nào chưa có trong bảng dưới đây thì coi là **chưa kiểm chứng**, không được giả định là dùng được.

Ba tầng truy cập theo `design.md` D7 và spec `design-research`:

| Tầng | Là gì | Mặc định |
|---|---|---|
| 1 | Nguồn công khai: WebSearch, gallery công khai, Are.na API, `shoot.ts` chụp site gốc, reference người dùng đưa | Bật |
| 2 | Browser đã đăng nhập của người dùng (`browser-skill` hoặc Orca browser) | Tắt; chỉ bật bằng cờ trong `ledger.md` của project |
| 3 | Mọi cách vượt login, paywall, captcha, chống bot | **Cấm** |

---

## 1. Tầng 1 — gallery đã thử (task 5.1)

Cách thử: (a) `curl` HTML trang listing với User-Agent Chrome thường, đếm link ra ngoài; (b) `shoot.ts --viewports 1440 --no-sections` chụp trang listing; (c) chọn 2 link site gốc, `shoot.ts --viewports 1440,375 --no-sections --timeout 45000`. Không dùng trick nào để qua tường chống bot.

Bằng chứng: `design-knowledge/spike-evidence/sources/<nguồn>/` (ảnh đã thu nhỏ còn rộng 720px) và `manifest-*.json` (status, HTTP code, title từng lần chụp).

| Nguồn | Trang listing | Lấy được link site gốc? | Site gốc chụp được? | Thời gian | Ghi chú | Kết luận |
|---|---|---|---|---|---|---|
| **Awwwards** `awwwards.com/websites/` | HTTP 200 (curl 2,8s, 609 KB HTML); `shoot` status `ok` | Có — 31 link ngoài ngay trong HTML (href trực tiếp tới site gốc, kèm `/sites/<slug>` nội bộ) | Có — `deltacafes.com/en` ok 1440+375; `preymaker.com` ok 1440+375 | ~41s cho 2 site × 2 viewport | Listing lazy-load: ảnh chụp full-page chỉ có 2 hàng thumbnail đầu, còn lại trống (không sao, link lấy từ HTML). Trang listing rộng 1455px (tràn ngang). Delta Cafés: banner cookie (Cookiebot) đè lên hero. Preymaker: site WebGL/scroll-hijack, full-page chỉ cao đúng 1 viewport (900 / 812px) — chỉ thấy hero, kèm banner cookie | **Dùng** (nguồn khám phá URL cho landing/creative). Site WebGL chỉ lấy được hero → ghi chú trên card |
| **Land-book** `land-book.com` | **Blocked** — HTTP 403, Cloudflare "Performing security verification" (cả curl lẫn Chromium headless của `shoot`) | Không (không vào được) | Không thử (không có link) | 0,4s → bị chặn | `shoot` ghi đúng `status: blocked`, title "Just a moment...". Không cố vượt | **Bỏ** ở tầng 1. Có thể xem lại ở tầng 2 nếu người dùng tự mở trong browser của họ |
| **Lapa Ninja** `lapa.ninja` | HTTP 200 (curl 1,4s, 374 KB); `shoot` `ok` | Có — 25 link `https://<site>/?ref=lapaninja` trong HTML (bỏ `?ref=` trước khi chụp) | Có — `harbor.ai` ok 1440+375; `freckle.tech` ok 1440+375 | ~21s | Cả hai site gốc dùng animation hiện-khi-cuộn: ảnh full-page có **khoảng trắng lớn** vì nội dung còn ở opacity 0 (Harbor cao ~16.000px, phần lớn trống; Freckle tương tự). Harbor có banner cookie. Freckle tràn ngang ở 375 (ảnh rộng 380px). Listing cũng lazy-load một phần | **Dùng có điều kiện** — link tốt, nhưng site gốc kiểu Framer/Webflow cần chụp theo viewport/section hoặc cuộn trước khi chụp; ảnh full-page một phát dễ thiếu nội dung |
| **Typewolf** `typewolf.com/site-of-the-day` | HTTP 200 (curl 1,5s, 32 KB); `shoot` `ok` | Có nhưng **2 bước**: listing chỉ có 9 link `/site-of-the-day/<slug>`; mỗi trang chi tiết có 1 link ra site gốc | Có — `daylight-health.com` ok 1440+375; `heartandsoilflowers.com` ok 1440+375 | ~21s chụp + ~1,5s/trang chi tiết | Ảnh site gốc sạch, render đủ, không banner che. Trang chi tiết Typewolf còn ghi tên font dùng trên site — rất hợp để làm card typography | **Dùng** cho typography / visual reference |

Tổng: 4 trang listing (3 ok, 1 blocked) + 6 site gốc × 2 viewport (12/12 `status: ok`) = 16 lần chụp. Trong repo chỉ giữ 10 ảnh (listing 1440 + một ảnh mỗi site gốc); 4/6 site gốc có vấn đề nội dung cần ghi chú (cookie banner, lazy/reveal animation, WebGL một màn hình).

Bài học cho `shoot.ts` khi chụp site bên ngoài:
- Dùng `--hide` cho banner cookie phổ biến (`#CybotCookiebotDialog`, `[id*=cookie]`, `[class*=cookie]`) khi chụp site gốc.
- Site có animation hiện-khi-cuộn: chụp ảnh viewport thay cho full-page, hoặc cuộn hết trang trước khi chụp (cần thêm vào `shoot.ts` ở M1 nếu dùng nhiều).
- Site WebGL/scroll-hijack: chỉ ghi nhận hero; ghi rõ "chỉ hero" trên card, không suy luận cấu trúc trang.
- Link từ gallery có tham số giới thiệu (`?ref=`, `?via=`): bỏ trước khi chụp và trước khi ghi lên card.

---

## 2. Are.na (task 5.3)

Orchestrator đã thử trực tiếp:

- API công khai `https://api.are.na/v2/search/channels?q=...` chạy **không cần auth** (HTTP 200).
- `q=ui design` → 142 trang kết quả channel, ví dụ channel "UI design" có 492 block.
- `q=landing page` → có channel "Lapa Ninja - Landing page design inspiration", 475 block, public.
- `q=dashboard ui` → chỉ 7 trang, toàn channel nhỏ (≤ 11 block).
- Nội dung channel (`/v2/channels/<slug>/contents`) với `ui-design-r9uosibfwok`: 30/30 block là `Link`, có source URL trỏ tới site gốc → chụp được bằng `shoot.ts`.
- Nhiều channel có status `closed` nhưng vẫn đọc được.

**Kết luận: dùng** cho landing / creative như một nguồn khám phá URL ở tầng 1 (thay phần nào cho Land-book bị chặn). **Không dùng** cho dashboard / app UX (quá ít dữ liệu).

---

## 3. Mobbin / tầng 2 (task 5.2)

Orchestrator đã thử bằng `browser-skill` (`bsk open https://mobbin.com/browse/web/apps`) trong Chromium của người dùng:

- **Chưa đăng nhập**: bị chuyển về trang marketing (`/?redirect_to=...`) có link "Log in".
- Bằng chứng: `design-knowledge/spike-evidence/mobbin-not-logged-in.png`.
- Lần thử 1 (2026-11-26), **chưa đăng nhập**: không vào được thư viện.

Lần thử 2 (2026-11-27), sau khi người dùng đăng nhập trong Chromium của họ:

- `bsk open https://mobbin.com/discover/apps/web/latest --scope mobbin` → vào được trang Discover (Web) ở trạng thái đã đăng nhập. Bằng chứng: `spike-evidence/mobbin-logged-in-discover.png`.
- Mở app Expensify → xem được màn hình chi tiết (Home, desktop 1512×945) kèm tag flow ("Onboarding", "Creating an…", +8) và trạng thái rỗng ("No recent expenses", "Chart unavailable"). Bằng chứng: `spike-evidence/mobbin-logged-in-app.png`.
- **Giới hạn gói Free**: banner "Upgrade for full access beyond the 4 latest apps" và "Upgrade for full access to Expensify and 1,000 other apps" — chỉ xem được một phần màn hình của 4 app mới nhất. Không tìm cách vượt giới hạn gói (quy tắc 5).
- Thao tác: overlay đôi khi che link ("target is not currently actionable") → `bsk sync` rồi bấm lại link ảnh màn hình; không bấm lặp mù.
- **Kết quả: tầng 2 dùng được, có điều kiện.** Giá trị cao nhất cho dashboard/app UX (trạng thái rỗng, onboarding, bảng, filter) vì tầng 1 yếu ở mảng này. Với gói Free, phạm vi chỉ là vài app mới nhất; muốn chọn app theo nhu cầu brief cần gói Pro — đó là quyết định của người dùng.

### Quy tắc dùng tầng 2

1. Chỉ dùng khi `ledger.md` của project **bật cờ cho phép tầng 2**. Cờ tắt → dừng, ghi câu hỏi mở cho người dùng, không tự bật.
2. **Chỉ đọc**: không bấm lưu, like, follow, tạo collection, gửi form, đổi cài đặt tài khoản.
3. Chỉ mở và chụp **vài màn hình** cần cho câu hỏi đang research — tối đa khoảng **10 ảnh mỗi project**.
4. **Không scrape, không tải hàng loạt**, không gọi API nội bộ của trang, không chạy script cuộn/tải tự động qua nhiều trang.
5. **Không vượt** login, paywall, giới hạn gói, captcha hay cơ chế chống bot. Trang yêu cầu đăng nhập mà chưa đăng nhập → ghi "chưa đăng nhập", dừng.
6. Mỗi card ghi rõ cách truy cập, ví dụ: `tầng 2 · browser-skill · logged-in user session`.
7. Ảnh chụp chỉ để **phân tích**; **không bao giờ** dùng làm asset của project (không đưa vào site, moodboard giao khách, hay file xuất).
8. **Đóng phiên** browser-skill/Orca sau khi xong (đóng tab đã mở), không để phiên chạy nền.

---

## 4. Tầng 3 — bị cấm

Không bao giờ làm, kể cả khi có vẻ "chỉ để thử":

- Giải hoặc né captcha, Cloudflare/Turnstile challenge, tường chống bot (đổi User-Agent giả, stealth plugin, proxy xoay vòng, dịch vụ giải captcha, headful giả người).
- Dùng tài khoản/cookie/token không phải của người dùng, hay chia sẻ phiên đăng nhập sang công cụ khác.
- Vượt paywall hoặc giới hạn gói (xem nội dung trả phí qua cache, archive, URL ẩn, API nội bộ).
- Scrape hàng loạt hay tải toàn bộ thư viện (Mobbin, Pinterest, Dribbble, Behance…) dù có hay không có đăng nhập.
- Dùng ảnh chụp từ nguồn bất kỳ làm asset trong sản phẩm giao cho khách.

Gặp tường chắn → ghi `blocked` (như Land-book ở trên) và chuyển sang nguồn khác.

---

## 5. Quy trình khuyến nghị cho skill research

1. **Phân rã câu hỏi** theo chủ đề (art direction, cấu trúc trang, component, typography, state…) như handover mô tả.
2. **Tìm URL** (tầng 1):
   - WebSearch theo từng chủ đề;
   - Are.na API (`/v2/search/channels` → `/v2/channels/<slug>/contents`, lấy `source.url` của block `Link`) cho landing/creative;
   - HTML listing của Awwwards, Lapa Ninja (bỏ `?ref=`), Typewolf (đi 2 bước qua trang chi tiết);
   - reference người dùng đưa.
3. **Lọc** thành một danh sách URL site gốc ngắn (ví dụ 6–12), bỏ trùng, bỏ tham số giới thiệu.
4. **Chụp site gốc** bằng `shoot.ts --url ... --viewports 1440,375` (thêm `--hide` cho cookie banner; `--no-sections` khi site không có section rõ ràng). Đọc `manifest.json`: `blocked` / `http-error` / `timeout` thì bỏ URL đó, không thử vượt.
5. **Kiểm ảnh**: nếu ảnh có khoảng trắng lớn (animation hiện-khi-cuộn) hoặc chỉ một màn hình (WebGL) thì ghi chú giới hạn trên card thay vì suy diễn phần không thấy.
6. **Viết card**: mỗi card ghi URL site gốc, nguồn khám phá (Awwwards / Are.na / WebSearch…), tầng + cách truy cập, ngày chụp, đường dẫn ảnh, điều quan sát được và điều **không** quan sát được.
7. Chỉ khi cần UX pattern của app/dashboard mà tầng 1 không đủ **và** ledger bật cờ → dùng tầng 2 theo quy tắc ở mục 3.
