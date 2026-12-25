# AGENTS.md - tsu2015

> **ĐỌC FILE NÀY ĐẦU TIÊN trong mọi phiên làm việc mới.**

## Phần A - Quy ước chung của hệ sinh thái (KHÔNG SỬA Ở ĐÂY)

Toàn bộ quy ước chung nằm trong bản sao chỉ-đọc tại
[`.standards/AGENTS.md`](.standards/AGENTS.md). `MUST` đọc file đó trước.

Bản quy ước repo này đang dùng: xem [`.standards-version`](.standards-version).

| Cần gì | Đọc file nào |
| --- | --- |
| Điểm vào, nguyên tắc chung | `.standards/AGENTS.md` |
| Quy trình phiên, khóa file, bàn giao | `.standards/docs/AGENT_PROTOCOL.md` |
| Bảo mật bắt buộc | `.standards/docs/SECURITY_BASELINE.md` |
| Quy tắc `.gitignore` | `.standards/docs/GITIGNORE_POLICY.md` |
| Nhánh, commit, PR, phát hành | `.standards/docs/GIT_WORKFLOW.md` |
| Đăng nhập, đăng ký, xác minh tài khoản | `.standards/docs/AUTH_AND_ACCOUNT.md` |
| Giao diện và token | `.standards/docs/DESIGN_SYSTEM.md` |
| Bảng bản ghi, bộ chọn số bản ghi | `.standards/docs/DATA_TABLE.md` |
| Logo, favicon, icon ứng dụng | `.standards/docs/BRAND_ASSETS.md` |
| tsudev.com, ảnh đại diện, trang hồ sơ | `.standards/docs/ECOSYSTEM_IDENTITY.md` |
| Cấu trúc thư mục | `.standards/docs/PROJECT_STRUCTURE.md` |
| Chọn ngôn ngữ, framework | `.standards/docs/LANGUAGE_SELECTION.md` |
| Hạ tầng 0 đồng | `.standards/docs/FREE_TIER_STACK.md` |
| Trình soạn thảo nội dung | `.standards/docs/RICH_TEXT_EDITOR.md` |
| Tìm kiếm và lọc tiếng Việt | `.standards/docs/SEARCH_AND_FILTER.md` |
| Kiểm thử và chất lượng mã | `.standards/docs/TESTING_QUALITY.md` |
| Khả năng truy cập | `.standards/docs/ACCESSIBILITY.md` |

`MUST NOT` sửa bất kỳ file nào trong `.standards/`. Cần đổi quy ước thì mở đề
xuất tại repo `tsudev-standards` theo `.standards/docs/SYNC.md` mục 1.


## Phần B - Riêng của repo này

### B.1. Repo này là gì

- **Sản phẩm**: **Tsu 2015** - trang trưng bày các website đồ án thời sinh viên năm 2015 của TsuMIND (Cáp treo Núi Cấm,
  Kỷ niệm 20/11, Núi Cấm THK5), nội dung năm 2015, giao diện hiện đại (ADR-0008).
- **Loại**: website (hình trạng A). **Stack**: Astro 7 + TypeScript (ADR-0002), islands TS thuần, Cloudflare Workers (static
  assets + Hono) + Durable Object (SQLite, ADR-0006) cho bộ đếm; tìm kiếm tự viết (ADR-0004); nội dung trong mã nguồn (ADR-0007). Lý do: `docs/adr/ADR-0001-kien-truc-tsu2015.md`.
- **Tên miền**: `https://2015.tsumind.com` (không có staging, xem `docs/HA_TANG.md` mục 5). **Repo**: `tsumind-org/tsu2015` (Public từ khi chủ dự án đổi, AGPL-3.0-only, ADR-0005).
- **Nền tảng theo giai đoạn**: chỉ website. **Website sản phẩm**: chính nó (`docs/ARCHITECTURE.md`).
- **Kế hoạch theo Phase**: `docs/PLAN.md` - làm từng Phase, xong thì ghi vào tệp rồi làm tiếp Phase kế.

### B.2. Chạy trong 5 phút

```bash
npm ci --ignore-scripts      # từ P1
npm run dev                  # chỉ giao diện tĩnh, không có API
npm run build && npm run preview   # đủ API, CSDL, WebSocket cục bộ ở cổng 4329
npm run check && npm test && npm run test:worker   # astro check, cổng nội dung/tương phản/màu/chuyển hướng, Vitest
npm run build && npm run kiem-html && npm run test:e2e   # html-validate + Playwright (axe, 360px)
npm run lighthouse           # ngân sách hiệu năng
npm run trien-khai -- --thu  # đóng gói thử
./scripts/check-standards.sh
```

### B.3. Ranh giới sở hữu file

| Đường dẫn | Chủ | Ghi chú |
| --- | --- | --- |
| `.standards/` | repo bộ quy ước | Chỉ đọc, cập nhật bằng `scripts/sync-standards.sh` |
| `legacy/goc/` | chủ dự án | Bản gốc 2015, gitignore, chỉ đọc. KHÔNG BAO GIỜ commit (bản quyền bên thứ ba + tên người) |
| `src/content/` | phiên P1 trở đi | Nội dung đã làm sạch pháp lý - đối chiếu `docs/CONTENT_MAP.md` |
| còn lại | agent Phase hiện hành | Khoá theo `logs/LOCKS.md` |

### B.4. Điểm lệch chuẩn đã biết

- Dùng Astro thay Next.js mặc định - hợp lệ cho site nội dung tĩnh, ghi ở ADR-0001 mục 6.
- Bảng màu riêng (`src/styles/tokens.css`), không theo token/bản sắc của hệ thiết kế chung - ADR-0008. Đủ ba chế độ Sáng, Tối,
  Hệ thống; ngưỡng tương phản kiểm ở cả hai chế độ (`scripts/kiem-tuong-phan.ts`).
- `.central-login-allow`: biểu mẫu Đăng ký 2015 chỉ trưng bày (vô hiệu, không `<form>`), không phải màn đăng nhập.

### B.5. Việc riêng của repo cần biết trước khi sửa

- Tác giả chỉ ghi **TsuMIND**; không họ tên thật, không trường. Tên người xuất hiện trong bản gốc (`data.xml`) MUST NOT
  vào repo.
- Nội dung bên thứ ba (quảng cáo, nhúng ngoài, bài báo AGO, 2 bài hát) xử lý theo PLAN Q4 - KHÔNG chép lại nguyên văn.
- Không thêm chữ giới thiệu, giải thích không có từ năm 2015 vào trang đồ án (ADR-0008). Ghi công để ở `/ve-do-an/#nguon`.
- Không đăng nhập, không biểu mẫu nhận dữ liệu, không trang quản trị hay phê duyệt (ADR-0007). Quy trình chỉ là: sửa, CI xanh, triển khai.
- Không văn bản "do AI thực hiện" trong README/giao diện/commit (quy tắc máy chủ dự án).
- Token Cloudflare chỉ nằm trong environment `production` của GitHub (`docs/HA_TANG.md` mục 1). Agent không đọc `~/.config/tsumind`.
- Repo Public: không ghi thông tin riêng của máy, tài khoản hay repo Private vào tệp, commit, PR.
- `compressHTML: true` là cố ý: kiểu nén mặc định của Astro 7 nuốt dấu cách trước liên kết. Cổng ở `scripts/sinh-headers.ts` bắt lỗi này.
- Chạy e2e riêng, không cùng lúc với cổng khác: máy quá tải làm Firefox hết giờ.
