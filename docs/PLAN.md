# KẾ HOẠCH - Tsu 2015 (bảo tàng số website đồ án thời sinh viên)

> Kế hoạch v1.0.0, đã xong. Từ v2.0.0 giao diện theo `docs/adr/ADR-0008-giao-dien-hien-dai.md`, không còn giữ diện mạo 2015.

> Từ 24/12/2026 (ADR-0007): không có trang quản trị, Access, Turnstile, R2 hay biểu mẫu lưu bút. Các mục P3, P5, P6 về những phần đó giữ lại làm lịch sử.

> Mẫu theo `.standards/docs/AGENT_PROTOCOL.md` mục 4.2. **Một Phase mỗi ngữ cảnh**: xong Phase -> đánh `[x]` -> cập nhật
> `logs/STATE.md` -> commit (+ push/PR khi đã có remote) -> phiếu bàn giao -> AKB -> DỪNG, báo một dòng
> `✅ Phase <id> xong. Gõ /clear rồi "tiếp" để sang Phase <id kế>.` Kiến trúc: `docs/adr/ADR-0001-kien-truc-tsu2015.md`.

- **Mục tiêu**: biến 3 website học sinh/sinh viên năm 2015 (Cáp treo Núi Cấm, Kỷ niệm 20/11, Núi Cấm THK5) thành
  **"Tsu 2015" - bảo tàng số** tại `https://2015.tsumind.com`: giữ đúng giao diện năm 2015, chạy chính xác trên mọi
  hệ điều hành/thiết bị, tải tức thì, bảo mật đạt mức khắt khe nhất, chi phí 0 đồng.
- **Ràng buộc đã chốt với chủ dự án (30/11/2026)**:
  - Q1 Định hướng: **bảo tàng số** - trang cổng phong cách 2015 dẫn vào cả 3 site gốc, khôi phục nguyên vẹn bố cục.
  - Q2 Flash: **viết lại toàn bộ** bằng CSS/Canvas/TypeScript (không Ruffle, không tệp `.swf` trên website).
  - Q3 Tính năng động: **sổ lưu bút + bộ đếm/người đang xem realtime**, **tìm kiếm toàn site**, **trang quản trị nội
    dung** (sau Cloudflare Access). **KHÔNG** có đăng nhập/đăng ký cho khách (form Đăng ký 2015 chỉ trưng bày dạng ảnh/
    bản vô hiệu, không thu dữ liệu). Định vị: *website giới thiệu cá nhân trong đồ án tốt nghiệp - dự án nổi bật thời
    sinh viên*.
  - Q4 Bản quyền: **tuân thủ pháp lý** - gỡ quảng cáo vietdesigner.net, Flash violet.vn, ảnh photobucket; bài báo AGO
    chỉ giữ trích dẫn ngắn + link nguồn; 2 bài hát ("Người thầy", "An Giang ơi") thay bằng link nghe chính thức.
  - Q5 Tác giả: chỉ ghi **TsuMIND** ("Tsu 2015 - dự án thời sinh viên của TsuMIND"), không họ tên thật/trường.
  - Q6 Tên người thật trong `data.xml` (mục banner đầu tiên): **gỡ** khỏi nội dung; bản gốc chỉ ở `legacy/goc/` (gitignore),
    KHÔNG BAO GIỜ commit.
  - Q7 Tên miền **`2015.tsumind.com`** (staging `2015-staging.tsumind.com` sau Access); repo **`tsumind-org/tsu2015`
    Public**; tên sản phẩm "Tsu 2015", slug `tsu2015`.
  - Chi phí 0 đồng (`FREE_TIER_STACK.md`); chủ dự án cấp token qua `~/.config/tsumind/*.env`, thu hồi sau.
- **Ngoài phạm vi**: tài khoản người dùng/đăng nhập khách, bình luận không kiểm duyệt, quảng cáo thật, theo dõi bằng
  cookie, tải về tệp `.fla/.swf/.doc/.mp3` gốc, app di động/desktop.

## Ngân sách chất lượng (áp dụng cho MỌI Phase từ P2)

