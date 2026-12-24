# ADR-0001 - Kiến trúc Tsu 2015

> Phần D1 đã thay ở ADR-0006. Phần R2, Turnstile, Access và quản trị đã gỡ ở ADR-0007.

- **Trạng thái**: Chấp nhận - 30/11/2026; sửa một phần bởi ADR-0002 (Astro 5 -> Astro 7 do lỗ hổng bảo mật)
- **Bối cảnh quyết định**: chủ dự án chốt Q1-Q7 (xem `docs/PLAN.md`)

## 1. Bối cảnh

Bản gốc năm 2015 là XHTML 1.0 Transitional, bố cục `<table>` 1050px, `<marquee>`, `document.write`, `setTimeout` 1 ms
để làm cột quảng cáo trôi, 12 tệp Flash `.swf`, nhúng tài nguyên ngoài đã chết. Không chạy được trên điện thoại, không
chạy Flash, có nội dung bản quyền của bên thứ ba. Mục tiêu: giữ **diện mạo** 2015, thay toàn bộ **nền tảng** bằng
công nghệ 2026, chi phí 0 đồng, bảo mật và tốc độ ở mức cao nhất.

## 2. Quyết định

| Lớp | Chọn | Lý do | Đã cân nhắc |
| --- | --- | --- | --- |
| Khung site | **Astro 7 + TypeScript strict** (ban đầu Astro 5, xem ADR-0002 mục 4), xuất tĩnh | Mặc định 0 KB JS, HTML dựng sẵn lúc build -> nhanh nhất có thể; content collections + Zod + `reference()` biến link/ảnh gãy thành lỗi build ("liên kết logic chặt chẽ"); đã dùng ở `sound-db` | Next.js (mặc định `LANGUAGE_SELECTION.md`) - SSR/React runtime thừa cho site nội dung tĩnh, nặng hơn |
| Tương tác | **Islands TypeScript thuần** (không React/Vue) | Mỗi hiệu ứng vài KB, không runtime framework | Preact islands - không cần |
| Hiệu ứng thay Flash | **Canvas 2D + CSS animation** | Q2; GPU, 60 fps, tôn trọng reduced-motion | Ruffle - chủ dự án không chọn |
| Phục vụ | **Cloudflare Workers + Static Assets** (một Worker cho tĩnh + API) | Miễn phí không giới hạn yêu cầu tài nguyên tĩnh, biên SIN/HKG gần VN, một nơi đặt header/CSP | Cloudflare Pages - đang hợp nhất vào Workers; Vercel - phi thương mại, xa hơn |
| API | **Hono** trên Workers | Nhẹ, kiểu chặt, middleware sẵn | itty-router |
| Dữ liệu | **D1**, đã thay bằng SQLite trong Durable Object ở ADR-0006 (lời lưu bút, lượt xem, nhật ký quản trị), **R2** (ảnh quản trị tải lên) | Gói miễn phí dư cho site cá nhân, 0 phí truyền ra | Neon/Supabase - thêm nhà cung cấp, thêm độ trễ |
| Realtime | **Durable Objects (SQLite) + WebSocket Hibernation** | Gói Free có DO SQLite; một phòng điều phối người đang xem + phát lời mới, ngủ khi rảnh nên không tốn | Polling - trễ, tốn yêu cầu; Pusher/Ably - bên thứ ba |
| Chống bot | **Turnstile** + rate limit binding + HMAC IP xoay ngày | Miễn phí, không cookie theo dõi, không lưu IP thô | reCAPTCHA - theo dõi người dùng |
| Quản trị | **Cloudflare Access** (Zero Trust Free) + Worker tự xác minh JWT | Không trang đăng nhập riêng (đúng `AUTH_AND_ACCOUNT.md` mục 2.1 + `CONTROL_PLANE.md`), phòng thủ chiều sâu | Tự làm đăng nhập - cấm theo bộ quy ước |
| Tìm kiếm | **Pagefind** | Chỉ mục tĩnh, tải theo mảnh, không máy chủ | Algolia - bên thứ ba, hạn mức |
| Kiểm thử | Vitest, `@cloudflare/vitest-pool-workers`, Playwright (3 engine × 3 khổ), axe, html-validate, lychee, Lighthouse CI | Cổng chất lượng ở `docs/PLAN.md` | - |

