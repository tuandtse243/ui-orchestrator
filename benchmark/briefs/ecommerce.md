# Benchmark brief · E-commerce

## Phạm vi benchmark
- Loại: e-commerce (có luồng giao dịch)
- Trang trong phạm vi: **trang chủ + trang chi tiết sản phẩm (PDP)**
- Trạng thái cần có trên PDP: hết hàng (disabled), thêm vào giỏ thành công, lỗi thêm vào giỏ
- Viewport chụp: 1440 / 768 / 375
- Ngôn ngữ site: tiếng Anh (thị trường Mỹ + Canada)

## Nguồn
Synthetic JD (tự viết theo dạng JD Upwork phổ biến, không lấy từ khách thật). Không có tên khách, email hay URL công ty. Có thể thay bằng JD thật đã ẩn danh hóa; giữ nguyên mục "Phạm vi benchmark".

## Job description (nguyên văn)

**Title:** Designer/developer for a small-batch skincare store (homepage + product page) in Next.js

We're a two-person skincare brand making small-batch products for sensitive and reactive skin. Fragrance-free, minimal ingredient lists, made in our own studio. We currently sell through a marketplace and want our own storefront.

Customers: mostly women 25–45 with sensitive skin or eczema who read ingredient labels carefully and have been burned by "clean beauty" marketing. They want to know exactly what's in a product and whether it suits their skin.

Product line (launch): 6 products — cleanser, toner, 2 serums, moisturizer, balm. Price range $18–$46. Each product has a full ingredient list (INCI), skin type suitability, size in ml, and how to use.

What we need now:
1. Homepage: introduce the brand and the "only what your skin needs" idea, show the product line, explain our ingredient philosophy, shipping info (free shipping over $50 in US/CA).
2. Product detail page: gallery, price, size, add to cart, full ingredient list that is easy to read, "suitable for" info, how to use. Needs out-of-stock state.

Checkout will be handled by Shopify's headless API later — for now just the frontend with mock data.

We do have real product photos (white background + a few lifestyle shots) — use placeholders for now. We don't have reviews yet; we'll add them later.

Please avoid the generic beige-minimal-serif look that every skincare brand uses. Still needs to feel calm and clinical-honest.

Stack: Next.js, TypeScript. Mobile matters most (70% of our marketplace traffic is mobile).