| Hạng mục | Ngưỡng bắt buộc (CI chặn merge) |
| --- | --- |
| Lighthouse (di động, 4G mô phỏng) | Performance/Accessibility/Best Practices/SEO = 100 (cho phép >= 98 Performance trên CI) |
| Core Web Vitals | LCP < 1,2 s; CLS = 0; INP < 100 ms; TTFB < 200 ms từ biên SIN/HKG |
| JavaScript | <= 30 KB gzip mỗi trang (islands TS thuần, không framework runtime); 0 JS ở trang chỉ đọc khi tắt hiệu ứng |
| Ảnh | AVIF/WebP + `srcset`, có `width/height`, xoá EXIF; tổng trang đầu <= 400 KB |
| Realtime | Cập nhật người đang xem/sổ lưu bút tới mọi tab < 300 ms (WebSocket Durable Object, gợi ý vị trí `apac`) |
| Bảo mật | Mozilla Observatory A+, securityheaders.com A+, CSP không `unsafe-inline`/`unsafe-eval`, Trusted Types |
| Truy cập | WCAG 2.1 AA (axe 0 lỗi), `prefers-reduced-motion` tắt mọi hiệu ứng chạy, điều khiển được bằng bàn phím |
| Trình duyệt | Playwright: Chromium, Firefox, WebKit × máy tính 1366, máy tính bảng 768, điện thoại 360 |

## Phase P0 - Khởi tạo dự án + kế hoạch

**Nghiệm thu**: thư mục `~/projects/tsu2015` có git, `.standards` v10.7.1, `AGENTS.md`, `CLAUDE.md`, PLAN, ADR-0001,
`logs/STATE.md`, `logs/LOCKS.md`, phiếu bàn giao P0; `./scripts/check-standards.sh` chạy được; commit đầu tiên.
**Mô hình**: Opus (lập kế hoạch, kiến trúc)

- [x] Khảo sát bản gốc `C:\Users\tsumind\Downloads\tsu2015` (119 tệp, 3 site, 12 `.swf`) + hỏi chủ dự án Q1-Q7
- [x] Tạo repo máy, đồng bộ bộ quy ước, chép bản gốc vào `legacy/goc/` (gitignore)
- [x] `docs/PLAN.md`, `docs/adr/ADR-0001-kien-truc-tsu2015.md`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `logs/*`
- [x] Cổng kiểm; cập nhật `logs/STATE.md`; commit; phiếu `logs/handover/20261130-01_*`

## Phase P1 - Kiểm kê + làm sạch nội dung (content collections)

**Nghiệm thu**: `docs/CONTENT_MAP.md` liệt kê 100% trang/ảnh/hiệu ứng gốc -> đích (giữ/thay/gỡ + lý do);
`src/content/**` (Markdown + frontmatter) cho 13 trang gốc qua schema Zod; `grep -ri "khoa\|vietdesigner\|violet\|photobucket"
src/ public/` = 0 kết quả ngoài trích dẫn nguồn hợp lệ; ảnh gốc ở `src/assets/goc/` đã xoá EXIF; `npm run check` xanh.
**Mô hình**: Sonnet

- [x] Khởi tạo Astro 5 + TypeScript strict tối thiểu (chỉ để có `astro check` + content collections; layout làm ở P2)
- [x] Script `scripts/trich-noi-dung.ts` (chạy 1 lần): đọc `legacy/goc/**/*.html` (UTF-8, CRLF) -> Markdown sạch (bỏ
      `<font>`, `<marquee>`, script quảng cáo) + frontmatter `site`, `slug`, `title`, `order`, `anh[]`, `nguon[]`
- [x] Schema `src/content.config.ts`: collection `trang` (3 site: `nui-cam`, `20-11`, `thk5`), collection `hieu-ung`
      (sao rơi, hoa rơi, đồng hồ số, logo, banner - thông số trích từ `CODE SAO RƠI.txt` + `data.xml`), quan hệ
      `reference()` chặt giữa trang <-> ảnh <-> menu để link gãy là lỗi build
- [x] Pháp lý (Q4/Q6): gỡ quảng cáo/nhúng ngoài; bài AGO -> trích <= 2 câu + link nguồn; nhạc -> link nguồn chính thức;
      gỡ tên người ở banner; ảnh tải từ web khác: ghi nguồn hoặc thay ảnh tự chụp/ảnh giấy phép mở (ghi vào CONTENT_MAP)
