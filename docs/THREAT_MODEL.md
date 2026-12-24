# Mô hình đe doạ Tsu 2015

Cập nhật 24/12/2026. Tài sản cần giữ: diện mạo website, đường triển khai, sự riêng tư của khách. Website không có biểu mẫu, đăng nhập hay trang quản
trị (ADR-0007).

| Mối đe doạ | Biện pháp | Kiểm ở |
| --- | --- | --- |
| Chèn mã (XSS) | Trang tĩnh, không nhận nội dung của khách; CSP không `unsafe-*`, không nguồn ngoài; Trusted Types ở mọi trang | `tests/headers.test.ts` |
| Làm nghẽn API hoặc WebSocket | 120 yêu cầu mỗi phút mỗi IP; 12 kết nối mỗi IP; trần 5.000 kết nối; khách không gửi được tin | `tests-worker/truc-tiep.test.ts` |
| Bơm rác vào bảng lượt xem | Chỉ đếm đường dẫn có trang thật | như trên |
| Website khác mượn kết nối WebSocket | Kiểm `Origin` | như trên |
| Lộ địa chỉ IP của khách | Không lưu IP; mã HMAC đổi theo ngày, chỉ gắn với kết nối đang mở; tắt nhật ký từng lượt gọi của Worker | như trên |
| Bộ đệm bị đầu độc | API `no-store`; service worker bỏ qua `/api`; tệp có băm mới lưu lâu | `tests/e2e/tim-kiem.spec.ts` |
| Chiếm quyền sửa mã nguồn hoặc triển khai | Token chỉ ở environment `production`, chỉ nhánh `main` dùng được; quyền hẹp, hạn 90 ngày | `docs/HA_TANG.md` mục 1 |
| Phụ thuộc bị cài mã độc | Khoá phiên bản, `npm ci --ignore-scripts`, Dependabot có thời gian chờ, ghim SHA cho Actions | `.github/` |

## Rủi ro còn lại, đã chấp nhận

- **Ai gộp được PR vào `main` là đổi được website.** Tài khoản GitHub của chủ dự án là lớp giữ duy nhất, nên phải bật xác minh hai bước.
- **`npm audit` có thể còn lỗ hổng mức thấp** ở công cụ dựng, không vào bản chạy. Theo dõi qua Dependabot.
- **`security.txt` chưa ký**: chưa có khoá ký của `security@tsumind.com`.

## OpenSSF Scorecard

Lượt đầu 24/12/2026: 6.5/10. Mọi mục về mã và chuỗi cung ứng đạt 10. Các mục chưa đủ điểm, không mục nào là lỗ hổng. Cảnh báo tương ứng ở
Code scanning đã đóng kèm lý do dưới đây; điểm công bố của Scorecard không đổi vì việc đóng này:

| Mục | Vì sao còn | Khi nào hết |
| --- | --- | --- |
| Maintained | Repo mới dưới 90 ngày | tự hết khi repo đủ tuổi và còn hoạt động |
| CII-Best-Practices | Đã đạt mức *passing* (hồ sơ 18666); mục này chỉ đủ 10 điểm ở mức *gold* | chấp nhận |
| Branch-Protection | `main` đã bắt buộc PR và CI xanh; chủ dự án chọn không đòi người duyệt | chấp nhận |
| Code-Review | Dự án một người, không có người duyệt thứ hai | chấp nhận |
| Fuzzing | Đã có kiểm thử ngẫu nhiên bằng fast-check (`tests/ngau-nhien.test.ts`) cho tìm kiếm, HTML, dữ liệu nhúng, tệp ảnh | tự hết ở lượt chấm sau |
