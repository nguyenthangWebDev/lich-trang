# Vầng Trăng

Trang giới thiệu Vầng Trăng, ứng dụng lịch âm Việt cho iPhone và Android.

Trang tĩnh, không cần bước dựng. Chạy thử trên máy:

```bash
python3 -m http.server 8000
```

rồi mở `http://localhost:8000`.

- `index.html`, `style.css`: nội dung và giao diện.
- `trang.js`: vầng trăng WebGL (có bản dự phòng cho máy không có WebGL), lịch âm, con giáp bằng sao, đèn giấy.
- `moon.js`, `data.js`: bản đồ mặt trăng, lịch âm 1930–2100 và nét vẽ mười hai con giáp, lấy từ app.
- `le.js`, `le/`: trời ngày lễ, cành đào nở dần và các vật treo quanh trăng, hình lấy từ app.
- `hinh/*.svg`: hình nhỏ của từng ngày lễ và việc nhà, lấy từ app.
- `man-*.webp`, `widget-*.webp`: ảnh chụp màn hình thật từ bản Android, tên người là ví dụ.

Chữ Phudu và nét rồng, ngựa của Noto Emoji dùng theo giấy phép SIL Open Font 1.1.

Ảnh xem trước khi chia sẻ đường dẫn: `xem-truoc.jpg`, 1200 × 630.
