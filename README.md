# Tsu 2015

Bảo tàng số các website đồ án thời sinh viên năm 2015 của **TsuMIND**: *Khu du lịch Cáp treo Núi Cấm*,
*Kỷ niệm ngày Nhà giáo Việt Nam 20/11* và *Núi Cấm - THK5*. Giữ diện mạo năm 2015 (bố cục bảng, chữ chạy, banner trượt, sao rơi),
chạy trên nền tảng web hiện nay.

![Trang cổng Tsu 2015](docs/anh/trang-cong.webp)

| Núi Cấm | 20/11 | THK5 |
| --- | --- | --- |
| ![Website Núi Cấm](docs/anh/nui-cam.webp) | ![Website 20/11](docs/anh/20-11.webp) | ![Website THK5](docs/anh/thk5.webp) |

Địa chỉ: <https://2015.tsumind.com> (chưa triển khai).

## Chạy ở máy

Cần Node.js 22.

```bash
npm ci --ignore-scripts
npm run build && npm run preview    # http://localhost:4329, đủ API, CSDL và WebSocket cục bộ
npm run check && npm test && npm run test:worker
npm run kiem-html && npm run test:e2e
```

## Tài liệu

- [Kiến trúc](docs/ARCHITECTURE.md), [quyết định](docs/adr/), [mô hình đe doạ](docs/THREAT_MODEL.md)
- [Triển khai và vận hành](docs/HA_TANG.md)
- [Nghiệm thu](docs/NGHIEM_THU.md), [nhật ký thay đổi](CHANGELOG.md), [kế hoạch](docs/PLAN.md)
- [Báo lỗ hổng](SECURITY.md)

## Giấy phép

Mã nguồn theo [AGPL-3.0-only](LICENSE). Ảnh, thơ trích dẫn, phông và tên TsuMIND có điều kiện riêng, xem [NOTICE](NOTICE).

© 2015-2026 TsuMIND.
