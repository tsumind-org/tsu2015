# PHIẾU BÀN GIAO - P9 chờ gộp và triển khai

- **Mã phiếu**: BG-0028
- **Từ**: agent-tsu2015 - **Đến**: phiên kế tiếp của repo
- **Thời điểm**: 24/12/2026
- **Trạng thái**: ĐÃ ĐÓNG 24/12/2026
- **Nhánh git**: `feat/p9-nghiem-thu` (đầu chuỗi PR #4 đến #10)

## 1. Đã xong

- Mã của P3 đến P8, tài liệu của P9. Số liệu: `docs/NGHIEM_THU.md`.
- Rà một cổng đăng nhập (LOGIN1): `check-central-login.sh` không thấy nghi vấn. Khách không có tài khoản; quản trị dùng Cloudflare Access.

## 2. Việc tiếp theo

- [x] Khi CI chạy được: chờ xanh rồi gộp lần lượt #4, #5, #6, #7, #8, #9, #10; mỗi lần gộp xong đổi base của PR kế về `main`.
- [x] Chủ dự án nạp token rồi chạy `npm run trien-khai` từ `origin/main` (`docs/HA_TANG.md` mục 1, 2).
- [x] Đo production theo mục "Chưa kiểm" của `docs/NGHIEM_THU.md`, bổ sung số liệu.
- [x] Sửa ngày ở `CHANGELOG.md`, nâng `version` lên 1.0.0, tag `v1.0.0` và Release.
- [x] Trang quản trị: không làm, đã gỡ (ADR-0007).
- [x] Gửi phiếu sang repo `tsumind` để thêm liên kết ở trang ứng dụng (`WEB-0048`).

## 3. Lưu ý

- Chạy e2e riêng, không cùng lúc với cổng khác.
- WebKit chỉ chạy được ở CI (máy thiếu thư viện hệ thống).

## Kết quả (phiên nhận điền)

- v1.0.0 đã chạy. Chủ dự án chọn sửa nội dung trong mã nguồn rồi triển khai, không cần quản trị: v1.1.0.
