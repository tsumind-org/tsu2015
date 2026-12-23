# Nghiệm thu Tsu 2015

Đo ngày 24/12/2026.

## Production, `https://2015.tsumind.com`

| Kiểm tra | Kết quả |
| --- | --- |
| Mọi trang trong sitemap, Chromium và Firefox | 20/20 trả 200 |
| Đường lạ, `http://`, tên tệp 2015 cũ | 404, 301 sang HTTPS, 301 sang trang mới |
| Header: CSP, HSTS, COOP, CORP, `Permissions-Policy`, `nosniff` | đủ |
| MDN Observatory | A+, 140 điểm |
| WebSocket: bộ đếm và số người đang xem | chạy ở cả hai trình duyệt |
| Turnstile thật | khung hiện đúng; mã giả bị từ chối; gửi từ website khác bị từ chối |
| Liên kết tới GitHub trên website (`quet-lien-ket-web.py`) | 0 |

| Trang | Lighthouse | LCP | CLS | Dung lượng |
| --- | --- | --- | --- | --- |
| `/` | 100 / 100 / 100 / 100 | 988 ms | 0 | 96 KB |
| `/nui-cam/` | 100 / 100 / 100 / 100 | 1658 ms | 0 | 320 KB |
| `/20-11/` | 100 / 100 / 100 / 100 | 963 ms | 0 | 53 KB |
| `/thk5/` | 100 / 100 / 100 / 100 | 1414 ms | 0 | 96 KB |
| `/guestbook/` | 100 / 100 / 100 / 100 | 963 ms | 0 | 67 KB |
| `/search/` | 100 / 100 / 100 / 100 | 964 ms | 0 | 51 KB |
| `/privacy/` | 100 / 100 / 100 / 100 | 962 ms | 0 | 49 KB |

CI trên `main` xanh, gồm WebKit (Safari) 1366 và 360, OSV-Scanner và CodeQL (0 cảnh báo mở).

## Trên máy phát triển

| Kiểm tra | Kết quả |
| --- | --- |
| `npm run check` (kiểu, nội dung, tương phản, màu, chuyển hướng) | 0 lỗi |
| Vitest | 54 đạt |
| Test trong môi trường Workers (Durable Object, R2 cục bộ) | 45 đạt |
| Playwright: Chromium 1366, 768, 360 và Firefox | 174 đạt, 15 bỏ qua |
| axe | 0 lỗi |
| html-validate | 0 lỗi |
| Semgrep, gitleaks toàn lịch sử | 0 phát hiện |
| `npm audit` | 0 mức cao, 1 mức thấp |
| OWASP ZAP 2.17.1, quét chủ động | 0 cảnh báo từ mức thấp trở lên, 2 mục thông tin |

12 ca bỏ qua là ca so ảnh với bản gốc 2015, cần thư mục `legacy/goc` không có trên máy này.

## Chưa kiểm

- [ ] Thiết bị thật (Safari trên iPhone và Mac, Chrome trên Android, Edge trên Windows).
- [ ] Gửi một lời lưu bút qua Turnstile thật, rồi duyệt và đo độ trễ tới các tab: cần trang quản trị.
- [ ] Trang quản trị sau Cloudflare Access thật.
- [ ] ZAP trên production (đã quét bản chạy ở máy).
