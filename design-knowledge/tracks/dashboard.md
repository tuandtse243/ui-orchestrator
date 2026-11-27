---
track: dashboard
applies_when: [dashboard]        # profile id trong ledger. rubric-profiles.yaml → dashboard: business_types saas_app/internal_tool × (low|medium|high, dense) hoặc (low, medium), và dòng chung fallback {low, dense}; pack chỉ được nạp khi profile của project khớp
loaded_by: [design-research, design-direction, design-content, design-build, design-critic]
---

# Track pack · Dashboard / web app

Kiến thức nạp có điều kiện (design.md D3). Chỉ nạp khi `ledger.md` ghi profile `dashboard`. Phạm vi M2: màn hình danh sách dữ liệu (bảng + lọc + hành động hàng loạt), màn hình chi tiết bản ghi và form. Người dùng là người làm việc cả ngày: ưu tiên quét nhanh, thao tác nhanh, bàn phím; không ưu tiên gây ấn tượng.

## Pattern đáng tin

**Bảng (dữ liệu dày)**
- Một cột nhận diện (mã/tên) là điểm neo: đậm hơn, cố định bên trái khi cuộn ngang (sticky first column); header bảng dính khi cuộn dọc.
- Số căn phải, chữ căn trái, dùng `font-variant-numeric: tabular-nums`; đơn vị/tiền tệ nhất quán một chỗ (header hoặc ô, không cả hai).
- Trạng thái là nhãn chữ (có thể kèm màu/chấm), không chỉ màu (AP-17). Cột ngày dùng một định dạng.
- Sắp xếp: header bấm được là nút, có `aria-sort`, chỉ báo chiều rõ ràng; sort mặc định có lý do (ví dụ ngày giao gần nhất).
- Chọn hàng + hành động hàng loạt: thanh hành động xuất hiện khi có hàng chọn, nói rõ số hàng đã chọn; chọn tất cả nói rõ phạm vi (trang này hay mọi kết quả).
- Nhiều dòng: phân trang khi người dùng cần vị trí/đếm và hành động theo trang; cuộn ảo hoặc "tải thêm" khi quét liên tục. Chọn một và hiển thị tổng số. Bảng ≥200 dòng không được khiến trang cuộn dài vô tận không có header dính.
- Hàng bấm được vào chi tiết có vùng chạm cả hàng hoặc một link rõ ở cột nhận diện; hover/focus hàng nhìn thấy.

**Bộ lọc và tìm kiếm**
- Tìm kiếm + 2–4 bộ lọc dùng nhiều nhất hiện sẵn; bộ lọc còn lại gom vào một nút "Filters".
- Bộ lọc đang áp dụng hiện thành chip có nút bỏ từng chip và "Clear all"; số kết quả cập nhật cạnh chip.
- Saved view / preset cho nhóm lọc lặp lại hằng ngày (ví dụ "Due today") khi brief nêu quy trình lặp lại; không bịa thêm.
- Kết quả lọc rỗng khác với dữ liệu rỗng: nói bộ lọc nào đang áp dụng và có nút bỏ lọc.

**Form**
- Nhãn luôn hiện (không placeholder thay nhãn), nhóm theo ý nghĩa, một cột trừ cặp trường liên quan chặt (ngày bắt đầu/kết thúc).
- Kiểm tra inline khi rời trường (blur) và khi gửi; thông báo lỗi nằm cạnh trường, nối `aria-describedby`, nêu cách sửa.
- Khi gửi lỗi: error summary ở đầu form (link nhảy tới từng trường lỗi), focus chuyển vào summary; lỗi kiểu server (không gắn trường nào) hiện ở summary, giữ nguyên dữ liệu đã nhập.
- Nút gửi disabled + nhãn "Saving…" khi đang gửi, chống bấm lặp; thành công có phản hồi tại chỗ (toast/inline), không chuyển trang vô cớ.
- Hành động phá hủy hoặc không hoàn tác (hủy đơn) cần xác nhận nêu rõ hậu quả.

**Mật độ (density)**
- Mặc định "comfortable" hợp màn hình lớn; có chế độ "compact" (hàng thấp hơn) khi brief nói người dùng quét nhiều dòng. Đổi mật độ bằng token (`--space-*`/chiều cao hàng), không viết cứng.
- Vùng chạm ≥ 44px trên tablet/mobile ngay cả khi desktop dày; không thu nhỏ chữ dưới thang của direction để nhồi thêm cột.

**Trạng thái ứng dụng (mỗi màn hình dữ liệu có đủ)**
- **Loading:** skeleton đúng hình dạng nội dung (cùng số cột, cùng chiều cao hàng) để không nhảy layout; `aria-busy`; không spinner giữa trang trống.
- **Empty:** nói vì sao rỗng và việc tiếp theo (nút tạo/nhập, hoặc bỏ lọc), không minh họa chung chung.
- **Error:** thông điệp nói chuyện gì xảy ra bằng lời thường + nút thử lại, giữ nguyên bộ lọc/sắp xếp; `role="alert"`.
- **Partial / permission:** dữ liệu tải được một phần hoặc người dùng không đủ quyền: nói rõ phần nào thiếu, vẫn dùng được phần còn lại.
- **Long data:** tên khách dài, ghi chú nhiều dòng, 200+ dòng, số lớn: cắt có chủ đích (`text-overflow` + tooltip/`title` hoặc xuống dòng), không phá layout.

