# Hạ tầng và vận hành Tsu 2015

## 1. Triển khai website

`main` xanh thì job `trien-khai` trong `ci.yml` tự chạy `npm run trien-khai`: tạo R2, widget Turnstile nếu chưa có,
triển khai, sinh `BI_MAT_BAM` lần đầu, rồi kiểm website đang chạy đúng bản vừa dựng. Bật bằng biến `TRIEN_KHAI=1` của repo.

Token chỉ nằm trong **environment `production`** của GitHub (chỉ nhánh `main` dùng được), không lưu ở máy và agent không đọc được.

### Tạo token (chủ dự án làm một lần)

Dùng **User API token**, không dùng account-owned token: loại đó chưa hỗ trợ Turnstile.

1. Mở <https://dash.cloudflare.com/profile/api-tokens>, chọn **Create token**, rồi tạo từ đầu (**Start from scratch** hoặc **Create Custom Token**).
   Tên: `tsu2015-ci`.
2. Quyền cấp tài khoản, chỉ chọn tài khoản chứa `tsumind.com`: Workers Scripts **Edit**, Workers R2 Storage **Edit**,
   Turnstile **Edit**, Account Settings **Read**.
3. Quyền cấp zone, chỉ chọn zone `tsumind.com`: Workers Routes **Edit**, DNS **Edit**, Zone **Read**.
4. Hạn dùng: 90 ngày. Không đặt lọc địa chỉ IP, vì máy chạy của GitHub đổi IP liên tục.
5. Tạo rồi sao chép token (chỉ hiện một lần). Account ID nằm ở **Workers & Pages** > **Account Details**.
6. Trong repo GitHub: **Settings** > **Environments** > **production** > **Add environment secret**, thêm `CLOUDFLARE_API_TOKEN` và
   `CLOUDFLARE_ACCOUNT_ID`.

R2 phải được bật sẵn cho tài khoản (**Storage & databases** > **R2** > **Overview**).

### Chạy tay khi cần

```
npm run trien-khai -- --thu     # đóng gói thử, không gửi gì
npm run trien-khai              # từ đúng commit của origin/main, cần hai biến CLOUDFLARE_* ở trên
```

## 2. Turnstile cho sổ lưu bút

Script tự tạo widget `tsu2015` (chế độ Managed, chỉ cho `2015.tsumind.com`) và gửi secret thẳng từ Cloudflare sang Worker. Token thiếu
quyền Turnstile thì sổ lưu bút chỉ đọc; phần còn lại của website chạy bình thường.

## 3. Trang quản trị

Tên miền `quantri-2015.tsumind.com` (ngoại lệ ở ADR-0037 mục 7 của bộ quy ước, chờ gộp). Access tạo trước, Worker triển khai sau. Chủ dự án
làm một lần:

1. Cloudflare Dashboard > **Zero Trust**. Nhóm đã có (đang che `console.tsumind.com`) thì dùng lại, không tạo mới. Tên nhóm có dạng `<nhóm>.cloudflareaccess.com`.
2. Thêm nhà cung cấp đăng nhập Google hoặc GitHub; tài khoản đó phải đang bật xác minh hai bước. Bật MFA độc lập của Access nếu tài khoản có.
3. **Access controls** > **Applications**, tạo ứng dụng self-hosted `tsu2015-quan-tri`: tên miền `quantri-2015.tsumind.com`, đường dẫn để
   trống, phiên 24 giờ.
4. Tạo ứng dụng thứ hai `tsu2015-quan-tri-nhay`: cùng tên miền, đường dẫn `api/sensitive`, phiên 15 phút.
5. Cả hai ứng dụng: policy **Allow**, **Include** > **Emails** > đúng email quản trị. Chỉ bật nhà cung cấp ở bước 2, **tắt One-time PIN**.
6. Repo GitHub > **Settings** > **Environments** > **production**:
   - secret `EMAIL_QUAN_TRI`: đúng email ở bước 5, nhiều email thì cách nhau bằng dấu phẩy.
   - biến `ACCESS_NHOM` (tên nhóm đầy đủ), `ACCESS_AUD` (Application Audience Tag của ứng dụng thứ nhất), `ACCESS_AUD_NHAY` (của ứng dụng
     thứ hai).
   - biến `QUAN_TRI_MIEN` = `quantri-2015.tsumind.com`. Đặt biến này **sau cùng**: có nó thì CI bắt đầu triển khai trang quản trị.

Lần `main` xanh kế tiếp, CI triển khai Worker rồi kiểm khách không có thẻ bị đúng hai ứng dụng Access chặn. Thiếu cấu hình thì Worker trả
503. AUD và tên nhóm không phải bí mật (Access tự đưa vào địa chỉ đăng nhập); email thì là bí mật.

**Cửa khẩn cấp** khi Access hỏng: khoá sổ lưu bút bằng cách xoá secret `TURNSTILE_SECRET` của Worker `tsu2015` ở Cloudflare Dashboard (sổ thành
chỉ đọc), rồi sửa Access. Trong mã không có tài khoản cửa sau.

## 4. Quay lại bản cũ, khôi phục dữ liệu

- Bản triển khai: `npx wrangler rollback --name tsu2015`. Lược đồ chỉ thêm nên bản cũ vẫn chạy với CSDL mới.
- Dữ liệu: SQLite của Durable Object quay lại được thời điểm bất kỳ trong 30 ngày, nhưng phải triển khai tạm một đoạn mã gọi
  `ctx.storage.getBookmarkForTime` và `ctx.storage.onNextSessionRestoreBookmark`, rồi gỡ ra.

## 5. Yêu cầu của người gửi lưu bút

Yêu cầu tới `privacy@tsumind.com`: tìm theo tên, nội dung, thời điểm trong trang quản trị, rồi xoá với lý do "Người gửi yêu cầu". Phản hồi
trong 2 ngày làm việc, xoá trong 20 ngày. Lời đã xoá rời khỏi bản sao khôi phục sau tối đa 30 ngày.

## 6. Không có trong repo này

- **Staging**: chỉ dùng khi có Access che; hiện thay bằng `npm run preview` với R2, Durable Object cục bộ.
- **WAF, DNS, chuyển hướng cấp zone**: thuộc repo hạ tầng của `tsumind.com`.
- **CodeQL, secret scanning**: cấu hình ở GitHub, đã bật.

## 7. Bảo vệ nhánh `main` và tag (chủ dự án làm một lần)

Repo > **Settings** > **Rules** > **Rulesets** > **New ruleset**.

1. **New branch ruleset**, tên `main-bao-ve`, trạng thái **Active**, đích **Default branch**. Bật:
   - **Restrict deletions** và **Block force pushes**.
   - **Require a pull request before merging**, số lượt duyệt **0** (dự án một người, đòi duyệt thì không ai gộp được).
   - **Require status checks to pass**, thêm năm mục: `Quy ước, bí mật, quét mã`, `Kiểu, đơn vị, dựng, HTML`, `E2E chromium`, `E2E firefox`, `E2E webkit`.
2. **New tag ruleset**, tên `release-tags`, trạng thái **Active**, đích `v*`. Bật **Restrict updates**, **Restrict deletions**, **Block force pushes**.
