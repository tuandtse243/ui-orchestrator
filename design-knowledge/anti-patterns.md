# Anti-pattern library

Dùng bởi critic (lăng kính anti-slop) và bởi `design-direction` khi tự kiểm tra trước Gate B. Câu hỏi luôn là: **lựa chọn này có lý do và có thuộc riêng về ngành / brand này không?** Không mục nào là lệnh cấm một style. Một lựa chọn trùng dấu hiệu nhưng khớp **Ngoại lệ** và có lý do ghi trong `direction.md` hoặc brief thì **không** bị đánh dấu.

Mỗi mục: **Dấu hiệu** (thấy được trong ảnh chụp hoặc code), **Tác hại**, **Ngoại lệ** (khi nào nó KHÔNG phải lỗi). Khi critic dẫn một mục, ghi mã `AP-NN`.

Nguồn ban đầu: handover §6.1. Thêm mục mới chỉ qua quy trình promote lesson (≥2 project + người dùng duyệt, đã ẩn danh hóa).

---

### AP-01 Hero căn giữa trên nền gradient chung chung
- **Dấu hiệu:** Headline + subhead + 2 nút căn giữa, nền gradient tím/xanh hoặc mesh, không có hình ảnh sản phẩm hay bằng chứng nào trong màn hình đầu.
- **Tác hại:** Trông như mọi SaaS template; màn hình đầu không nói sản phẩm làm gì cho ai; khách hàng không phân biệt được brand.
- **Ngoại lệ:** Sản phẩm thật sự trừu tượng chưa có giao diện để show và direction chọn typography làm nhân vật chính; hoặc gradient lấy từ màu nhận diện đã có của khách (ghi trong brief/direction).

### AP-02 Một lưới card lặp ở mọi section
- **Dấu hiệu:** ≥3 section trên cùng trang dùng cùng lưới 3 cột card icon + tiêu đề + đoạn văn.
- **Tác hại:** Mất nhịp trang, mọi nội dung có cùng trọng lượng, người đọc lướt qua tất cả.
- **Ngoại lệ:** Trang danh mục / catalogue nơi lưới là bản chất nội dung (sản phẩm, bài viết); hoặc tối đa 2 lần với nội dung thật sự song song (spec design-build: một composition không quá 2 lần/trang).

### AP-03 Gradient ngẫu nhiên không có lý do brand
- **Dấu hiệu:** Gradient trên nút, chữ, viền hoặc nền mà màu không có trong palette của direction.
- **Tác hại:** Làm loãng palette, giảm contrast khó đo, dấu hiệu "AI làm".
- **Ngoại lệ:** Gradient lấy từ vật liệu / bao bì / ảnh sản phẩm thật đã ghi trong direction; gradient chức năng (fade che nội dung cuộn, skeleton loading).

### AP-04 Glassmorphism không có mục đích
- **Dấu hiệu:** Panel mờ trong suốt + backdrop-blur + viền trắng mảnh đặt trên nền ảnh hoặc blob màu, nhiều lớp.
- **Tác hại:** Contrast chữ không ổn định (gate contrast thường không quyết được), tốn hiệu năng, che nội dung phía sau mà không có lý do.
- **Ngoại lệ:** Lớp nổi trên nội dung động cần giữ ngữ cảnh phía sau (thanh điều hướng trên video/bản đồ, overlay điều khiển media); sản phẩm có ngôn ngữ thị giác của nền tảng dùng chất liệu này (app cho hệ sinh thái Apple) và đã ghi trong direction. Chữ trên lớp mờ vẫn phải qua gate contrast.

### AP-05 Bo góc quá mức, đồng loạt
- **Dấu hiệu:** Mọi thứ (card, nút, ảnh, input, section) cùng bo góc lớn ≥ 20px, kể cả bảng dữ liệu và ảnh sản phẩm.
- **Tác hại:** Mọi thành phần trông như nhau, mất cảm giác chính xác cần cho tài chính/y tế/dashboard; lãng phí diện tích ở mật độ dày.
- **Ngoại lệ:** Brand dành cho trẻ em, tiêu dùng thân thiện, hoặc direction chọn hình khối mềm làm chủ đề và vẫn phân cấp bán kính (radius token khác nhau theo cấp).

