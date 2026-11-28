# Blind compare (task 4.3)

1. Tạo dữ liệu từ hai thư mục ảnh (cùng cấu trúc tên file càng tốt để ghép cặp):
   ```bash
   node benchmark/compare/make-data.mjs --brief landing \
     --a projects/<slug>/qa/iter-03 --a-label skill \
     --b benchmark/baseline/landing/shots --b-label baseline
   ```
2. Mở `benchmark/compare/index.html` trong browser. Nhãn X/Y được random lại mỗi lần mở.
3. Chỉ các ảnh có ở cả hai bên (cùng đường dẫn tương đối) được hiển thị; nhãn nguồn nằm trong `reveal.js`, chỉ được tải sau khi chọn.
4. Chọn X / Y / ngang nhau, ghi lý do, gửi → trang giải mã và cho tải bản ghi JSON. Lưu bản ghi vào `benchmark/runs/`.

`data.js` sinh ra không được commit cho project khách (ảnh nằm trong `projects/`).
