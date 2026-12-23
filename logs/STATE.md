# STATE.md - Trạng thái project Tsu 2015

> Agent đọc file này ở đầu mỗi phiên và cập nhật ở cuối mỗi phiên.
> Quy trình: `.standards/docs/AGENT_PROTOCOL.md`. Kế hoạch: `docs/PLAN.md` (một Phase mỗi ngữ cảnh).

## Chờ chủ dự án

1. `[OWNER]` **CI GitHub không khởi động job** (thanh toán hoặc hạn mức của tài khoản). Vì vậy PR #4 đến #10 chưa có check xanh và chưa gộp.
2. `[OWNER]` **Gộp PR** theo thứ tự #4, #5, #6, #7, #8, #9, #10 (xếp chồng, đổi base về `main` sau mỗi lần gộp).
3. `[OWNER]` **Token Cloudflare** cho lần triển khai đầu: `docs/HA_TANG.md` mục 1.
4. `[OWNER]` **Turnstile**: tạo widget, `docs/HA_TANG.md` mục 2. Chưa có thì sổ lưu bút chỉ đọc.
5. `[OWNER]` **Tên miền trang quản trị** và email được vào: `docs/HA_TANG.md` mục 3.
6. `[OWNER]` **Sổ lưu bút lưu dữ liệu trên máy chủ**: duyệt ngày 30/11/2026, trước ADR-0008 của bộ quy ước (dữ liệu ở thiết bị). Cần
   xác nhận ngoại lệ (phiếu NB1R).
7. `[OWNER]` **Bên kiểm soát dữ liệu** ở `/privacy/` chỉ ghi "TsuMIND". Mẫu pháp lý muốn tên và địa chỉ đầy đủ.

## Hàng đợi task (làm từ trên xuống)

- [x] P1 đến P8 - xong phần mã, xem **Kết quả** từng Phase ở `docs/PLAN.md`
- [ ] **P9** - còn: gộp PR, triển khai, đo production, tag `v1.0.0`
- [ ] Nâng Node 22 lên mức chuẩn 26 trong `ci.yml` (cổng quy ước TRƯỢT từ 17/01/2027)

## Đang thực hiện

| Task | Agent | Bắt đầu |
| --- | --- | --- |

## Đã hoàn thành (mới nhất trên cùng)

- 24/12/2026 - P3 đến P9 phần làm được ở máy: PR #4 đến #10 xếp chồng. Số liệu: `docs/NGHIEM_THU.md` (agent-tsu2015)
- 23/12/2026 - Gộp PR #1 (phiếu bàn giao) và #3 (bộ quy ước 13.128.0) (agent-tsu2015)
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

- 24/12/2026 - Quản trị là Worker riêng, tìm kiếm tự viết, API tên tiếng Anh - `docs/adr/ADR-0004-phan-dong-quan-tri-tim-kiem.md`
- 24/12/2026 - Repo giữ Private (HD-0248, HD-0250), thay cho "repo Public" ở Q7

## Sự cố bảo mật

- (chưa có)