**Responsive**
- Bảng rộng ở 375: cuộn ngang **bên trong** vùng có nhãn (`role="region"`, `aria-label`, `tabIndex={0}`), không để trang tràn ngang (gate `overflow`); cột nhận diện dính. Chi tiết: hàng đơn/trường chuyển thành khối xếp dọc.
- Hành động chính (đổi trạng thái, đánh dấu đã thanh toán) với tới được ở cả 3 viewport; `data-primary-cta` trên hành động chính của màn hình chi tiết.

## Checklist UX bắt buộc

- [ ] Danh sách có đủ **4 trạng thái bắt buộc** + mặc định, mở được bằng `?state=` và `data-state`: `default`, `loading`, `empty`, `error`, `many` (≥200 dòng). Không trạng thái nào chỉ tồn tại trong tưởng tượng.
- [ ] Màn hình chi tiết có trạng thái `loading`, `error` (không tìm thấy/không tải được) và trạng thái nghiệp vụ nổi bật nếu có (ví dụ đơn đã hủy).
- [ ] Số căn phải + tabular-nums; header dính; cột nhận diện dính khi cuộn ngang.
- [ ] Sắp xếp: `aria-sort`, chỉ báo chiều, nhấn bằng bàn phím.
- [ ] Lọc: chip + "Clear all" + số kết quả; trạng thái rỗng do lọc nêu bộ lọc.
- [ ] Chọn hàng loạt: số đã chọn, hành động nêu tên, xác nhận khi phá hủy.
- [ ] Bàn phím đi hết luồng chính: tìm/lọc → hàng → hành động; focus nhìn thấy rõ trên hàng, ô chọn, header sort; không bẫy focus.
- [ ] Form: nhãn, lỗi inline, error summary, trạng thái gửi, lỗi server giả lập bằng dữ liệu giả.
- [ ] 375: bảng cuộn ngang trong vùng có nhãn, không tràn trang; vùng chạm ≥ 44px.
- [ ] Trạng thái không chỉ bằng màu (AP-17); màu lỗi khác màu brand/accent.
- [ ] Không KPI/biểu đồ/số liệu bịa; chỉ hiện chỉ số có trong brief (AP-11, AP-18).
- [ ] Copy là microcopy thật cho tác vụ (không "Lorem", không "Welcome back!" lặp) — AP-12.

## Chụp thêm (critic)

**Bắt buộc** khi pack được nạp: critique MUST có ảnh của đủ 4 trạng thái bắt buộc + mặc định cho màn hình danh sách, ở cả 1440/768/375. Thiếu ảnh bất kỳ trạng thái nào = vòng chưa đạt (ghi vào "Thiếu bằng chứng" và sửa config trước khi gọi critic). Khóa cấu hình trong `site/qa/shoot.config.json` (xem `studio-starter/README.md` mục Shoot):

- Danh sách ở mọi trạng thái: `"states": ["default", "loading", "empty", "error", "many"]` (`?state=`, cần `data-state="<state>"` trên phần tử gốc của trạng thái; thiếu → job `state-missing`).
- Captures chạy ở **mọi trạng thái** của route. Chỉ đặt captures trên route chính ở trạng thái `default`; muốn chụp thêm cho `many` hoặc `error` thì **tách route theo trạng thái** (hai object route cùng `path` khác `name`, mỗi cái một `states` riêng).
- Chi tiết đơn/bản ghi: route riêng, `"states": ["default", "loading", "error"]` (+ trạng thái nghiệp vụ); `"viewport": true` để thấy hành động chính trong màn hình đầu.
- Header dính + cột nhận diện dính khi cuộn: `"captures": [{ "name": "sticky-header", "scrollY": 1200 }]` trên route `many` → `capture-sticky-header.png`.
- Chọn hàng + thanh hành động hàng loạt: `"captures": [{ "name": "bulk-bar", "click": "[data-shoot=row-select]" }]` → `capture-bulk-bar.png`.
- Panel bộ lọc / menu mở: `"captures": [{ "name": "filters-open", "click": "[data-shoot=filters-toggle]" }]`. Nếu nút chỉ hiện ở một số viewport (ví dụ nút mở filter chỉ có ở 768/375), thêm `"viewports": [768, 375]` để không trượt `--strict`.
- Hover + focus hàng, nút sort, hành động chính: `"interactions": [{ "name": "row", "selector": "[data-shoot=row]", "action": "hover" }, { …, "action": "focus" }, { "name": "sort", "selector": "[data-shoot=sort]", "action": "focus" }, { "name": "primary", "selector": "[data-primary-cta]", "action": "focus" }]`.
- Form lỗi: route form với `"states": ["default", "error", "success"]`; summary lỗi phải hiện trong ảnh `error`.
- Mỗi vùng bảng/bộ lọc/chi tiết gắn `data-section` để có `section-*.png` ở 768 và 375 (cuộn ngang trong vùng có nhãn nhìn được).

## Cliché

- Hàng 4 thẻ KPI có sparkline ở đầu mọi trang + biểu đồ đường chung chung + donut không ai cần (AP-18); chỉ dùng chỉ số có trong brief.
- Sparkline giả và số liệu tăng trưởng "+12.5%" màu xanh mà không có nguồn (AP-11).
- Sidebar kính mờ/gradient (AP-04, AP-03), icon-only không nhãn.
- Chuyển màu tím–xanh cho mọi accent, bo góc 16–24px đồng loạt (AP-05, AP-06).
- Avatar tròn + "Welcome back, Alex 👋" chiếm đầu trang thay cho việc chính.
- Bảng không có trạng thái rỗng/lỗi/loading (AP-18); trạng thái chỉ bằng màu (AP-17).
- Minh họa vector 3 người cầm biểu đồ ở trạng thái rỗng.
