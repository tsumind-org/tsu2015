# STATE.md - Trạng thái project Tsu 2015

> Agent đọc file này ở đầu mỗi phiên và cập nhật ở cuối mỗi phiên.
> Quy trình: `.standards/docs/AGENT_PROTOCOL.md`. Kế hoạch: `docs/PLAN.md` (một Phase mỗi ngữ cảnh).

## Chờ chủ dự án

1. `[OWNER]` Thử trên thiết bị thật: `docs/NGHIEM_THU.md` mục "Chưa kiểm".

## Hàng đợi task (làm từ trên xuống)

- [x] P1 đến P9 - website chạy ở `https://2015.tsumind.com`, v1.0.0. Phần còn mở: `docs/NGHIEM_THU.md` mục "Chưa kiểm"
- [x] Đơn giản hoá: nội dung trong mã nguồn, gỡ trang quản trị và biểu mẫu lưu bút (v1.1.0, ADR-0007)
- [x] Gom các PR Dependabot #12 đến #15 vào một PR, gồm TypeScript 6
- [x] CI và triển khai chạy Node 26.15.0
- [x] Huy hiệu C2 (OpenSSF Scorecard) và C1 (OpenSSF Best Practices, passing, hồ sơ 18666)
- [x] Giao diện hiện đại, chỉ nội dung năm 2015 (v2.0.0, ADR-0008)

## Đang thực hiện

| Task | Agent | Bắt đầu |
| --- | --- | --- |

## Đã hoàn thành (mới nhất trên cùng)

- 24/12/2026 - v2.0.1: kiểm thử ngẫu nhiên (fast-check), sửa đoạn tô sáng chồng nhau ở tìm kiếm; xoá 19 nhánh đã gộp trên GitHub, xoá `luu/20261222-may` (đầu nhánh `35ee0ce`, chỉ có bản phiếu chưa điền). Câu mô tả trên `tsumind.com`: đã đổi (WEB-0052) (agent-tsu2015)
- 24/12/2026 - v2.0.0: thiết kế lại toàn bộ giao diện, bỏ chữ viết thêm. Chủ dự án chọn "hiện đại toàn bộ" và uỷ quyền chọn phương án (agent-tsu2015)
- 24/12/2026 - Nộp hồ sơ OpenSSF Best Practices, đạt passing (agent-tsu2015)
- 24/12/2026 - Xoá lời gửi qua biểu mẫu lưu bút cũ khỏi CSDL (agent-tsu2015)
- 24/12/2026 - Bật ruleset `main-protection` (chủ dự án chạy lệnh): PR + CI xanh, 0 người duyệt. Đề xuất cho bộ quy ước: `XD-0092` (agent-tsu2015)
- 24/12/2026 - v1.1.1: bỏ khỏi website các ghi chú giải thích việc thay, gỡ nội dung; lý do chỉ còn ở `docs/CONTENT_MAP.md`. Ghi công ảnh CC giữ nguyên (agent-tsu2015)
- 24/12/2026 - v1.1.0: gỡ quản trị, phê duyệt, Turnstile, R2 theo quyết định của chủ dự án (agent-tsu2015)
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
- 24/12/2026 - Nội dung trong mã nguồn, không trang quản trị - `docs/adr/ADR-0007-noi-dung-trong-ma-nguon.md`
- 24/12/2026 - Giao diện hiện đại thay diện mạo 2015 - `docs/adr/ADR-0008-giao-dien-hien-dai.md`

## Sự cố bảo mật

- (chưa có)
