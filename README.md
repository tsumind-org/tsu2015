# Tsu 2015

[![CI](https://github.com/tsumind-org/tsu2015/actions/workflows/ci.yml/badge.svg)](https://github.com/tsumind-org/tsu2015/actions/workflows/ci.yml)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/18666/badge)](https://www.bestpractices.dev/projects/18666)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/tsumind-org/tsu2015/badge)](https://scorecard.dev/viewer/?uri=github.com/tsumind-org/tsu2015)

Trưng bày các website đồ án thời sinh viên năm 2015 của **TsuMIND**: *Khu du lịch Cáp treo Núi Cấm*,
*Kỷ niệm ngày Nhà giáo Việt Nam 20/11* và *Núi Cấm - THK5*. Nội dung giữ từ năm 2015, giao diện
hiện đại, có chế độ sáng và tối. Các hiệu ứng năm ấy (chữ chạy, banner trượt, sao rơi) nằm ở trang Hiệu ứng.

![Trang cổng Tsu 2015](docs/anh/trang-cong.webp)

| Núi Cấm | 20/11 | THK5 |
| --- | --- | --- |
| ![Website Núi Cấm](docs/anh/nui-cam.webp) | ![Website 20/11](docs/anh/20-11.webp) | ![Website THK5](docs/anh/thk5.webp) |

Địa chỉ: <https://2015.tsumind.com>.

## Chạy ở máy

Cần Node.js 22 trở lên (CI chạy bản 26).

```bash
npm ci --ignore-scripts
npm run build && npm run preview    # http://localhost:4329, đủ API, CSDL và WebSocket cục bộ
npm run check && npm test && npm run test:worker
npm run kiem-html && npm run test:e2e
```

## Sửa nội dung

| Muốn sửa | Tệp |
| --- | --- |
| Bài viết của ba website 2015 | `src/content/trang/` |
| Tên và ảnh đại diện của từng website | `src/content/site.json` |
| Ảnh và ghi công ảnh | `src/content/anh-mo.json` |
| Sổ lưu bút | `src/content/luu-but.json` |
| Trang cổng, giới thiệu, chính sách, điều khoản | `src/pages/` |

Mở PR vào `main` (sửa trên GitHub thì chọn **Propose changes**). CI xanh mới gộp được, không cần người duyệt. Gộp xong thì tự triển khai; có lỗi thì website
giữ nguyên bản cũ.

Một lời lưu bút:

```json
{ "id": "ban-cu-1", "ten": "Bạn cũ", "loi": "Nhớ giờ thực hành năm ấy!", "ngay": "2026-12-24" }
```

## Tài liệu

- [Kiến trúc](docs/ARCHITECTURE.md), [quyết định](docs/adr/), [mô hình đe doạ](docs/THREAT_MODEL.md)
- [Triển khai và vận hành](docs/HA_TANG.md)
- [Nghiệm thu](docs/NGHIEM_THU.md), [nhật ký thay đổi](CHANGELOG.md), [kế hoạch](docs/PLAN.md)
- [Đóng góp](CONTRIBUTING.md), [báo lỗ hổng](SECURITY.md)

## English

Tsu 2015 presents three student websites that TsuMIND built in 2015. The content dates from 2015; the design is modern, with light and dark
modes, and the original effects (marquees, sliding banners, falling stars) have their own page. Built with Astro, TypeScript and Cloudflare Workers. The site is in Vietnamese at <https://2015.tsumind.com>.
Run it locally with `npm ci --ignore-scripts`, then `npm run build && npm run preview`. See [CONTRIBUTING.md](CONTRIBUTING.md#english).

## Giấy phép

Mã nguồn theo [AGPL-3.0-only](LICENSE). Ảnh, thơ trích dẫn, phông và tên TsuMIND có điều kiện riêng, xem [NOTICE](NOTICE).

© 2015-2026 TsuMIND.
