# PHIẾU BÀN GIAO - P2 khung giao diện 2015 -> P3 GitHub + CI/CD + Cloudflare

- **Mã phiếu**: 20261130-03
- **Từ**: agent-tsu2015 (phiên P2) - **Đến**: phiên P3 (Opus theo PLAN)
- **Thời điểm**: 21:58 30/11/2026
- **Trạng thái**: XONG (24/12/2026)
- **Nhánh git**: `main` (chưa có remote - repo GitHub tạo ở P3)

## 1. Việc đã làm xong

- `src/styles/tokens.css` = nơi DUY NHẤT có mã màu (cổng `scripts/kiem-giao-dien.ts` chặn mã màu và `style=` ở nơi khác);
  `scripts/kiem-tuong-phan.ts` đo 35 cặp chữ/nền. 3 màu gốc chỉnh cho đủ 4.5:1 + bỏ đen/trắng tuyệt đối - ADR-0003.
- Component `src/components/`: KhungBang, TieuDe, BannerTruot, Menu, ChuChay, CotQuangCao, ChanTrang (nguồn văn bản +
  ghi công ảnh CC của chính trang), MinhHoa (SVG thay ảnh `thayTuLam`), AnhKhungHien (`<picture>` AVIF/WebP 1x/2x),
  BieuMauTrungBay (fieldset disabled, không `<form>`).
- Layout `src/layouts/`: Goc (head/meta/phông), LayoutNuiCam, Layout2011, LayoutThk5, LayoutCong. Route
  `src/pages/[site]/[...duongDan].astro` (13 trang), `/`, `/ve-do-an/` (bối cảnh, 2015 vs 2026, khác biệt, bảng 13 trang,
  hiệu ứng, `#ban-quyen`), `/404`.
- `public/_redirects` (26 dòng 301, sinh bởi `npm run sinh-chuyen-huong`, `npm run check` báo khi lỗi thời).
- Markdown: `src/lib/remark-ngat-dong-tho.mjs` (xuống dòng thơ trong blockquote), `src/lib/rehype-anh.mjs` (ảnh thân
  bài 400px + 2x), nạp qua `markdown.processor: unified({...})` (Astro 7 bỏ `markdown.remarkPlugins`).
- 0 JS, CSS luôn tệp ngoài (`build.inlineStylesheets: 'never'`) -> CSP P3 không cần `'unsafe-inline'` cho style.
- Kiểm thử: Vitest 28; `npm run kiem-html` (html-validate, `.htmlvalidate.json`) 0 lỗi; `npm run test:e2e` Playwright
  1.65.0 (Chromium 1366 + 360): 103 đạt, 3 bỏ qua có chủ đích (so bản gốc chỉ ở 1366).
- `.central-login-allow`: ngoại lệ ô mật khẩu của biểu mẫu trưng bày (kèm lý do).

## 2. Việc dang dở + bước tiếp theo CỤ THỂ

Làm Phase **P3** theo `docs/PLAN.md` (Opus). Lưu ý từ P2:
- [ ] Trước hết kiểm token chủ dự án (`noleak-inspect.py`, không in giá trị) - mục "Việc cần chủ dự án" còn mở 2 việc
      trước P3 (token Cloudflare, quyền `gh` admin `tsumind-org`).
- [ ] CI: Playwright cần `npx playwright install --with-deps chromium firefox webkit`; thêm project máy tính bảng 768 +
      Firefox/WebKit vào `playwright.config.ts`. `tests/e2e/so-ban-goc.spec.ts` tự bỏ qua trên CI (không có `legacy/goc`).
- [ ] Thứ tự lệnh CI: `npm run check && npm test && npm run build && npm run kiem-html && npm run test:e2e`.
- [ ] CSP băm: trang không có `<script>`/`<style>` nội tuyến -> CSP P2 có thể `default-src 'self'; img-src 'self' data:;
      style-src 'self'; font-src 'self'; script-src 'none'` (P4 thêm script island thì băm). SVG minh hoạ là inline SVG
      (không cần `img-src`).
- [ ] `_redirects` đã có ở `public/` (Workers static assets đọc được); `404.html` sinh ở `dist/404.html` -> đặt
      `assets.not_found_handling: "404-page"` trong `wrangler.jsonc`.
- [ ] Lighthouse CI: đo tay ở 1366 (Playwright, màn đầu chưa cuộn, chưa nén gzip HTML/CSS): `/` 28 KB, `/nui-cam/`
      57 KB, `/20-11/` 45 KB, `/thk5/` 34 KB - dưới ngân sách 400 KB; ảnh dưới màn đầu `loading=lazy`.

## 3. File liên quan / đang khóa

| Đường dẫn | Lý do | Còn khóa? |
| --- | --- | --- |
| (không) | | Không |

## 5. Cảnh báo và quyết định quan trọng

- Astro 7 `astro preview` ghi tệp khoá và từ chối chạy khi đã có server preview khác (kể cả server chạy tay `&`) ->
  `playwright.config.ts` dùng `--ignore-lock`; dừng server tay bằng `npx astro preview stop`. Đừng dùng
  `pkill -f "astro preview"` (khớp cả chính lệnh shell, giết phiên Bash).
- Fontsource: chỉ `400.css`/`700.css` có `unicode-range`; tệp `latin-400.css`/`vietnamese-400.css` KHÔNG có, nạp chung
  sẽ khai đè nhau (ADR-0003 mục 2.7).
- `@axe-core/playwright` kéo `playwright-core` bản mới nhất -> trùng kiểu với `@playwright/test`; đã ghim
  `playwright-core@1.65.0` dev. Nâng Playwright thì nâng cả 3 gói cùng lúc.
- Chưa có bản đồ: 2 iframe Google Maps bản gốc -> liên kết OpenStreetMap thường ở cột phải Núi Cấm.
- `legacy/goc/` vẫn có dữ liệu cá nhân - không commit; reflog máy còn commit P0 cũ (xem phiếu 20261130-02 mục 5).
- Commit KHÔNG thêm `Co-Authored-By` AI.

## 6. Trạng thái cổng kiểm

- [x] `npm run check` xanh (astro check 0 lỗi, tsc, kiem-noi-dung, xoa-exif, kiem-tuong-phan, kiem-giao-dien, sinh-chuyen-huong --kiem)
- [x] `npm test` 28/28; `npm run build` 16 trang; `npm run kiem-html` 0 lỗi; `npm run test:e2e` 103 đạt / 3 bỏ qua
- [x] `./scripts/check-standards.sh` đạt (3 lưu ý có sẵn trong `.standards/`)
- [x] `npm audit`: 1 lỗi mức thấp có từ P1 (esbuild, dev server)

## 7. Kết quả xử lý (agent nhận điền sau khi thực hiện)

-
