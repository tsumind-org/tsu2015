# STATE.md - Trạng thái project Tsu 2015

> Agent đọc file này ở đầu mỗi phiên và cập nhật ở cuối mỗi phiên.
> Quy trình: `.standards/docs/AGENT_PROTOCOL.md`. Kế hoạch: `docs/PLAN.md` (một Phase mỗi ngữ cảnh).

## Hàng đợi task (làm từ trên xuống)

- [x] P1 - Kiểm kê + làm sạch nội dung (content collections)
- [x] P2 - Khung giao diện 2015 + 3 site + trang cổng
- [ ] **P3** - GitHub + CI/CD + Cloudflare + triển khai đầu (cần token chủ dự án) - đọc phiếu `logs/handover/20261130-03_*`
- [ ] P4 - Hiệu ứng thay Flash
- [ ] P5 - API realtime (sổ lưu bút, bộ đếm, người đang xem)
- [ ] P6 - Quản trị sau Cloudflare Access
- [ ] P7 - Tìm kiếm + SEO + ngoại tuyến
- [ ] P8 - Pháp lý + gia cố bảo mật + kiểm thử xâm nhập
- [ ] P9 - Nghiệm thu đa thiết bị + phát hành v1.0.0

## Đang thực hiện

| Task | Agent | Bắt đầu |
| --- | --- | --- |

## Đã hoàn thành (mới nhất trên cùng)

- 30/11/2026 - P2: token 2015 + cổng tương phản/màu cứng, 10 component, layout 3 site, cổng `/`, `/ve-do-an`, `/404`,
  `_redirects` 301 từ tên tệp 2015, 0 JS; Vitest 28, html-validate 0, Playwright 103 (axe, 360px, so bản gốc) - ADR-0003 (agent-tsu2015)
- 30/11/2026 - P1: Astro 7.4.13 + content collections (13 trang, 73 ảnh gốc kiểm kê, 15 ảnh mở Commons, 12 hiệu ứng),
  `docs/CONTENT_MAP.md`, ADR-0002, cổng `kiem-noi-dung` + `xoa-exif --kiem`, 11 test Vitest; gỡ tên người thật khỏi
  PLAN/phiếu P0 và lịch sử git máy (chưa push) (agent-tsu2015)
- 30/11/2026 - P0: khởi tạo repo máy, bộ quy ước v10.7.1, PLAN P0-P9, ADR-0001, AGENTS/CLAUDE/README/SECURITY (agent-tsu2015)

## Quyết định quan trọng

- 30/11/2026 - Q1-Q7 chủ dự án chốt (bảo tàng số; viết lại Flash; lưu bút + realtime + tìm kiếm + quản trị, không
  đăng nhập khách; tuân thủ bản quyền; tác giả chỉ ghi TsuMIND; gỡ tên người ở banner; `2015.tsumind.com`; repo Public) - `docs/PLAN.md`
- 30/11/2026 - Kiến trúc Astro + Workers + D1 + DO + Access - `docs/adr/ADR-0001-kien-truc-tsu2015.md`

- 30/11/2026 - Không đưa ảnh/văn bản bên thứ ba không rõ quyền vào repo; phông Dancing Script; Astro 7 - `docs/adr/ADR-0002-noi-dung-phong-anh-astro7.md`

- 30/11/2026 - Giao diện 2015: bảng màu riêng (chỉnh 3 màu cho đủ tương phản), chỉ chế độ Sáng, CSS ngoài, 0 JS - `docs/adr/ADR-0003-giao-dien-2015-lech-he-thiet-ke.md`

## Sự cố bảo mật

- (chưa có)
