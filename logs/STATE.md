# STATE.md - Trạng thái project Tsu 2015

> Agent đọc file này ở đầu mỗi phiên và cập nhật ở cuối mỗi phiên.
> Quy trình: `.standards/docs/AGENT_PROTOCOL.md`. Kế hoạch: `docs/PLAN.md` (một Phase mỗi ngữ cảnh).

## Hàng đợi task (làm từ trên xuống)

- [ ] **P1** - Kiểm kê + làm sạch nội dung (content collections) - đọc phiếu `logs/handover/20261130-01_*`
- [ ] P2 - Khung giao diện 2015 + 3 site + trang cổng
- [ ] P3 - GitHub + CI/CD + Cloudflare + triển khai đầu (cần token chủ dự án, xem PLAN "Việc cần chủ dự án")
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

- 30/11/2026 - P0: khởi tạo repo máy, bộ quy ước v10.7.1, PLAN P0-P9, ADR-0001, AGENTS/CLAUDE/README/SECURITY (agent-tsu2015)

## Quyết định quan trọng

- 30/11/2026 - Q1-Q7 chủ dự án chốt (bảo tàng số; viết lại Flash; lưu bút + realtime + tìm kiếm + quản trị, không
  đăng nhập khách; tuân thủ bản quyền; tác giả chỉ ghi TsuMIND; gỡ tên người ở banner; `2015.tsumind.com`; repo Public) - `docs/PLAN.md`
- 30/11/2026 - Kiến trúc Astro + Workers + D1 + DO + Access - `docs/adr/ADR-0001-kien-truc-tsu2015.md`

## Sự cố bảo mật

- (chưa có)
