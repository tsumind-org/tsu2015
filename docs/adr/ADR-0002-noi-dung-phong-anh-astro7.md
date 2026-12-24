# ADR-0002 - Phông chữ, ảnh, chính sách nội dung bên thứ ba và nâng Astro 7

- **Trạng thái**: Chấp nhận - 30/11/2026 (phiên P1); mục 1 (phông) bị thay bởi ADR-0008
- **Sửa một phần**: ADR-0001 mục 2 (dòng "Khung site": Astro 5 -> Astro 7)
- **Căn cứ**: PLAN Q4 (tuân thủ bản quyền), Q5 (tác giả chỉ TsuMIND), Q6 (gỡ tên người); `SECURITY_BASELINE.md`
  (không phát hành phụ thuộc có lỗ hổng đã biết); kiểm kê chi tiết ở `docs/CONTENT_MAP.md`

## 1. Phông Thư pháp Công Thủy -> Dancing Script (OFL-1.1)

**Bối cảnh.** Bản 2015 dùng `face="thuphapcongthuy"` cho tiêu đề (site Núi Cấm, THK5) và nhúng phông này vào 4 tệp
Flash. Tệp `data/ThuphapCongthuy_Vectordep.vn.ttf` (và `.zip` cùng tên) KHÔNG kèm tệp giấy phép; bảng tên của phông ghi
"Bản Quyền Thiết Kế Của http://thiepcuoithanhcong.com.vn" kèm số điện thoại/email của một cơ sở in thiệp (thiết kế
14/02/2013). Trang tải (vectordep.vn) là trang chia sẻ lại, không phải bên giữ quyền. Không có văn bản nào cho phép nhúng
phông vào website (`@font-face` = phân phối tệp phông tới mọi khách truy cập).

**Quyết định.** Không dùng phông này trên website, không đưa tệp `.ttf/.zip` vào repo (cổng `kiem-noi-dung` chặn đuôi
`.ttf`). Thay bằng **Dancing Script** (Impallari Type, SIL Open Font License 1.1) - kiểu chữ viết tay mềm, có bộ ký tự
tiếng Việt đầy đủ, 4 độ đậm 400-700.

- Tự host WOFF2 qua `@fontsource/dancing-script` (chỉ subset `vietnamese` + `latin`, độ đậm 400 và 700), `font-display:
  swap`, preload tiêu đề; không gọi Google Fonts (CSP `font-src 'self'`). Cài ở P2 khi dựng giao diện.
- Phông thương mại nhúng trong `.swf` (Jokerman, Milano LET, Times New Roman, Copperplate Gothic) cũng không tái dùng: P4
  chọn phông mở tương đương (ghi vào `hieu-ung.json` khi làm).
- Văn bản giao diện ngoài phần trưng bày dùng phông thương hiệu TsuMIND (Exo 2/Inter) theo bộ quy ước.

**Đã cân nhắc.** Giữ phông gốc vì "bảo tàng" - loại: không chứng minh được quyền phân phối. Pattaya (OFL, có tiếng Việt)
- nét quá đậm, kém giống thư pháp. Xin phép cơ sở giữ quyền - có thể làm sau (chủ dự án), khi đó chỉ cần đổi token phông.

## 2. Ảnh: không đưa ảnh bên thứ ba không rõ quyền vào repo Public

**Bối cảnh.** Kiểm kê 72 tệp ảnh + 1 tham chiếu gãy: gần như toàn bộ là ảnh tải từ web năm 2015 (kích thước thumbnail
tìm kiếm ảnh 259x194, ảnh chụp có siêu dữ liệu máy ảnh của trang du lịch, banner/logo nhãn hiệu doanh nghiệp, ảnh quảng
cáo). Không ảnh nào xác minh được là ảnh tự chụp. Repo sẽ Public (Q7) - ảnh đã vào lịch sử git gần như không thể gỡ sạch.

**Quyết định.**
- Ảnh gốc 2015 chỉ ở `legacy/goc/` (gitignore). `src/content/anh-goc.json` kiểm kê 100% ảnh với quyết định `thay`/`go`
  + lý do; KHÔNG có quyết định `giu` cho ảnh nào ở P1.
