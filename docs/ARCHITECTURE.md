# Kiến trúc Tsu 2015

| Phần | Nơi chạy | Mã nguồn |
| --- | --- | --- |
| Trang tĩnh | Workers Static Assets, không chạy mã Worker | `src/pages`, `src/layouts`, `src/components`, `src/content` |
| API công khai, WebSocket, ảnh `/media/` | Worker `tsu2015` | `src/worker` |
| Người đang xem, phát lời mới, dọn dữ liệu | Durable Object `PhongTrucTiep` | `src/worker/phong-truc-tiep.ts` |
| Trang quản trị và API của nó | Worker `tsu2015-quan-tri`, sau Cloudflare Access | `src/quan-tri` |
| Dữ liệu | SQLite trong `PhongTrucTiep`, R2 `tsu2015-anh` | `src/worker/kho.ts`, `src/worker/luoc-do.ts` |

## Bản dựng

`npm run build` chạy lần lượt: Astro, `sinh-tim-kiem.ts` (chỉ mục tìm kiếm, sitemap, service worker), `sinh-headers.ts` (header bảo
mật; dừng nếu có mã nội tuyến), `sinh-site-json.ts` (danh tính bản dựng), `dung-quan-tri.ts` (ra `dist-quan-tri/`; dừng nếu mã
quản trị lẫn vào `dist/`).

## Đường đi của một lời lưu bút

1. Form ở `/guestbook/` gửi JSON kèm mã Turnstile tới `POST /api/guestbook`.
2. Worker kiểm nguồn, kích thước, nội dung, hạn mức, rồi Turnstile; ghi CSDL với trạng thái `cho`.
3. Quản trị viên duyệt ở Worker quản trị. Thay đổi và dòng nhật ký nằm chung một giao dịch.
4. Worker quản trị gọi Durable Object, phòng phát lời tới mọi tab đang mở.

## Đường ra mạng

| Từ | Tới | Để làm gì |
| --- | --- | --- |
| Trình duyệt | `2015.tsumind.com` | Trang, API, WebSocket, ảnh |
| Trình duyệt, chỉ ở `/guestbook/` | `challenges.cloudflare.com` | Turnstile |
| Worker `tsu2015` | `challenges.cloudflare.com` | Xác minh mã Turnstile |
| Worker quản trị | `*.cloudflareaccess.com` | Lấy khoá công khai để kiểm JWT |

Không có đo lường, báo lỗi, phông hay CDN bên ngoài.

## Nền tảng theo giai đoạn

Tsu 2015 chỉ là website. Không có và không dự kiến bản Windows, Android hay nền tảng khác.

## Website sản phẩm

- **Host**: `2015.tsumind.com`.
- **Kiểu hero**: banner chữ thư pháp trên nền cyan theo nguyên bản 2015, không ảnh lớn, không nút tải.
- **Thứ tự khối ở trang cổng**: chữ chạy, giới thiệu, ba website, dòng thời gian, ghi công ảnh, bộ đếm.
- **Điểm nhấn riêng**: bố cục bảng, chữ chạy, sao rơi, cột quảng cáo giả lập và sổ lưu bút.
- Khối "nền tảng + tải về" và "nhật ký phiên bản" không áp dụng: không có gì để tải.

## Quy tắc giữ khi sửa

- Dữ liệu của khách chỉ vào DOM qua `textContent`.
- Tệp dùng ở trình duyệt không được nhập zod (zod thử `new Function`, CSP chặn). Hàm dùng chung không cần zod đặt ở tệp riêng.
- Đổi dữ liệu lưu trữ thì sửa cùng lúc `src/pages/privacy.astro`.
- Lược đồ chỉ thêm bước mới ở cuối `LUOC_DO`, không sửa bước đã triển khai.

Quyết định và lý do: `docs/adr/`. Mối đe doạ: `docs/THREAT_MODEL.md`. Vận hành: `docs/HA_TANG.md`.
