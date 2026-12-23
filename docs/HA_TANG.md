# Hạ tầng và vận hành Tsu 2015

## 1. Triển khai website

`main` xanh thì job `trien-khai` trong `ci.yml` tự chạy `npm run trien-khai`: tạo D1, R2, widget Turnstile nếu chưa có, chạy migration,
triển khai, sinh `BI_MAT_BAM` lần đầu, rồi kiểm website đang chạy đúng bản vừa dựng. Bật bằng biến `TRIEN_KHAI=1` của repo.

Token chỉ nằm trong **environment `production`** của GitHub (chỉ nhánh `main` dùng được), không lưu ở máy và agent không đọc được.

### Tạo token (chủ dự án làm một lần)

Dùng **User API token**, không dùng account-owned token: loại đó chưa hỗ trợ Turnstile.

1. Mở <https://dash.cloudflare.com/profile/api-tokens>, chọn **Create token**, rồi tạo từ đầu (**Start from scratch** hoặc **Create Custom Token**).
   Tên: `tsu2015-ci`.
2. Quyền cấp tài khoản, chỉ chọn tài khoản chứa `tsumind.com`: Workers Scripts **Edit**, D1 **Edit**, Workers R2 Storage **Edit**,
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

Chỉ làm sau khi chủ dự án duyệt tên miền (ADR-0004 mục 2). Thứ tự quan trọng: Access trước, Worker sau.

1. Zero Trust > Access > Applications, tạo ứng dụng self-hosted thứ nhất phủ cả tên miền, phiên tối đa 24 giờ.
2. Tạo ứng dụng thứ hai phủ đường `api/sensitive`, phiên 15 phút.
3. Cả hai: policy Allow theo đúng email chủ dự án; tắt One-time PIN; chỉ dùng nhà cung cấp đăng nhập có xác minh hai bước; bật MFA độc
   lập của Access.
4. Đặt biến `QUAN_TRI_MIEN`, `ACCESS_NHOM`, `ACCESS_AUD` (ứng dụng thứ nhất), `ACCESS_AUD_NHAY` (ứng dụng thứ hai), rồi chạy
   `npm run trien-khai -- --quan-tri`. Script dừng nếu tên miền chưa nằm sau Access.
5. `npx wrangler secret put EMAIL_QUAN_TRI --config wrangler.trien-khai-quan-tri.json`.

**Cửa khẩn cấp** khi Access hỏng: chủ dự án vào thẳng Cloudflare Dashboard > D1 > `tsu2015` và ẩn lời bằng
`UPDATE luu_but SET trang_thai = 'an', doi_luc = unixepoch() * 1000 WHERE id = ...`. Việc này không có dòng nhật ký, nên ghi lại vào
`logs/`. Trong mã không có tài khoản cửa sau.

## 4. Quay lại bản cũ, khôi phục dữ liệu

- Bản triển khai: `npx wrangler rollback --name tsu2015`. Migration chỉ thêm nên bản cũ vẫn chạy với CSDL mới.
- Dữ liệu: `npx wrangler d1 time-travel info tsu2015`, rồi `time-travel restore` tới thời điểm cần. Gói miễn phí giữ 7 ngày.

## 5. Yêu cầu của người gửi lưu bút

Yêu cầu tới `privacy@tsumind.com`: tìm theo tên, nội dung, thời điểm trong trang quản trị, rồi xoá với lý do "Người gửi yêu cầu". Phản hồi
trong 2 ngày làm việc, xoá trong 20 ngày. Lời đã xoá rời khỏi bản Time Travel sau tối đa 30 ngày.

## 6. Không có trong repo này

- **Staging**: chỉ dùng khi có Access che; hiện thay bằng `npm run preview` với D1, R2, Durable Object cục bộ.
- **WAF, DNS, chuyển hướng cấp zone**: thuộc repo hạ tầng của `tsumind.com`.
- **CodeQL, secret scanning, ruleset**: cấu hình ở GitHub, bật khi repo thành Public (ADR-0005).