- [x] Phông Thư pháp Công Thủy: kiểm giấy phép (vectordep.vn). Không chứng minh được quyền dùng web -> thay phông mở
      hỗ trợ tiếng Việt (ghi quyết định vào ADR-0002); được dùng -> subset + WOFF2 tự host
- [x] Ảnh: sao `legacy/goc` -> `src/assets/goc/<site>/` tên kebab-case không dấu, `exiftool -all=`, giữ bản tỉ lệ gốc
- [x] Cổng kiểm + `astro check`; cập nhật STATE; commit; phiếu bàn giao P1

**Kết quả P1 (30/11/2026)** - lệch so với kế hoạch, lý do ở ADR-0002:
- Astro **7.4.13** thay Astro 5 (Astro 5.x có lỗ hổng critical/high, bản vá chỉ ở 7.x).
- `trich-noi-dung.ts` (parse5) ghi bản NHÁP vào `.cache/trich/` (gitignore) vì nháp còn nguyên văn bên thứ ba + dữ liệu
  cá nhân; `src/content/trang/**` là bản biên tập pháp lý từ nháp. Trường đường dẫn tên `duongDan` (glob loader lấy
  `slug` làm id).
- Collection: `trang`, `site`, `anh-goc` (kiểm kê 100% ảnh 2015), `anh-mo` (15 ảnh Wikimedia Commons có giấy phép),
  `hieu-ung` (12 `.swf` + Flash nhúng ngoài + marquee). Astro không làm build thất bại khi `reference()` gãy -> thêm cổng
  `scripts/kiem-noi-dung.ts` (trong `npm run check`).
- Ảnh: KHÔNG ảnh 2015 nào vào repo (không chứng minh được quyền); ảnh Núi Cấm thay bằng ảnh mở ở `src/assets/goc/nui-cam/`,
  20/11 chờ minh hoạ SVG ở P2. EXIF xoá bằng `scripts/xoa-exif.ts` (không cần exiftool).
- Phông: Dancing Script (OFL-1.1) thay Thư pháp Công Thủy (không có giấy phép web).


## Phase P2 - Khung giao diện 2015 + 3 site + trang cổng

**Nghiệm thu**: `npm run build` ra site tĩnh đủ 13 trang gốc + cổng + "Về đồ án" + 404; so ảnh chụp với bản gốc
(Playwright, máy tính 1366) đúng bố cục; điện thoại 360 không cuộn ngang; html-validate 0 lỗi; axe 0 lỗi; JS 0 KB
(chưa hiệu ứng).
**Mô hình**: Sonnet

- [x] Token giao diện `src/styles/tokens.css` từ màu gốc (`#FFFFCC`, `#00FFFF`, `#000099`, `#0000FF`...) - cấm hard-code
      ngoài tệp token; kiểm tương phản (`.standards/scripts/check-contrast.mjs`), chỉnh nhẹ màu chữ nếu < 4.5:1 và ghi lại
- [x] Component Astro: `KhungBang` (bảng 1050px -> CSS Grid co giãn), `TieuDe`, `BannerTruot`, `Menu`, `ChuChay`
      (marquee bằng CSS animation, dừng khi rê chuột/focus), `CotQuangCao` (ô quảng cáo giả lập 2015 trỏ sản phẩm
      tsumind, ẩn < 1000px như bản gốc), `ChanTrang` (TsuMIND, liên kết pháp lý)
- [x] Layout riêng cho từng site: `nui-cam` (4 trang), `20-11` (Trang chủ, Lời tri ân, Ý nghĩa, Đăng ký = bản trưng bày
      vô hiệu, không `<form action>`), `thk5` (5 trang)
- [x] Trang cổng `/` phong cách 2015 (giới thiệu bảo tàng, 3 thẻ site, dòng thời gian 2015 -> 2026) + `/ve-do-an`
      (bối cảnh đồ án, công nghệ 2015: XHTML/Dreamweaver/Flash vs 2026) + `/404`
- [x] Đường dẫn: `/nui-cam/gioi-thieu`... tiếng Việt không dấu; chuyển hướng 301 tên tệp gốc (`/TrangChu.html` ->
      `/nui-cam/`) qua `_redirects`/Worker
- [x] Vitest (tiện ích), Playwright smoke + so ảnh, html-validate, axe; cập nhật STATE; commit; phiếu P2

