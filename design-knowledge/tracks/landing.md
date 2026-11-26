---
track: landing
applies_when: [landing]          # profile id trong ledger; pack chỉ được nạp khi profile của project khớp
loaded_by: [design-research, design-direction, design-content, design-build, design-critic]
---

# Track pack · Landing / marketing

Kiến thức nạp có điều kiện (design.md D3). Chỉ nạp khi `ledger.md` ghi profile `landing`. Không nạp cho project e-commerce hay dashboard, kể cả khi project đó có trang giới thiệu.

## Pattern đáng tin

- **Màn hình đầu trả lời 3 câu:** sản phẩm là gì, cho ai, làm gì tiếp theo. Headline nói kết quả cụ thể cho đúng đối tượng; subhead nói cách; một CTA chính rõ, CTA phụ nhẹ hơn hẳn.
- **Cho thấy sản phẩm sớm:** ảnh/UI thật, mô phỏng luồng chính, hoặc minh họa cơ chế — không phải ảnh trừu tượng.
- **Thứ tự thuyết phục:** vấn đề → cách hoạt động (3–4 bước) → tính năng theo lợi ích → bằng chứng (chỉ khi có thật) → giá → FAQ xử lý phản đối → CTA lặp lại.
- **Giá minh bạch:** gói, đơn vị tính (theo tháng / theo địa điểm), những gì có và không có, điều kiện dùng thử.
- **FAQ** trả lời phản đối thật của đối tượng (thời gian cài đặt, chuyển dữ liệu, hủy, bảo mật), không phải câu hỏi tự khen.
- **CTA lặp lại** ở cuối và trong header dính trên mobile, cùng một nhãn và một hành động.
- **Nhịp section:** xen kẽ composition (chữ + ảnh lệch, danh sách số bước, bảng giá, accordion), tối đa 2 lần cùng composition (spec design-build).

## Checklist UX bắt buộc

- [ ] Headline + CTA chính nằm trong màn hình đầu ở 1440 và 375.
- [ ] Nhãn CTA nói hành động và kết quả ("Start 14-day free trial"), không phải "Get started" chung chung khi brief có thông tin cụ thể hơn.
- [ ] Không bằng chứng bịa (AP-11): testimonial, logo, số liệu chỉ khi brief có; chỗ trống hiện placeholder "Cần … từ khách".
- [ ] Form (đăng ký, dùng thử): nhãn hiển thị, lỗi cụ thể theo trường, trạng thái đang gửi / thành công / lỗi.
- [ ] Điều hướng anchor đến các section chính; skip link; header không che anchor khi cuộn.
- [ ] Giá và điều kiện (dùng thử, phí cài đặt, hủy) khớp brief từng chữ.
- [ ] Mobile: mục tiêu chạm ≥ 44px, CTA chính luôn với tới được.
- [ ] Hình ảnh có `alt` mô tả mục đích; minh họa AI-gen ghi rõ là minh họa.

## Chụp thêm (critic)

Khóa cấu hình trong `site/qa/shoot.config.json` (route trang chủ; ảnh có ở mọi viewport 1440/768/375 — xem `studio-starter/README.md` mục Shoot):

- Màn hình đầu (viewport, không phải full-page): `"viewport": true` → `viewport.png`.
- Header dính sau khi cuộn: `"captures": [{ "name": "sticky-header", "scrollY": 1200 }]` → `capture-sticky-header.png`.
- Menu mobile mở: `"captures": [{ "name": "menu-open", "click": "[data-shoot=menu-toggle]" }]` → `capture-menu-open.png` (ảnh 375 là ảnh cần xem).
- Hover + focus của CTA chính và CTA phụ: `"interactions": [{ "name": "cta-primary", "selector": "[data-primary-cta]", "action": "hover" }, { …, "action": "focus" }, { "name": "cta-secondary", "selector": "[data-shoot=cta-secondary]", … }]`.
- Form dùng thử/đăng ký lỗi và thành công: `"states": ["error", "success"]` trên route có form (`?state=`, cần `data-state`).
- FAQ với một mục mở: `"captures": [{ "name": "faq-open", "scrollY": <vị trí FAQ>, "click": "[data-shoot=faq-first]" }]`.
- Bảng giá ở 375 (dễ vỡ nhất): `section-pricing.png` từ `"sections": "[data-section]"` (section có `data-section="pricing"`).
- CTA chính trong màn hình đầu: gắn `data-primary-cta` để gate `layout` kiểm ở 1440 và 375.

## Cliché

- Hero căn giữa trên gradient tím/xanh (AP-01); mockup laptop nghiêng trôi nổi.
- "Trusted by" với logo xám không có thật (AP-11); "Join 10,000+ teams".
- Ba lưới card icon liên tiếp cho features / benefits / why us (AP-02).
- Headline "The all-in-one platform for …", "Supercharge your …", "Unlock …" (AP-12).
- Bộ đếm số chạy và fade-in mọi section khi cuộn (AP-08).
- Blob màu và dot pattern ở góc section (AP-07).
- Testimonial carousel có ảnh chân dung stock (AP-10, AP-11).