## 3. Cấu trúc thư mục (hình trạng A, `PROJECT_STRUCTURE.md`)

```
src/
  content/            Markdown 3 site gốc (nui-cam, 20-11, thk5) + hieu-ung
  content.config.ts   Schema Zod, reference() giữa trang/ảnh/menu
  assets/goc/         Ảnh gốc đã xoá EXIF (Astro tối ưu AVIF/WebP)
  components/         KhungBang, BannerTruot, Menu, ChuChay, CotQuangCao, SoLuuBut, BoDem...
  hieu-ung/           sao-roi.ts, hoa-roi-theo-chuot.ts, dong-ho-so.ts... (islands)
  layouts/            NuiCam, NhaGiao, Thk5, Cong, QuanTri
  pages/              / , /ve-do-an, /nui-cam/*, /20-11/*, /thk5/*, /quan-tri, 404
  styles/tokens.css   Token màu/chữ 2015 (nguồn duy nhất)
  worker/             Hono app, Durable Object PhongTrucTiep, middleware Access
migrations/           D1 SQL
tests/                unit, workers, e2e (Playwright)
legacy/goc/           BẢN GỐC 2015 - gitignore, chỉ đọc, KHÔNG commit
```

## 4. Dữ liệu cá nhân (tối thiểu hoá)

Chỉ thu: tên hiển thị (<= 40 ký tự) + lời lưu bút (<= 500 ký tự) + thời điểm. Không email, không cookie, không IP thô
(chỉ HMAC với khoá xoay mỗi ngày, xoá sau 24 giờ, dùng duy nhất để giới hạn tần suất). Lời mới luôn ở trạng thái chờ
duyệt. Chính sách riêng tư nêu rõ thời hạn lưu và cách yêu cầu xoá.

## 5. Header bảo mật (Worker đặt cho mọi phản hồi)

`Content-Security-Policy` (`default-src 'none'`; `script-src 'self' 'sha256-…' https://challenges.cloudflare.com`;
`style-src 'self'`; `img-src 'self' data:`; `font-src 'self'`; `connect-src 'self' wss://2015.tsumind.com`;
`frame-src https://challenges.cloudflare.com`; `frame-ancestors 'none'`; `base-uri 'none'`; `form-action 'self'`;
`require-trusted-types-for 'script'`), `Strict-Transport-Security: max-age=63072000;
includeSubDomains; preload`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
`Permissions-Policy` (tắt camera, micro, định vị, thanh toán, USB... ), `Cross-Origin-Opener-Policy: same-origin`,
`Cross-Origin-Resource-Policy: same-origin`, `X-Frame-Options: DENY`. `/quan-tri` thêm `Cache-Control: no-store`.

## 6. Hệ quả

- Ưu: tải gần tức thì, gần như không có bề mặt tấn công ở phần tĩnh, mọi dịch vụ trong gói miễn phí Cloudflare/GitHub.
- Nhược: phụ thuộc một nhà cung cấp (Cloudflare) - chấp nhận vì cả hệ sinh thái đã dùng; nội dung bảo tàng sửa qua git
  (PR), không sửa trực tiếp trên web - chủ ý để nội dung lịch sử bất biến, có lịch sử thay đổi.
- Lệch khỏi mặc định Next.js của `LANGUAGE_SELECTION.md`: hợp lệ theo nguyên tắc "trang tĩnh/giới thiệu", TypeScript vẫn
  bắt buộc; ghi tại đây thay cho phiếu ngoại lệ.