**Kết quả (30/11/2026)**: 16 trang (13 gốc + `/` + `/ve-do-an` + `/404`), 0 JS, 0 `style=`; `npm run check` xanh (thêm
`kiem-tuong-phan` 35 cặp, `kiem-giao-dien`, `sinh-chuyen-huong --kiem`); Vitest 28; html-validate 0 lỗi; Playwright 103 đạt
(Chromium 1366 + 360: axe 0 lỗi, không cuộn ngang, so bố cục với `legacy/goc` ở 1366). Lệch hệ thiết kế: ADR-0003.
Firefox/WebKit + 768px vào ma trận CI ở P3.

## Phase P3 - GitHub + CI/CD + hạ tầng Cloudflare + lần triển khai đầu

**Nghiệm thu**: repo `tsumind-org/tsu2015` Public có ruleset `main` (PR + CI bắt buộc, cấm force-push), secret
scanning + push protection + CodeQL + Dependabot bật; CI xanh; `https://2015.tsumind.com` trả 200 qua Worker static
assets; Observatory A+; `2015-staging.tsumind.com` sau Access; `curl -I` thấy đủ header mục ADR-0001 §5.
**Mô hình**: Opus (bảo mật, quyền, hạ tầng)

- [x] Kiểm `~/.config/tsumind/` bằng `noleak-inspect.py` (KHÔNG in giá trị); thiếu token/quyền -> ghi việc OWNER, làm
      phần còn lại
- [x] Tạo repo bằng `GH_TOKEN=$(gh auth token --user tsudev-tsudev) gh repo create tsumind-org/tsu2015 --public`
      (đọc memory `gh-shared-account-protocol` trước); bật bảo mật repo; ruleset; mô tả + topics
- [x] Workflow `ci.yml` (Action ghim SHA, `permissions: read`, `npm ci --ignore-scripts`): lint, `astro check`, Vitest,
      build, Playwright 3 trình duyệt, html-validate, axe, lychee (link gãy), Lighthouse CI theo ngân sách, gitleaks
      (binary ghim sha256), OSV-Scanner, `check-standards.sh`; `codeql.yml`; `dependabot.yml`
- [x] `wrangler.jsonc`: Worker `tsu2015` + static assets, `compatibility_date` ghim, route custom domain
      `2015.tsumind.com`, `observability` bật; header bảo mật + CSP băm (hash) do build sinh (`scripts/sinh-csp.ts`)
- [x] Workflow `deploy.yml`: merge `main` -> deploy production; PR -> staging (token Cloudflare phạm vi hẹp trong
      GitHub Secrets, môi trường `production` có duyệt). Ghi chú: trước khi có token dùng `wrangler deploy` ở máy
- [x] (DNS xong; phần còn lại không làm: website tĩnh, đường lạ chỉ trả 404, luật cấp zone thuộc repo hạ tầng) Cloudflare: DNS proxied, WAF managed rules + rule chặn phương thức lạ/đường dẫn quét (`/wp-*`, `.php`, `.env`),
      Bot Fight Mode, Access app cho `2015-staging`; ghi cấu hình vào `docs/HA_TANG.md` (hoặc `tsumind-infra` qua phiếu)
- [x] Cập nhật STATE; PR + merge; phiếu P3

**Kết quả (24/12/2026)**: `wrangler.jsonc`, header + CSP, `ci.yml` (gitleaks, OSV, Semgrep, 5 cấu hình trình duyệt), Dependabot, script
triển khai. Khác kế hoạch: repo Private nên không có CodeQL và ruleset; `deploy.yml` gộp thành job trong `ci.yml`; không có staging.
Đã triển khai và CI chạy thật từ 24/12/2026 sau khi repo thành Public (ADR-0005); dữ liệu chuyển khỏi D1 (ADR-0006).

## Phase P4 - Hiệu ứng thay Flash (CSS/Canvas, TypeScript)

**Nghiệm thu**: thay đủ 12 hiệu ứng Flash theo `CONTENT_MAP.md`; 60 fps trên điện thoại tầm trung (Performance panel,
CPU throttle 4x: không frame > 50 ms); tạm dừng khi tab ẩn/ra khỏi màn hình; `prefers-reduced-motion` -> ảnh tĩnh;
JS hiệu ứng <= 12 KB gzip/trang; Lighthouse vẫn 100.
**Mô hình**: Sonnet