- Ảnh phong cảnh Núi Cấm thay bằng 15 ảnh **giấy phép mở trên Wikimedia Commons** (CC BY-SA 3.0/4.0, CC BY 2.0), lưu ở
  `src/assets/goc/nui-cam/` bản rộng 1280px, ghi tác giả + giấy phép + liên kết trong `src/content/anh-mo.json`; P2 hiển
  thị ghi công dưới ảnh/trang nguồn. Ảnh chỉ đổi cỡ (không sửa nội dung) và chia sẻ lại cùng giấy phép.
- Site 20/11 không có ảnh mở phù hợp (ảnh duy nhất có người nhận diện được) -> minh hoạ SVG tự làm ở P2 (`thayTuLam`).
- Banner THK5 (ảnh + logo doanh nghiệp) dựng lại bằng CSS + ảnh mở, không logo nhãn hiệu người khác.
- Mọi ảnh trong `src/assets` qua `scripts/xoa-exif.ts` (bỏ APP1/APP13/COM của JPEG, tEXt/eXIf của PNG, chú thích GIF;
  không giải mã lại nên không mất chất lượng); `npm run check` chặn ảnh còn siêu dữ liệu.
- Chủ dự án có ảnh tự chụp/tư liệu gốc -> đặt vào `legacy/bo-sung/`, phiên sau đổi `quyetDinh` sang `giu`.

## 3. Văn bản bên thứ ba

| Loại | Cách xử lý |
| --- | --- |
| Văn bản nhóm tự viết 2015 (lời chào, giới thiệu trang, ghi chú biểu mẫu, menu) | Giữ nguyên văn |
| Wikipedia tiếng Việt (bài "Núi Cấm", "Ngày Nhà giáo Việt Nam") | Giữ, ghi nguồn + CC BY-SA 3.0 (bản 2015), nêu "có lược bớt" |
| Bài báo (Người Lao Động, Báo An Giang) | Chỉ 1 câu trích + tên báo + liên kết (Q4) |
| Thơ tác giả hiện đại, bài văn sưu tầm không rõ tác giả | Tối đa 2 câu trích + tên tác giả khi biết |
| Lời bài hát, tệp nhạc | Gỡ, chỉ dẫn nơi nghe (Q4) |
| Thông tin du lịch của doanh nghiệp | Giữ dữ kiện (vị trí, số liệu, tên địa điểm), câu văn mô tả dài chỉ giữ câu mở đầu |
| Ca dao, sách cổ (Đại Nam nhất thống chí, Gia Định thành thông chí) | Phạm vi công cộng - giữ |
| Họ tên, SĐT, email, trường/lớp của người thật | Gỡ hoàn toàn (Q5, Q6); cổng kiểm chặn mẫu email/SĐT |

## 4. Nâng Astro 5 -> Astro 7 (và Vitest 4.1.x)

**Bối cảnh.** `npm audit` với Astro 5.18.2 (bản 5.x cuối): 1 critical + 3 high (XSS `define:vars`, XSS tên thuộc tính
spread props, server island; zod, sharp/libvips). Bản vá chỉ có ở Astro >= 7.4.7. Vitest 4.0.x có lỗ hổng `@vitest/mocker`.

**Quyết định.** Dùng `astro@7.4.13`, `@astrojs/markdown-remark@7.3.10`, `vitest@4.1.12` (ghim chính xác). Còn 1 lỗi
mức thấp: esbuild chỉ ảnh hưởng dev server (`astro dev`) - không vào bản build; Dependabot (P3) theo dõi. Kiến trúc ADR-0001
giữ nguyên; content layer Astro 7 vẫn `defineCollection` + `glob`/`file` + `reference()`.

**Lưu ý kỹ thuật phát hiện ở P1.**
- Content layer chỉ ghi log khi `reference()` gãy, không làm `astro check/build` thất bại -> thêm cổng
  `scripts/kiem-noi-dung.ts` (trong `npm run check` + Vitest) để "liên kết gãy là lỗi build" thật sự.
- `glob` loader lấy trường frontmatter `slug` làm id -> đặt tên trường đường dẫn là `duongDan`.

## 5. Hệ quả

- Website khác bản 2015 ở ảnh (ảnh mở cùng chủ đề) và độ dài văn bản bên thứ ba; bố cục, màu, menu, cấu trúc trang giữ.
  Trang `/ve-do-an` (P2) phải nói rõ điều này với người xem.
- Muốn khôi phục ảnh/văn bản gốc nào: chỉ khi có bằng chứng quyền (ảnh tự chụp, giấy phép, đồng ý của tác giả) - ghi vào
  CONTENT_MAP rồi đổi quyết định.