### AP-06 Typography mặc định không hợp brand
- **Dấu hiệu:** Inter / system-ui / Roboto cho cả headline lẫn body mà direction không giải thích; thang chữ đều đặn không có điểm nhấn; độ dài dòng > 90 ký tự.
- **Tác hại:** Mất cá tính, không truyền được cảm xúc mục tiêu.
- **Ngoại lệ:** Dashboard / công cụ nội bộ nơi độ đọc số liệu và tốc độ quét quan trọng hơn cá tính (font hệ thống hoặc grotesk trung tính là lựa chọn đúng); brand đã có guideline dùng font đó.

### AP-07 Blob, hình trang trí ngẫu nhiên
- **Dấu hiệu:** Hình tròn mờ, sóng, dot pattern, squiggle rải ở góc section, không liên quan nội dung.
- **Tác hại:** Gây nhiễu, dấu hiệu template, làm mobile chật.
- **Ngoại lệ:** Hình khối rút ra từ logo, sản phẩm hay ngành (ví dụ đường cắt của răng cho nha khoa, vân hạt cà phê cho roaster) và được dùng nhất quán như một hệ.

### AP-08 Animation quá mức
- **Dấu hiệu:** Mọi section fade/slide-in khi cuộn; parallax nhiều lớp; số đếm chạy; con trỏ tùy biến; animation lặp vô hạn trên phần tử trang trí.
- **Tác hại:** Chậm tiếp cận nội dung, khó chịu cho người nhạy chuyển động, ảnh chụp critique có vùng trống, gate reduced-motion trượt.
- **Ngoại lệ:** Site creative/portfolio mà motion là sản phẩm (profile creative), với phương án reduced-motion đầy đủ; motion chức năng (phản hồi thao tác, chuyển trạng thái, loading) luôn được phép.

### AP-09 Spacing không nhất quán
- **Dấu hiệu:** Khoảng cách giữa các section/khối khác nhau không theo thang; giá trị px lẻ (13, 27, 45) trong code; lề trái các khối không thẳng.
- **Tác hại:** Trông "gần đúng", thiếu chuyên nghiệp; khó bảo trì.
- **Ngoại lệ:** Khoảng cách lệch có chủ đích để nhóm nội dung (gần hơn trong nhóm, xa hơn giữa nhóm) — vẫn phải lấy từ token spacing.

### AP-10 Ảnh stock chung chung
- **Dấu hiệu:** Người cười nhìn laptop, bắt tay, văn phòng kính, ảnh 3D abstract; ảnh không cho thấy sản phẩm, người dùng thật hay bối cảnh ngành.
- **Tác hại:** Mất niềm tin, không truyền đạt gì; khách nhận ra ngay là stock.
- **Ngoại lệ:** Không có. Khi chưa có ảnh thật dùng **placeholder có art direction** (tỉ lệ, crop, tông, mô tả ảnh cần có) như spec design-direction yêu cầu; ảnh AI-gen phải ghi rõ là minh họa.

### AP-11 Bằng chứng bịa: testimonial, logo, số liệu, giải thưởng
- **Dấu hiệu:** Testimonial có tên người, logo "trusted by", "10,000+ customers", "99.9% uptime", sao đánh giá, mà brief không cung cấp.
- **Tác hại:** Sai sự thật, rủi ro pháp lý và uy tín cho khách; vi phạm spec design-content.
- **Ngoại lệ:** Không có. Chỗ cần bằng chứng hiện placeholder "Cần … từ khách" và thêm câu hỏi vào ledger.