- [x] `src/hieu-ung/sao-roi.ts` (Canvas, 100 sao, tốc độ/scale như `CODE SAO RƠI.txt`), `hoa-roi-theo-chuot.ts`,
      `dong-ho-so.ts`, `logo-dong.ts`, `banner-trinh-chieu.ts` (thay `banner.swf` + `data.xml`: chuyển cảnh, nút số, tự
      chạy), `CacTV`/`THK5`/`LOGOBanner` theo nội dung khung hình trích từ `.swf` (xuất khung hình bằng công cụ ngoại
      tuyến, chỉ lấy ảnh/chữ tự làm)
- [x] Chung: `IntersectionObserver` + `visibilitychange` tạm dừng, `requestAnimationFrame`, `devicePixelRatio` giới hạn 2,
      OffscreenCanvas khi có; nút "Tắt hiệu ứng" (nhớ bằng `localStorage` bọc try/catch)
- [x] Test: Vitest (logic), Playwright (hiệu ứng có/không theo reduced-motion), đo khung hình; STATE; PR; phiếu P4

**Kết quả (24/12/2026)**: đủ hiệu ứng, phòng hiệu ứng `/effects/`, nút tắt. PR #5.

## Phase P5 - API realtime: sổ lưu bút + bộ đếm + người đang xem

**Nghiệm thu**: gửi lời lưu bút -> chờ duyệt (không hiện công khai trước khi duyệt); bản đã duyệt và số người đang xem
đẩy tới mọi tab < 300 ms; Turnstile bắt buộc; giới hạn 3 lời/giờ/IP-băm; payload > 2 KB, HTML, link -> 4xx; test tích
hợp Workers (`@cloudflare/vitest-pool-workers`) xanh; không lưu IP thô.
**Mô hình**: Opus (thiết kế dữ liệu + chống lạm dụng), thực thi Sonnet

- [x] `src/worker/` Hono: `GET /api/luu-but` (phân trang con trỏ), `POST /api/luu-but` (Zod: tên <= 40, lời <= 500 ký
      tự, chuẩn hoá NFC, chặn URL/HTML), `GET /api/thong-ke`, `GET /api/truc-tiep` (WebSocket nâng cấp vào DO)
- [x] D1 migration `0001_luu_but.sql` (`luu_but`: id, ten, loi, tao_luc, trang_thai `cho|duyet|an`; `luot_xem` theo ngày
      và theo trang); truy vấn tham số hoá 100%
- [x] Durable Object `PhongTrucTiep` (SQLite, WebSocket Hibernation API): đếm người đang xem theo trang, phát lời mới
      duyệt; ping/pong; giới hạn kết nối/IP
- [x] Chống lạm dụng: Turnstile siteverify phía máy chủ; rate limit binding Workers; IP chỉ dùng HMAC(IP, khoá xoay theo
      ngày) giữ 24 giờ; lọc từ ngữ thô tục cơ bản tiếng Việt; tất cả lời mới ở `cho`
- [x] Giao diện 2015: "Sổ lưu bút" + "Bộ đếm truy cập" kiểu đồng hồ số + "Đang online: N" (island TS, tự kết nối lại
      có backoff, ngắt khi tab ẩn lâu); STATE; PR; phiếu P5

**Kết quả (24/12/2026)**: đủ mục, đường API đặt tên tiếng Anh (`/api/guestbook`...). PR #6. Độ trễ < 300 ms mới kiểm ở máy.

## Phase P6 - Trang quản trị nội dung (sau Cloudflare Access)

**Nghiệm thu**: `/quan-tri` và `/api/quan-tri/*` chỉ truy cập được qua Access (email chủ dự án); Worker xác minh JWT
`Cf-Access-Jwt-Assertion` (JWKS, `aud`, `iss`, `exp`) - thiếu/sai -> 403 dù Access bị cấu hình nhầm; duyệt/ẩn/xoá lời
lưu bút, sửa thông báo, tải ảnh lên R2 (chỉ JPEG/PNG/WebP/AVIF <= 5 MB, kiểm magic bytes, xoá EXIF); nhật ký kiểm toán
D1; test xanh.
**Mô hình**: Opus (xác thực, quyền)

