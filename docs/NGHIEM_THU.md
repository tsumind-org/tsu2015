# Nghiệm thu Tsu 2015

Đo ngày 24/12/2026 trên máy phát triển, với bản dựng thật chạy trong `wrangler dev --local`. **Chưa có số liệu production** vì website
chưa được triển khai.

## Đã đạt trên máy

| Kiểm tra | Kết quả |
| --- | --- |
| `npm run check` (kiểu, nội dung, tương phản, màu, chuyển hướng) | 0 lỗi |
| Vitest | 53 đạt |
| Test trong môi trường Workers (D1, R2, Durable Object cục bộ) | 42 đạt |
| Playwright: Chromium 1366, 768, 360 và Firefox | 174 đạt, 15 bỏ qua |
| axe | 0 lỗi |
| html-validate | 0 lỗi |
| Semgrep, gitleaks toàn lịch sử | 0 phát hiện |
| `npm audit` | 0 mức cao, 1 mức thấp |
| OWASP ZAP 2.17.1, quét chủ động | 0 cảnh báo từ mức thấp trở lên, 2 mục thông tin |

12 ca bỏ qua là ca so ảnh với bản gốc 2015, cần thư mục `legacy/goc` không có trên máy này.

## Lighthouse (di động, mạng 4G mô phỏng)

| Trang | Hiệu năng / Trợ năng / Thực hành / SEO | LCP | CLS | Dung lượng |
| --- | --- | --- | --- | --- |
| `/` | 100 / 100 / 100 / 100 | 946 ms | 0 | 102 KB |
| `/nui-cam/` | 100 / 100 / 100 / 100 | 1633 ms | 0 | 324 KB |
| `/20-11/` | 100 / 100 / 100 / 100 | 932 ms | 0 | 55 KB |
| `/thk5/` | 100 / 100 / 100 / 100 | 1479 ms | 0 | 99 KB |
| `/guestbook/` | 100 / 100 / 100 / 100 | 938 ms | 0 | 69 KB |
| `/search/` | 100 / 100 / 100 / 100 | 938 ms | 0 | 52 KB |
| `/privacy/` | 100 / 100 / 100 / 100 | 933 ms | 0 | 51 KB |

## Chưa kiểm

- [ ] WebKit (Safari): có trong ma trận CI, nhưng CI GitHub chưa khởi động được.
- [ ] Thiết bị thật (Safari trên iPhone và Mac, Chrome trên Android, Edge trên Windows).
- [ ] OSV-Scanner: chỉ có trong CI.
- [ ] Sau khi triển khai: `LH_GOC=https://2015.tsumind.com npm run lighthouse`, header bảo mật, Observatory, Turnstile thật, gửi và
      duyệt một lời lưu bút, độ trễ phát lời tới các tab.
- [ ] Trang quản trị sau Cloudflare Access thật.
