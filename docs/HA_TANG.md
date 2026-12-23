# Hạ tầng và vận hành Tsu 2015

## 1. Triển khai website

Cần biến `CLOUDFLARE_API_TOKEN` và `CLOUDFLARE_ACCOUNT_ID` của riêng dự án (không dùng phiên `wrangler login` chung). Quyền của token:
Workers Scripts, D1, Workers R2 Storage (đều Edit) ở tài khoản; Workers Routes và DNS (Edit) ở zone `tsumind.com`.

```
npm run trien-khai -- --thu     # đóng gói thử, không gửi gì
npm run trien-khai              # từ đúng commit của origin/main
```

Script tạo D1 và R2 nếu chưa có, chạy migration, triển khai, sinh `BI_MAT_BAM` lần đầu, rồi kiểm website đang chạy đúng bản vừa dựng.

**Tự động từ CI**: đặt secret `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` và biến `TRIEN_KHAI=1`, `TURNSTILE_SITE_KEY` trong repo.
Khi đó mỗi lần `main` xanh, job `trien-khai` chạy cùng script.

## 2. Turnstile cho sổ lưu bút

Chưa có Turnstile thì sổ lưu bút chỉ đọc; phần còn lại của website chạy bình thường.

1. Cloudflare > Turnstile > Add widget: tên `tsu2015`, hostname `2015.tsumind.com`, chế độ Managed.
2. Đặt site key vào biến `TURNSTILE_SITE_KEY` rồi triển khai lại.
3. `npx wrangler secret put TURNSTILE_SECRET --config wrangler.trien-khai.json`, dán secret key.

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
- **CodeQL, ruleset**: repo Private trên gói miễn phí không có. Thay bằng Semgrep, gitleaks và các cổng trong `ci.yml`.