- [x] (không làm, ADR-0007) Access application + policy (email chủ dự án, phiên 12 giờ, bắt buộc passkey/OTP) - qua API nếu token đủ quyền,
      không thì ghi việc OWNER kèm hướng dẫn từng bước
- [x] Middleware xác minh Access JWT (`jose`, JWKS cache), CSRF: chỉ nhận `Content-Type: application/json` + kiểm
      `Origin`; mọi thao tác ghi `nhat_ky_quan_tri`
- [x] Giao diện quản trị gọn (không cần phong cách 2015): bảng lời chờ duyệt (`DATA_TABLE.md`), mục "Thông báo" (Markdown
      an toàn, `RICH_TEXT_EDITOR.md` nếu có soạn thảo), thư viện ảnh R2 (`cdn` qua Worker, `Cache-Control` immutable)
- [x] Nội dung bảo tàng 2015 vẫn tĩnh trong git (bất biến là tính năng); quản trị chỉ quản lý phần động; STATE; PR; phiếu P6

**Kết quả (24/12/2026)**: quản trị tách thành Worker riêng (ADR-0004). PR #7. Chưa tạo ứng dụng Access: chờ duyệt tên miền.

## Phase P7 - Tìm kiếm + SEO + hoạt động ngoại tuyến

**Nghiệm thu**: tìm "nui cam" (không dấu) ra trang có "Núi Cấm" < 50 ms sau khi gõ; `sitemap.xml`, `robots.txt`,
dữ liệu có cấu trúc (`WebSite`, `CreativeWork`, `BreadcrumbList`) hợp lệ; Open Graph + ảnh chia sẻ; mở lại site khi mất
mạng vẫn xem được các trang đã ghé; Lighthouse 100.
**Mô hình**: Sonnet

- [x] Pagefind (chỉ mục tĩnh lúc build, tải theo mảnh) + chuẩn hoá tiếng Việt không dấu theo `SEARCH_AND_FILTER.md`;
      ô tìm kiếm kiểu 2015 ở thanh menu, phím `/` để focus
- [x] SEO: `@astrojs/sitemap`, canonical, `hreflang vi`, meta mô tả từng trang, ảnh OG sinh lúc build
- [x] Service worker (Workbox hoặc tự viết tối giản): precache khung + stale-while-revalidate trang; không cache `/api`
      và `/quan-tri`; manifest PWA + bộ biểu tượng từ `.standards` brand
- [x] Cloudflare Web Analytics (không cookie) nếu chủ dự án đồng ý - mặc định TẮT; STATE; PR; phiếu P7

**Kết quả (24/12/2026)**: tìm kiếm tự viết thay Pagefind (ADR-0004), Web Analytics tắt. PR #8.

## Phase P8 - Pháp lý + gia cố bảo mật + kiểm thử xâm nhập

**Nghiệm thu**: trang `/chinh-sach-rieng-tu`, `/dieu-khoan`, `/ban-quyen-nguon` theo `.standards/templates/legal`;
`/.well-known/security.txt` (ký, hạn 1 năm); HSTS preload đủ điều kiện; OWASP ZAP baseline 0 cảnh báo mức Medium+;
`npm audit`/OSV 0 lỗ hổng High+; phiếu `SECURITY_REVIEW` đóng; `check-central-login.sh` 0 nghi vấn.
**Mô hình**: Opus (rà soát bảo mật trước phát hành)

- [x] Đối chiếu `LEGAL_COMPLIANCE.md` + `SECURITY_BASELINE.md` (Luật An ninh mạng, Luật Bảo vệ dữ liệu cá nhân, Nghị định
      13/2023, quy định nền tảng Google/Microsoft/Apple): dữ liệu thu = tên hiển thị + lời lưu bút; thời hạn lưu; quyền
      yêu cầu xoá (`DSR_PROCEDURE.md`)
- [x] Rà CSP/Trusted Types (Report-Only -> Enforce), `Permissions-Policy` khoá hết API không dùng, COOP/CORP, SRI
- [x] ZAP baseline + thử thủ công: XSS lưu bút, CSRF quản trị, bypass Access, WebSocket flood, cache poisoning
- [x] Phiếu `logs/handover/YYYYMMDD-LOGIN1_*` (một cổng đăng nhập: website không có đăng nhập - đạt); STATE; PR; phiếu P8