### AP-12 Placeholder / copy chung chung lặp lại
- **Dấu hiệu:** Lorem ipsum; headline áp được cho mọi sản phẩm ("Unlock your full potential", "The future of X"); cùng một câu mô tả lặp ở nhiều card.
- **Tác hại:** Không nói được sản phẩm làm gì cho ai; critic và khách không đánh giá được bố cục với nội dung thật.
- **Ngoại lệ:** Không có ở direction và build. Placeholder chỉ được dùng cho bằng chứng/ảnh còn thiếu và phải ghi rõ cần gì.

### AP-13 Thứ bậc nội dung yếu
- **Dấu hiệu:** Nhiều phần tử cùng cỡ/độ đậm tranh nhau; CTA chính không nổi hơn CTA phụ; trong bảng, cột quan trọng (trạng thái, số tiền) không nổi.
- **Tác hại:** Người dùng không biết đọc gì trước, làm gì tiếp; giảm chuyển đổi và tốc độ xử lý.
- **Ngoại lệ:** Trang tham chiếu/tài liệu nơi các mục ngang hàng thật sự (bảng tra cứu) — nhưng tiêu đề và điều hướng vẫn phải phân cấp.

### AP-14 Desktop-first vỡ trên mobile
- **Dấu hiệu:** Ở 375px: tràn ngang, chữ hero quá nhỏ hoặc quá lớn, nút xếp chồng sát nhau, bảng bị bóp, mục tiêu chạm < 44px, menu che nội dung.
- **Tác hại:** Mất phần lớn người dùng (e-commerce thường > 60% mobile); gate overflow trượt.
- **Ngoại lệ:** Công cụ nội bộ mà brief xác nhận chỉ dùng desktop — vẫn không được tràn ngang, nhưng có thể đơn giản hóa (chuyển bảng thành thẻ, ẩn cột phụ).

### AP-15 Chỉ hero đẹp, các section sau sơ sài
- **Dấu hiệu:** Màn hình đầu có art direction rõ; từ section thứ 3 trở đi là khối chữ + lưới card mặc định, không còn typography/ảnh/nhịp của direction.
- **Tác hại:** Khách xem cả trang sẽ thấy chất lượng tụt; direction không được thực thi.
- **Ngoại lệ:** Không có. Critic so ảnh từng section với direction, không chỉ hero.

### AP-16 Sao chép reference thay vì tổng hợp nguyên tắc
- **Dấu hiệu:** Bố cục, cặp font, palette hoặc hình minh họa gần như trùng một reference card; dùng yếu tố nằm trong `do_not_copy` của card.
- **Tác hại:** Rủi ro bản quyền, không thuộc về brand của khách, mất uy tín.
- **Ngoại lệ:** Pattern UX phổ biến và chuẩn ngành (vị trí giỏ hàng, breadcrumb, bảng có header dính) — đó là quy ước, không phải sao chép, miễn phần thị giác là của direction.

### AP-17 Màu chỉ để trang trí, không mang nghĩa
- **Dấu hiệu:** Màu nhấn dùng cho cả nút, link, nhãn trạng thái và hình trang trí; màu trạng thái (lỗi/thành công) trùng màu brand.
- **Tác hại:** Người dùng không biết cái gì bấm được, trạng thái nào là lỗi; đặc biệt hại ở dashboard.
- **Ngoại lệ:** Brand đơn sắc có chủ đích, khi trạng thái vẫn phân biệt được bằng hình dạng/nhãn chữ, không chỉ bằng màu.

### AP-18 Dashboard kiểu template admin
- **Dấu hiệu:** Sidebar tối + 4 thẻ KPI có sparkline ở đầu mọi trang, biểu đồ donut không ai cần, bảng không có trạng thái rỗng/lỗi.
- **Tác hại:** Đẹp trong ảnh nhưng không phục vụ việc người dùng làm hằng ngày; che việc chính (xử lý đơn, lọc, hành động hàng loạt).
- **Ngoại lệ:** Brief có yêu cầu theo dõi chỉ số thật và người dùng là người ra quyết định cần tổng quan — KPI phải là chỉ số trong brief, không bịa.
