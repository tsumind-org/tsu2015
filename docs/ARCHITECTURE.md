# Kiến trúc Tsu 2015

| Phần | Nơi chạy | Mã nguồn |
| --- | --- | --- |
| Trang tĩnh | Workers Static Assets, không chạy mã Worker | `src/pages`, `src/layouts`, `src/components`, `src/content` |
| API của bộ đếm, WebSocket | Worker `tsu2015` | `src/worker` |
| Người đang xem, số lượt xem (SQLite) | Durable Object `PhongTrucTiep` | `src/worker/phong-truc-tiep.ts`, `src/worker/luoc-do.ts` |

Không có trang quản trị. Sửa nội dung trong mã nguồn rồi triển khai (ADR-0007).

## Bản dựng

`npm run build` chạy lần lượt: Astro, `sinh-tim-kiem.ts` (chỉ mục tìm kiếm, sitemap, service worker), `sinh-headers.ts` (header bảo
mật; dừng nếu có mã nội tuyến), `sinh-site-json.ts` (danh tính bản dựng).

## Đường ra mạng

| Từ | Tới | Để làm gì |
| --- | --- | --- |
| Trình duyệt | `2015.tsumind.com` | Trang, API, WebSocket, ảnh |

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

- Dữ liệu động chỉ vào DOM qua `textContent`.
- Tệp dùng ở trình duyệt không được nhập zod (zod thử `new Function`, CSP chặn). Hàm dùng chung không cần zod đặt ở tệp riêng.
- Đổi dữ liệu lưu trữ thì sửa cùng lúc `src/pages/privacy.astro`.
- Lược đồ chỉ thêm bước mới ở cuối `LUOC_DO`, không sửa bước đã triển khai.

Quyết định và lý do: `docs/adr/`. Mối đe doạ: `docs/THREAT_MODEL.md`. Vận hành: `docs/HA_TANG.md`.
