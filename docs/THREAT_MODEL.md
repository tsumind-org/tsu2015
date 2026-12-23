# Mô hình đe doạ Tsu 2015

Cập nhật 24/12/2026. Tài sản cần giữ: diện mạo website, lời lưu bút, quyền quản trị, dữ liệu của người gửi.

| Mối đe doạ | Biện pháp | Kiểm ở |
| --- | --- | --- |
| Chèn mã qua lời lưu bút (XSS) | Chặn HTML ở máy chủ; giao diện chỉ dùng `textContent`; CSP không `unsafe-*`; Trusted Types ở mọi trang trừ `/guestbook/` | `tests-worker/luu-but.test.ts`, `tests/e2e/luu-but.spec.ts` |
| Rác, quảng cáo | Turnstile phía máy chủ có đối chiếu tên miền; 3 lời mỗi giờ; chặn liên kết; duyệt trước khi hiện | `tests-worker/luu-but.test.ts` |
| Làm nghẽn API hoặc WebSocket | 120 yêu cầu mỗi phút mỗi IP; 12 kết nối mỗi IP; trần 5.000 kết nối; khách không gửi được tin | như trên |
| Bơm rác vào bảng lượt xem | Chỉ đếm đường dẫn có trang thật | như trên |
| Vượt Access vào trang quản trị | Worker tự kiểm JWT (chữ ký, aud, iss, hạn, email) ở mọi yêu cầu; thiếu cấu hình thì 503; `workers.dev` tắt | `tests-worker/quan-tri/` |
| Chiếm phiên quản trị | Xoá đòi ứng dụng Access thứ hai, đăng nhập trong 15 phút | như trên |
| Giả yêu cầu từ website khác (CSRF) | Kiểm `Origin`, `Sec-Fetch-Site`, header riêng, kiểu nội dung | như trên |
| Sửa dấu vết | Nhật ký chuỗi băm, trigger chặn sửa và xoá, nút kiểm toàn vẹn | như trên |
| Tệp độc giả ảnh, lộ vị trí chụp | Kiểm byte đầu tệp, bỏ siêu dữ liệu và phần nối đuôi, `nosniff`, CSP cấm mọi thứ cho `/media/` | như trên |
| Lộ địa chỉ IP của khách | Không lưu IP; mã HMAC đổi theo ngày; tắt nhật ký từng lượt gọi của Worker | `tests-worker/luu-but.test.ts` |
| Mã quản trị lọt vào website công khai | Hai bản dựng, cổng quét `dist/` | `scripts/dung-quan-tri.ts` |
| Bộ đệm bị đầu độc | API `no-store`; service worker bỏ qua `/api`, `/media`; tệp có băm mới lưu lâu | `tests/e2e/tim-kiem.spec.ts` |
| Phụ thuộc bị cài mã độc | Khoá phiên bản, `npm ci --ignore-scripts`, Dependabot có thời gian chờ, ghim SHA cho Actions | `.github/` |

## Rủi ro còn lại, đã chấp nhận

- **`npm audit` còn 1 lỗ hổng mức thấp** ở công cụ dựng, không vào bản chạy. Theo dõi qua Dependabot.
- **`security.txt` chưa ký**: chưa có khoá ký của `security@tsumind.com`.
- **Bảng băm có thể dựng lại nếu lộ cả bí mật và CSDL trong cùng ngày.** Không gian IPv4 nhỏ. Giảm nhẹ bằng xoá sau khoảng 24 giờ.
- **Chuỗi băm không chống được người có quyền ghi CSDL và tính lại cả chuỗi.** Nó phát hiện sửa lẻ, không thay được bản sao ngoài.
- **Access là lớp đăng nhập duy nhất của trang quản trị.** Mất hộp thư hoặc phiên Access là mất trang quản trị. Bù bằng MFA của
  Access, danh sách email là bí mật và phiên 15 phút cho thao tác xoá.
- **`/guestbook/` không có Trusted Types** vì script Turnstile của bên thứ ba.
- **Từ thô tục viết lách vẫn lọt bộ lọc.** Người duyệt là lớp quyết định.
