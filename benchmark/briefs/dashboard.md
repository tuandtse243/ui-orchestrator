# Benchmark brief · Dashboard / web app

## Phạm vi benchmark
- Loại: dashboard / web app (ứng dụng nội bộ)
- Trang trong phạm vi: **danh sách đơn hàng + chi tiết đơn hàng**
- 4 trạng thái bắt buộc cho màn hình danh sách: **loading, empty, error, nhiều dòng (≥200)**
- Viewport chụp: 1440 / 768 / 375
- Ngôn ngữ site: tiếng Anh

## Nguồn
Synthetic JD (tự viết theo dạng JD Upwork phổ biến, không lấy từ khách thật). Không có tên khách, email hay URL công ty. Có thể thay bằng JD thật đã ẩn danh hóa; giữ nguyên mục "Phạm vi benchmark".

## Job description (nguyên văn)

**Title:** UI/UX + React developer for order management dashboard (wholesale coffee roaster)

We are a wholesale coffee roaster supplying ~300 cafés and offices. Orders come in by email, phone and a basic web form, and our operations team (4 people) tracks them in spreadsheets. We're building an internal order management dashboard and need the frontend designed and built.

Users: the ops team, using it all day on desktop (large monitors), sometimes on a tablet in the warehouse while packing. They need to scan many orders quickly and act fast.

Screens needed for this phase:
1. Orders list — table of orders with: order #, customer (café name), order date, delivery date, items count, total (USD), status (New, Roasting, Packed, Shipped, Delivered, Cancelled), payment status (Paid, Unpaid, Overdue). Search, filter by status/payment/delivery date, sort, bulk select to change status. Must handle hundreds of orders without feeling cluttered.
2. Order detail — customer info, delivery address and window, line items (coffee name, roast, bag size, quantity, price), order notes, status timeline, actions: change status, mark paid, print packing slip.

The backend API isn't ready — use mock data and make it easy to plug in later. Must show proper loading, empty, and error states.

Look: functional, dense but readable, not a generic admin template. Keyboard friendly would be great.

Stack: Next.js + TypeScript. No component library license costs please (open source ok).
