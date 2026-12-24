# STATE.md - Trạng thái project Tsu 2015

> Agent đọc file này ở đầu mỗi phiên và cập nhật ở cuối mỗi phiên.
> Quy trình: `.standards/docs/AGENT_PROTOCOL.md`. Kế hoạch: `docs/PLAN.md` (một Phase mỗi ngữ cảnh).

## Chờ chủ dự án

1. `[OWNER]` **Trang quản trị** (chủ dự án chọn phương án B của `WEB-0048`): duyệt PR #528 của bộ quy ước, rồi tạo hai ứng dụng Access
   theo `docs/HA_TANG.md` mục 3. Chưa có thì lời lưu bút nằm chờ.
2. `[OWNER]` **Hồ sơ đánh giá tác động dữ liệu cá nhân**: ADR-0005 mục 5. Tính từ lời lưu bút đầu tiên.
3. `[OWNER]` **Token Cloudflare hết hạn sau 90 ngày** (khoảng 24/03/2027): tạo lại theo `docs/HA_TANG.md` mục 1. Bỏ quyền D1 vì không còn dùng.
4. `[OWNER]` **Ruleset bảo vệ `main` và tag `v*`**: agent không được phép tạo. Cách làm: `docs/HA_TANG.md` mục 7.

## Hàng đợi task (làm từ trên xuống)

- [x] P1 đến P9 - website chạy ở `https://2015.tsumind.com`, v1.0.0. Phần còn mở: `docs/NGHIEM_THU.md` mục "Chưa kiểm"
- [ ] Trang quản trị production (sau việc 1). Trước khi dùng thật: rà độc lập, diễn tập sao lưu và khôi phục CSDL (ADR-0037 mục 2.3, 2.4)
- [x] Gom các PR Dependabot #12 đến #15 vào một PR, gồm TypeScript 6
- [x] CI và triển khai chạy Node 26.15.0
- [ ] Huy hiệu C1, C2 (`docs/PLAN.md` mục "Kế hoạch huy hiệu")

## Đang thực hiện

| Task | Agent | Bắt đầu |
| --- | --- | --- |

## Đã hoàn thành (mới nhất trên cùng)

- 24/12/2026 - Repo Public; PR #11, #16 gộp; triển khai lần đầu; v1.0.0 (agent-tsu2015)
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
- 24/12/2026 - Repo Public, AGPL-3.0-only, thông tin pháp lý ghi TsuMIND - `docs/adr/ADR-0005-repo-public-giay-phep-phap-ly.md`
- 24/12/2026 - Dữ liệu trong SQLite của Durable Object thay D1 - `docs/adr/ADR-0006-du-lieu-trong-durable-object.md`

## Sự cố bảo mật

- (chưa có)
