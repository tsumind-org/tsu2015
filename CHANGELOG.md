# Nhật ký thay đổi

Theo [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), đánh số theo SemVer.

## Chưa phát hành

## [2.0.1] - 24/12/2026

### Thêm

- Kiểm thử ngẫu nhiên cho tìm kiếm, đọc HTML, dữ liệu nhúng và tệp ảnh.

### Sửa

- Trang tìm kiếm: gõ các từ lồng nhau không còn làm chữ tô sáng bị lặp.

## [2.0.0] - 24/12/2026

### Đổi

- Giao diện mới cho toàn bộ website (ADR-0008): một khung chung, mỗi đồ án một màu nhấn, phông Be Vietnam Pro và Lora.
- Chế độ Sáng, Tối, Hệ thống.
- Trang đồ án chỉ còn nội dung năm 2015; ghi công ảnh, văn bản, phông gom ở trang Về đồ án.
- Hiệu ứng năm 2015 gom về trang Hiệu ứng.
- Ảnh chia sẻ mới, trang tải nhẹ hơn.

### Gỡ

- Bố cục bảng, nền vàng, quảng cáo giả lập và các đoạn giới thiệu viết thêm.
- Xoá các lời gửi qua biểu mẫu lưu bút cũ khỏi cơ sở dữ liệu.

## [1.1.1] - 24/12/2026

### Đổi

- Bỏ khỏi các trang phần giải thích lý do thay, gỡ nội dung so với bản 2015. Tên tác giả, nguồn và giấy phép vẫn giữ.

## [1.1.0] - 24/12/2026

### Đổi

- Mọi nội dung sửa trong mã nguồn rồi triển khai (ADR-0007).
- Sổ lưu bút thành trang tĩnh, đọc từ `src/content/luu-but.json`.
- CI và triển khai chạy Node 26; nâng TypeScript 6, Playwright 1.66 và các công cụ kiểm thử.

### Gỡ

- Trang quản trị, biểu mẫu gửi lưu bút, Turnstile, thông báo động, kho ảnh R2.

### Sửa

- Thanh nút trình chiếu ở `/effects/` không còn đẩy trang khi hiện ra.

## [1.0.0] - 24/12/2026

Bản đầu tiên, chạy ở <https://2015.tsumind.com>.

### Thêm

- Ba website đồ án 2015 (13 trang), trang cổng và trang "Về đồ án".
- Hiệu ứng thay Flash bằng Canvas và CSS, phòng hiệu ứng, nút tắt hiệu ứng.
- Sổ lưu bút có duyệt trước, bộ đếm truy cập và số người đang xem theo thời gian thực.
- Trang quản trị ở Worker riêng, sau Cloudflare Access, có nhật ký chuỗi băm.
- Tìm kiếm không dấu, dữ liệu có cấu trúc, ảnh chia sẻ, đọc lại khi mất mạng.
- Chính sách dữ liệu cá nhân, điều khoản, `security.txt`.
- CI, quét bảo mật và script triển khai.
- Giấy phép AGPL-3.0-only cho mã nguồn.
- Dữ liệu trong SQLite của Durable Object, triển khai tự động từ `main`.

### Sửa

- Liên kết bị dính vào chữ đứng trước khi HTML được nén.
