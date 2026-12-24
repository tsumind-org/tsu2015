# Hạ tầng và vận hành Tsu 2015

## 1. Triển khai website

`main` xanh thì job `trien-khai` trong `ci.yml` tự chạy `npm run trien-khai`: dựng, triển khai, sinh `BI_MAT_BAM` lần đầu, rồi kiểm website
đang chạy đúng bản vừa dựng. Bật bằng biến `TRIEN_KHAI=1` của repo. Cách sửa nội dung: `README.md`.

Token chỉ nằm trong **environment `production`** của GitHub (chỉ nhánh `main` dùng được), không lưu ở máy và agent không đọc được.

### Tạo token (chủ dự án làm một lần)

1. Mở <https://dash.cloudflare.com/profile/api-tokens>, chọn **Create token**, rồi tạo từ đầu (**Start from scratch** hoặc **Create Custom Token**).
   Tên: `tsu2015-ci`.
2. Quyền cấp tài khoản, chỉ chọn tài khoản chứa `tsumind.com`: Workers Scripts **Edit**, Account Settings **Read**.
3. Quyền cấp zone, chỉ chọn zone `tsumind.com`: Workers Routes **Edit**, DNS **Edit**, Zone **Read**.
4. Hạn dùng: 90 ngày. Không đặt lọc địa chỉ IP, vì máy chạy của GitHub đổi IP liên tục.
5. Tạo rồi sao chép token (chỉ hiện một lần). Account ID nằm ở **Workers & Pages** > **Account Details**.
6. Trong repo GitHub: **Settings** > **Environments** > **production** > **Add environment secret**, thêm `CLOUDFLARE_API_TOKEN` và
   `CLOUDFLARE_ACCOUNT_ID`.

### Chạy tay khi cần

```
npm run trien-khai -- --thu     # đóng gói thử, không gửi gì
npm run trien-khai              # từ đúng commit của origin/main, cần hai biến CLOUDFLARE_* ở trên
```

## 2. Quay lại bản cũ, khôi phục dữ liệu

- Bản triển khai: `npx wrangler rollback --name tsu2015`. Lược đồ chỉ thêm nên bản cũ vẫn chạy với CSDL mới.
- Dữ liệu: SQLite của Durable Object quay lại được thời điểm bất kỳ trong 30 ngày, nhưng phải triển khai tạm một đoạn mã gọi
  `ctx.storage.getBookmarkForTime` và `ctx.storage.onNextSessionRestoreBookmark`, rồi gỡ ra.

## 3. Yêu cầu về dữ liệu cá nhân

Yêu cầu tới `privacy@tsumind.com`. Lời đang hiện: xoá khỏi `src/content/luu-but.json` rồi triển khai; lịch sử git vẫn còn bản cũ, nên chỉ đăng lời
mà người gửi đồng ý cho công khai. Lời gửi qua biểu mẫu cũ: nằm trong bảng `luu_but` của Durable Object, xoá bằng một bước mới ở `LUOC_DO`.
Phản hồi trong 2 ngày làm việc, xoá trong 20 ngày.

## 4. Tài nguyên đã gỡ

Ngày 24/12/2026 đã xoá widget Turnstile `tsu2015`, secret `TURNSTILE_SECRET` và bucket R2 `tsu2015-anh` (chủ dự án xoá). Quay về v1.0.0 thì phải tạo lại
cả ba; script triển khai của bản đó tự tạo.

## 5. Không có trong repo này

- **Staging**: thay bằng `npm run preview` với Durable Object cục bộ.
- **WAF, DNS, chuyển hướng cấp zone**: thuộc repo hạ tầng của `tsumind.com`.
- **CodeQL, secret scanning**: cấu hình ở GitHub, đã bật.
- **Bảo vệ `main`**: ruleset `main-protection` ở GitHub, bật 24/12/2026. Bắt buộc PR, 5 job kiểm của `ci.yml` xanh, nhánh cập nhật với `main`, thảo luận đã giải
  quyết; 0 người duyệt, 0 bypass, cấm xoá và đẩy ép. Đổi tên job trong `ci.yml` thì phải sửa ruleset cùng lúc, nếu không mọi PR bị kẹt.
