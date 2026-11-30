# PHIẾU BÀN GIAO - P1 nội dung -> P2 khung giao diện 2015

- **Mã phiếu**: 20261130-02
- **Từ**: agent-tsu2015 (phiên P1) - **Đến**: phiên P2
- **Thời điểm**: 21:10 30/11/2026
- **Trạng thái**: ĐÃ XỬ LÝ
- **Nhánh git**: `main` (chưa có remote - repo GitHub tạo ở P3)

## 1. Việc đã làm xong

- Astro **7.4.13** + TypeScript `strictest`, `npm ci --ignore-scripts` chạy được; Astro 5 bị loại vì lỗ hổng (ADR-0002 mục 4).
- Content collections (`src/content.config.ts`): `trang` (13 tệp `src/content/trang/<site>/*.md`, id = `<site>/<tên tệp>`),
  `site` (menu + banner + chân trang 3 site), `anh-goc` (73 mục, 100% ảnh 2015: 39 thay / 34 gỡ / 0 giữ), `anh-mo`
  (15 ảnh Wikimedia Commons ở `src/assets/goc/nui-cam/`, ghi tác giả + giấy phép), `hieu-ung` (11 mục bao 12 `.swf`).
- `docs/CONTENT_MAP.md` (bảng ảnh/hiệu ứng sinh từ JSON), ADR-0002 (phông Dancing Script, ảnh, văn bản bên thứ ba, Astro 7).
- Cổng: `npm run check` = astro check + tsc scripts + `scripts/kiem-noi-dung.ts` (tham chiếu, ảnh trong thân trang thuộc
  `anh-mo`, từ cấm, email/SĐT, đuôi tệp cấm, đủ 13 trang, 100% ảnh gốc được kiểm kê) + `xoa-exif --kiem`. `npm test`: 11 test.
- Gỡ tên người thật khỏi `docs/PLAN.md` + phiếu P0 và gộp vào commit P0 (chưa từng push).

## 2. Việc dang dở + bước tiếp theo CỤ THỂ

Làm Phase **P2** theo `docs/PLAN.md`. Lưu ý thêm từ P1:
- [ ] Đọc dữ liệu bằng `getCollection('trang')`, menu từ `site.json` (mục không có `trang` = mục 2015 chưa làm, hiển
      thị không bấm được). Route: `/<site>/<duongDan>/`, `duongDan: ''` = trang chủ site.
- [ ] Ảnh trong thân Markdown là đường dẫn tương đối tới `src/assets` -> Astro tự tối ưu; ảnh khung (banner, cột ảnh
      20/11) lấy từ `trang.anh[]`/`site.banner[]` -> `anh-goc` -> `thayBang` (`anh-mo`) hoặc `thayTuLam` (ô giữ chỗ đúng
      `rong`x`cao` gốc cho CLS = 0, rồi vẽ minh hoạ SVG: `minh-hoa-svg-20-11-p2`, `banner-css-p2`, `icon-svg-p2`, `nen-mau-css-p2`).
- [ ] Ghi công ảnh mở (tác giả, giấy phép, liên kết) - bắt buộc theo CC BY/BY-SA; nguồn văn bản `trang.nguon[]`.
- [ ] `npm i -E @fontsource/dancing-script` (subset vietnamese + latin, 400/700) cho tiêu đề thư pháp.
- [ ] `bieuMauTrungBay: true` (Hỗ trợ, Đăng ký): ô `disabled`, không `<form action>`.
- [ ] Dòng chữ chạy: `trang.chuChay` -> component `ChuChay` (CSS, dừng khi rê/focus).
- [ ] `/ve-do-an`: nói rõ khác biệt với bản 2015 (ảnh mở thay ảnh web, văn bản bên thứ ba rút gọn, đã gỡ dữ liệu cá nhân).
- [ ] Thêm route/trang vào cổng `kiem-noi-dung.ts` nếu cần (vd. kiểm mọi `trang` có route).

## 3. File liên quan / đang khóa

| Đường dẫn | Lý do | Còn khóa? |
| --- | --- | --- |
| (không) | | Không |

## 5. Cảnh báo và quyết định quan trọng

- `legacy/goc/` có dữ liệu cá nhân (trang Hỗ trợ: họ tên, SĐT, email, lớp/trường; `data.xml`: tên người) - MUST NOT
  chép vào `src/`, `docs/`, `logs/`, commit message. `.cache/trich/` (nháp) cũng chứa chúng - đã gitignore, đừng gỡ.
- Không ảnh 2015 nào được commit. Muốn dùng ảnh gốc nào phải có bằng chứng quyền -> sửa `anh-goc.json` + CONTENT_MAP.
- Astro content layer KHÔNG làm build lỗi khi `reference()` gãy - luôn chạy `npm run check` (cổng tự viết).
- `npm audit`: còn 1 lỗi mức thấp (esbuild, chỉ dev server). Cài gói luôn `--ignore-scripts --save-exact`.
- Trước P3 (tạo remote): reflog máy còn bản commit P0 cũ có tên người; `git push` chỉ đẩy commit hiện tại nên không lộ.
  Có thể dọn bằng `git reflog expire --expire=now --all && git gc --prune=now` nếu chủ dự án muốn.
- Commit KHÔNG thêm `Co-Authored-By` AI (quy tắc máy).

## 6. Trạng thái cổng kiểm

- [x] `npm run check` xanh (astro check 0 lỗi, tsc, kiem-noi-dung, xoa-exif --kiem)
- [x] `npm test` 11/11; `npm run build` chạy (0 trang - route làm ở P2)
- [x] `./scripts/check-standards.sh` đạt (3 lưu ý có sẵn trong `.standards/`)
- [x] `grep -ri "khoa\|vietdesigner\|violet\|photobucket" src/ public/` = 0

## 7. Kết quả xử lý (agent nhận điền sau khi thực hiện)

- 30/11/2026 (phiên P2): đủ mọi mục ở phần 2 (route, menu, ảnh khung `thayBang`/`thayTuLam` với ô đúng kích thước,
  ghi công ảnh ở chân trang + `/ve-do-an#ban-quyen`, Dancing Script, biểu mẫu trưng bày, ChuChay, `/ve-do-an`, test
  route khớp 13 trang). Bàn giao tiếp: phiếu `20261130-03_ban-giao-p2-giao-dien.md`.
