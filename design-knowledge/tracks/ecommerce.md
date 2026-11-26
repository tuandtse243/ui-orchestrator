---
track: ecommerce
applies_when: [ecommerce]        # profile id trong ledger; pack chỉ được nạp khi profile của project khớp
loaded_by: [design-research, design-direction, design-content, design-build, design-critic]
---

# Track pack · E-commerce

Kiến thức nạp có điều kiện (design.md D3). Chỉ nạp khi `ledger.md` ghi profile `ecommerce`. Phạm vi M1: trang chủ, danh sách/collection và trang chi tiết sản phẩm (PDP). Checkout do nền tảng (Shopify headless…) xử lý, ngoài phạm vi.

## Pattern đáng tin

- **Trang chủ dẫn tới sản phẩm nhanh:** dòng sản phẩm xuất hiện trong 1–2 màn hình đầu; câu định vị brand ngắn; phân loại theo nhu cầu người mua (loại da, vấn đề, mục đích) khi brief có.
- **PDP trên mobile, theo thứ tự quyết định:** ảnh → tên + giá + dung tích/biến thể → nút thêm vào giỏ → lợi ích chính → thông tin chi tiết (thành phần, cách dùng, phù hợp với ai) → vận chuyển/đổi trả.
- **Thông tin chi tiết dễ quét:** thành phần đầy đủ nhưng có lớp giải thích; accordion hoặc tab cho phần dài, phần quan trọng nhất mở sẵn.
- **Nút thêm vào giỏ** luôn với tới được trên mobile (thanh dính dưới khi cuộn qua nút gốc).
- **Phản hồi giỏ hàng tại chỗ:** số lượng trong header cập nhật, xác nhận ngắn (drawer hoặc toast) kèm lối đi tiếp; không chuyển trang bắt buộc.
- **Niềm tin đến từ thông tin thật:** vận chuyển, đổi trả, nguồn gốc, thành phần — không phải huy hiệu và đánh giá bịa.
- **Ảnh sản phẩm nhất quán:** cùng tỉ lệ, cùng nền, cùng góc chụp trong lưới; placeholder ghi rõ ảnh cần có.

## Checklist UX bắt buộc

- [ ] Giá, dung tích/biến thể, tình trạng kho hiển thị gần nút thêm vào giỏ.
- [ ] Trạng thái PDP: **hết hàng** (nút disabled + lối đi khác như báo khi có hàng), **đang thêm** (loading, chống bấm lặp), **thêm thành công**, **lỗi thêm vào giỏ** (thông điệp + thử lại) — mở được bằng `?state=` hoặc dữ liệu giả.
- [ ] Chọn biến thể/số lượng dùng được bằng bàn phím, có nhãn; biến thể hết hàng phân biệt không chỉ bằng màu.
- [ ] Gallery: ảnh lớn có `alt`, thumbnail là nút có tên truy cập khớp nội dung (lỗi `label-content-name-mismatch` thường gặp ở baseline).
- [ ] Lưới sản phẩm: ảnh cùng tỉ lệ, tên + giá luôn thấy, khu vực chạm cả thẻ ≥ 44px.
- [ ] Không đánh giá/sao/review bịa (AP-11); section review khi chưa có hiện placeholder "Cần review từ khách".
- [ ] Ngưỡng miễn phí vận chuyển và chính sách khớp brief từng chữ; điều không có trong brief đưa thành câu hỏi gửi khách, không tự đặt.
- [ ] Mobile trước: kiểm tra 375 cho PDP trước khi tinh chỉnh desktop.

## Chụp thêm (critic)

Khóa cấu hình trong `site/qa/shoot.config.json` (ảnh có ở mọi viewport 1440/768/375 — xem `studio-starter/README.md` mục Shoot):

- PDP màn hình đầu và vị trí nút thêm vào giỏ: route PDP `"viewport": true` → `viewport.png`; nút có `data-primary-cta` để gate `layout` kiểm nằm trong màn hình đầu ở 1440 và 375.
- Thanh thêm vào giỏ dính khi đã cuộn: `"captures": [{ "name": "sticky-atc", "scrollY": 1500 }]` → `capture-sticky-atc.png`.
- PDP ở mọi trạng thái trong checklist: `"states": ["out-of-stock", "adding", "success", "error"]` (`?state=`, cần `data-state`).
- Giỏ hàng/drawer mở sau khi thêm (nếu có): `"captures": [{ "name": "cart-open", "click": "[data-primary-cta]", "waitMs": 800 }]`.
- Hover + focus thẻ sản phẩm và nút thêm vào giỏ: `"interactions": [{ "name": "product-card", "selector": "[data-shoot=product-card]", "action": "hover" }, { …, "action": "focus" }, { "name": "add-to-cart", "selector": "[data-primary-cta]", "action": "focus" }]`.
- Phần thành phần/chi tiết mở rộng: `"captures": [{ "name": "details-open", "scrollY": <vị trí>, "click": "[data-shoot=details-toggle]" }]`.
- Lưới sản phẩm ở 768 (dễ lệch tỉ lệ ảnh nhất): `section-<lưới>.png` từ `"sections": "[data-section]"` ở viewport 768.

## Cliché

- Skincare/beauty: nền be, serif mảnh, ảnh đá cuội và lá cây, "clean beauty" (thường bị khách yêu cầu tránh).
- Hero full màn hình ảnh lifestyle với chữ trắng căn giữa (AP-01, AP-10).
- Badge "Bestseller", "Limited", đếm ngược khuyến mãi không có thật.
- Đánh giá 5 sao và "Loved by 50,000+ customers" không có nguồn (AP-11).
- Pop-up giảm giá ngay khi vào trang che sản phẩm.
- Lưới sản phẩm 4 cột lặp lại ở mọi section trang chủ (AP-02).