**Kết quả (24/12/2026)**: đường dẫn là `/privacy/`, `/terms/`; ghi công ảnh ở `/ve-do-an/#ban-quyen`. ZAP 0 cảnh báo. PR #9. `security.txt` chưa
ký; HSTS do zone `tsumind.com` quyết.

## Phase P9 - Nghiệm thu đa thiết bị + phát hành v1.0.0

**Nghiệm thu**: ma trận thật (Windows/Edge, macOS/Safari, Android/Chrome, iOS/Safari, Linux/Firefox) qua Playwright +
BrowserStack miễn phí cho mã nguồn mở nếu có; mọi cổng xanh; tag `v1.0.0` + GitHub Release + CHANGELOG; README có ảnh
chụp; AKB tổng kết; báo chủ dự án thu hồi token.
**Mô hình**: Sonnet (Opus duyệt cuối)

- [x] Chạy toàn bộ ngân sách chất lượng trên production, ghi số liệu vào `docs/NGHIEM_THU.md`
- [x] Sửa lỗi tồn đọng; CHANGELOG; tag + release; liên kết từ `tsumind.com/apps` (phiếu sang repo `tsumind`)
- [x] Phiếu đóng dự án (`BG-0028`). Không thu hồi token: CI cần nó để tự triển khai

**Kết quả (24/12/2026)**: website chạy ở `2015.tsumind.com`, số liệu production ở `docs/NGHIEM_THU.md`, phát hành v1.0.0. Còn: thiết bị thật.

## Việc cần chủ dự án (agent không tự làm được)

- [x] (thay bằng token trong environment `production`, `docs/HA_TANG.md` mục 1) Trước P3: tạo token Cloudflare phạm vi hẹp, hạn 30 ngày, lưu `~/.config/tsumind/tsu2015-cloudflare.env`
      (`chmod 600`, dạng `CLOUDFLARE_API_TOKEN=...` + `CLOUDFLARE_ACCOUNT_ID=...`). Quyền: Account - Workers Scripts Edit,
      D1 Edit, Workers R2 Storage Edit, Turnstile Sites Edit, Access: Apps and Policies Edit, Account Settings Read;
      Zone `tsumind.com` - Workers Routes Edit, DNS Edit, Zone WAF Edit, Config Rules Edit, Zone Read
- [x] (không cần) Trước P3: xác nhận tài khoản `gh` `tsudev-tsudev` còn quyền admin org `tsumind-org` (hoặc tạo `github.env` theo
      `TSUMIND_MIGRATION.md` mục 0.7)
- [x] (không cần, ADR-0007) P6: email đăng nhập Cloudflare Access cho trang quản trị (agent không ghi email vào repo)
- [x] (tuỳ chọn, thêm lúc nào cũng được) P1: nếu có ảnh tự chụp/tư liệu gốc thay cho ảnh lấy từ web khác - cung cấp vào `legacy/bo-sung/`
- [x] (không thu hồi, CI đang dùng; tạo lại khi tới hạn) P9: thu hồi mọi token đã cấp

## Kế hoạch huy hiệu

Theo `.standards/docs/CERTIFICATION.md` mục 3. Sản phẩm chỉ là website.

| Mã | Huy hiệu | Trạng thái | Hồ sơ | Hạn | Người làm |
| --- | --- | --- | --- | --- | --- |
| C1 | OpenSSF Best Practices | đạt passing (18666) | `docs/certification/openssf-best-practices.md` | 31/01/2027 | agent |
| C2 | OpenSSF Scorecard | đang chạy, 6.5/10 ngày 24/12/2026; lý do ở `docs/THREAT_MODEL.md` | `.github/workflows/scorecard.yml` | 31/01/2027 | agent |
| C3 | Chữ ký và chứng thực bản phát hành | không áp dụng: không phát hành tệp cài | - | - | - |
| C9 | Search Console + Bing (Domain `tsumind.com`) | website đạt mục 2.2 | `public/robots.txt` | khi website lên | phiên điều phối |
| C10 | Nhãn hiệu | không áp dụng: có phí (nguyên tắc chi phí 0) | - | - | - |
| C11 | Quyền tác giả | không áp dụng: có phí (nguyên tắc chi phí 0) | - | - | - |
