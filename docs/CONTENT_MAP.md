# CONTENT_MAP - Kiểm kê và đối chiếu nội dung 2015 -> Tsu 2015

> Nguồn sự thật cho dữ liệu: `src/content/*.json` + `src/content/trang/**`. Bảng ảnh và hiệu ứng dưới đây SINH TỪ JSON
> (phiên P1); sửa quyết định thì sửa JSON rồi cập nhật bảng. Chính sách pháp lý: `docs/adr/ADR-0002-noi-dung-phong-anh-astro7.md`.
> Bản gốc ở `legacy/goc/` (gitignore, KHÔNG commit). Cổng tự động: `npm run check` (`scripts/kiem-noi-dung.ts`).

Ký hiệu quyết định: **Giữ** (nguyên văn/nguyên tệp) - **Thay** (dựng lại/thay bằng nội dung có quyền) - **Gỡ** (không đưa
lên website).

## 1. Tổng quan bản gốc (119 tệp)

| Nhóm | Số lượng | Quyết định |
| --- | --- | --- |
| Trang HTML | 13 (Núi Cấm 4, 20/11 4, THK5 5) | Nội dung -> `src/content/trang/<site>/*.md` (mục 2) |
| Ảnh JPG/PNG/GIF | 72 tệp + 1 tham chiếu gãy (`image/AnhBanner1.jpg`) | 39 Thay, 34 Gỡ, 0 Giữ (mục 3) |
| Flash `.swf` (+ `.fla` nguồn) | 12 `.swf`, 11 `.fla` + 1 Flash nhúng ngoài | Viết lại bằng Canvas/CSS ở P4 (mục 4) |
| Nhạc `.mp3` | 2 | Gỡ, chỉ dẫn nơi nghe (mục 5) |
| Khác | `data.xml`, `swfobject.js`, `CODE SAO RƠI.txt`, 2 `.doc`, phông `.ttf` + `.zip` | mục 5 |
| Rác hệ thống | `Thumbs.db`, `_notes/` | Đã bỏ khi chép vào `legacy/goc/` (P0) |

Phần lặp ở MỌI trang site Núi Cấm và đã bỏ toàn bộ: khối `divAdRight` (5 ảnh quảng cáo trỏ `vietdesigner.net`),
`divAdLeft` (Flash `d.violet.vn/.../hoasen1.swf`), script `FloatTopDiv`/`ShowAdDiv` + `document.write` (cột quảng cáo
trôi, `setTimeout` 1 ms), ảnh `i1187.photobucket.com/.../Hot.gif` cạnh tiêu đề, cột phải 4 banner liên kết doanh nghiệp
(Facebook Andesco, lamviennuicam.com, luhanhangiang.vn, cangdulichchaudoc.vn), 2 iframe Google Maps nhúng (vi phạm CSP,
theo dõi bên thứ ba - P2 thay bằng liên kết bản đồ thường nếu cần), liên kết Wikipedia "An Giang" (P2 có thể giữ dạng
liên kết), ô nổi góc phải dưới (Flash `Sao1.swf` + liên kết ngoài -> hiệu ứng `sao-goc-noi`, trỏ về cổng).
Chân trang "Bản quyền của Nhóm ..." (tên gọi thành viên) và địa chỉ doanh nghiệp -> thay bằng chân trang TsuMIND (Q5).

## 2. Trang (13/13)

| Tệp gốc | Đích | Giữ | Thay/Gỡ + lý do |
| --- | --- | --- | --- |
| `TrangChu.html` | `trang/nui-cam/trang-chu.md` -> `/nui-cam/` | Lời chào, dòng `***` màu, chữ chạy (1 câu), bố cục 5 ảnh + 5 khổ thơ | 5 bài thơ của tác giả khác (Chim Trắng, Nguyên Anh, chưa rõ tác giả) chép nguyên bài -> mỗi bài 2 câu trích + tên tác giả; 5 ảnh web -> ảnh Commons |
| `GioiThieu.html` | `trang/nui-cam/gioi-thieu.md` | Tiêu đề, "Cập nhật lần cuối 13:14 09/11/2015", dữ kiện vị trí/công trình/điểm tham quan | Văn mô tả dài của doanh nghiệp (nguồn Andesco) -> câu mở đầu + dữ kiện dạng danh sách; khối "Thành viên trong nhóm" (3 tên gọi) gỡ (Q5) |
| `HoTro.html` | `trang/nui-cam/ho-tro.md` | Đoạn giới thiệu trang hỗ trợ, ghi chú "chỉ là nội dung minh họa" | Khối LIÊN HỆ gỡ toàn bộ: họ tên thật 2 người, số điện thoại, 2 email cá nhân, lớp/khoa/trường + địa chỉ trường (Q5, dữ liệu cá nhân); biểu mẫu email (4 ô, không `action`) -> bản trưng bày vô hiệu `bieuMauTrungBay`; Flash `CacTV.swf` -> hiệu ứng `cac-thanh-vien` (chỉ ghi TsuMIND) |
| `TinTuc.html` | `trang/nui-cam/tin-tuc.md` | Tiêu đề tin, thời điểm cập nhật | Toàn văn bài Báo Người Lao Động (NLĐO, 9/2015) -> 1 câu sapo + tên báo + liên kết nld.com.vn (chưa tìm lại URL bài); ảnh báo -> ảnh Commons minh hoạ có ghi chú "ảnh minh hoạ" |
| `Su-KTlan2/TrangChu.html` | `trang/20-11/trang-chu.md` -> `/20-11/` | Tiêu đề "NGƯỜI THẦY", chữ chạy, menu 3 ô hồng, cột ảnh phải | Nhạc nền `bgsound` `Nguoi thay.mp3` + toàn bộ lời bài hát (Nguyễn Nhất Huy) -> gỡ, chỉ dẫn nghe trên nền tảng có bản quyền; ảnh web -> minh hoạ SVG (P2) |
| `Su-KTlan2/LoiTriAn.html` | `trang/20-11/loi-tri-an.md` | Ca dao "Ngày ngày cắp sách đến trường…" | Bài văn sưu tầm (không rõ tác giả, bản gốc lặp 1 đoạn) -> 2 câu trích; 3 khổ thơ trong bài lược bỏ cùng bài văn; thêm 1 câu tri ân do TsuMIND viết |
| `Su-KTlan2/YNghia.html` | `trang/20-11/y-nghia.md` | Mục "Lịch sử" (Wikipedia, CC BY-SA 3.0, ghi nguồn, lược 1 câu), liên kết đầu trang/trang chủ | Mục "Ý nghĩa" (bài dài không rõ nguồn) -> 3 mốc sự kiện + 1 câu trích |
| `Su-KTlan2/DangKy.html` | `trang/20-11/dang-ky.md` | Danh sách ô của biểu mẫu | Biểu mẫu đăng ký (họ tên, tên đăng nhập, mật khẩu, email, giới tính, ngày sinh; `action="TrangChu.html"`) -> bản trưng bày vô hiệu, không `<form action>` (Q3) |
| `THK5/index/TrangChu.html` | `trang/thk5/trang-chu.md` -> `/thk5/` | Cột trái giới thiệu (câu mở đầu Wikipedia "Núi Cấm", ghi nguồn), dấu `* * *` | 3 bài thơ -> 2 câu trích mỗi bài; chân trang `baoangiang.com.vn` -> nguồn site |
| `THK5/index/GioiThieu.html` | `trang/thk5/gioi-thieu.md` | Như `GioiThieu.html` của Núi Cấm + 2 liên kết Tìm hiểu | Giống Núi Cấm; tiêu đề phông thư pháp -> Dancing Script (ADR-0002) |
| `THK5/index/ViTriTenNui.html` | `trang/thk5/vi-tri-ten-nui.md` | Nội dung Wikipedia "Núi Cấm" (CC BY-SA 3.0), trích sách cổ (phạm vi công cộng), dòng chữ giãn "Đ ư ờ n g ..." | Đoạn trích dài của GS. Nguyễn Văn Hầu -> 1 câu trích |
| `THK5/index/TimHieuDanhThang.html` | `trang/thk5/danh-thang.md` | Nội dung Wikipedia "Núi Cấm" (CC BY-SA 3.0) | 2 ảnh web -> ảnh Commons |
| `THK5/index/TinTuc.html` | `trang/thk5/tin-tuc.md` | Tiêu đề tin (giữ `titleGoc` "Untitled Document" để trưng bày) | Toàn văn bài Báo An Giang (AGO) -> 1 câu trích + nguồn; ảnh bài báo gỡ |

Menu THK5 có 4 mục `href="#"` chưa làm (Khách sạn, Nhà hàng - Nhà nghỉ, Liên hệ, Dự án) -> giữ hiển thị, không bấm được
(`site.json`, mục không có `trang`). Liên kết hỏng của bản gốc (THK5: "TRANG CHỦ" ở 2 trang trỏ `#`, "TIN TỨC" chỉ có ở
trang chủ) -> menu dùng chung theo site, trỏ đúng trang.

## 3. Ảnh (73 mục - sinh từ `src/content/anh-goc.json`)

Ảnh thay thế giấy phép mở ở `src/assets/goc/nui-cam/` (đã xoá siêu dữ liệu), ghi công đầy đủ ở `src/content/anh-mo.json`:

| Ảnh mở | Tác giả | Giấy phép | Nguồn |
| --- | --- | --- | --- |
| `nui-cam-toan-canh` | Bùi Thụy Đào Nguyên | CC BY-SA 3.0 | [Núi Cấm.jpg](https://commons.wikimedia.org/wiki/File:N%C3%BAi_C%E1%BA%A5m.jpg) |
| `chua-van-linh` | Bùi Thụy Đào Nguyên | CC BY-SA 3.0 | [Chùa Vạn Linh trên núi Cấm.jpg](https://commons.wikimedia.org/wiki/File:Ch%C3%B9a_V%E1%BA%A1n_Linh_tr%C3%AAn_n%C3%BAi_C%E1%BA%A5m.jpg) |
| `ho-thuy-liem-nui-cam` | Bùi Thụy Đào Nguyên | CC BY-SA 3.0 | [Hồ Thủy Liêm núi Cấm.jpg](https://commons.wikimedia.org/wiki/File:H%E1%BB%93_Th%E1%BB%A7y_Li%C3%AAm_n%C3%BAi_C%E1%BA%A5m.jpg) |
| `ho-thuy-liem` | Bùi Thụy Đào Nguyên | CC BY-SA 3.0 | [Hồ Thủy Liêm.jpg](https://commons.wikimedia.org/wiki/File:H%E1%BB%93_Th%E1%BB%A7y_Li%C3%AAm.jpg) |
| `lam-vien-nui-cam` | Bùi Thụy Đào Nguyên | CC BY-SA 3.0 | [Lâm viên Núi Cấm.jpg](https://commons.wikimedia.org/wiki/File:L%C3%A2m_vi%C3%AAn_N%C3%BAi_C%E1%BA%A5m.jpg) |
| `tuong-phat-di-lac` | Bùi Thụy Đào Nguyên | CC BY-SA 3.0 | [Tượng Phật Di Lặc (núi Cấm).jpg](https://commons.wikimedia.org/wiki/File:T%C6%B0%E1%BB%A3ng_Ph%E1%BA%ADt_Di_L%E1%BA%B7c_(n%C3%BAi_C%E1%BA%A5m).jpg) |
| `duong-len-nui-cam` | Bùi Thụy Đào Nguyên | CC BY-SA 3.0 | [Đường lên núi Cấm.jpg](https://commons.wikimedia.org/wiki/File:%C4%90%C6%B0%E1%BB%9Dng_l%C3%AAn_n%C3%BAi_C%E1%BA%A5m.jpg) |
| `phong-canh-nui-cam` | Thuydaonguyen | CC BY-SA 3.0 | [Phong cảnh núi Cấm.jpg](https://commons.wikimedia.org/wiki/File:Phong_c%E1%BA%A3nh_n%C3%BAi_C%E1%BA%A5m.jpg) |
| `tren-dinh-nui-cam` | Bùi Thụy Đào Nguyên | CC BY-SA 3.0 | [Trên đỉnh núi Cấm.jpg](https://commons.wikimedia.org/wiki/File:Tr%C3%AAn_%C4%91%E1%BB%89nh_n%C3%BAi_C%E1%BA%A5m.jpg) |
| `nui-o-an-giang` | Bùi Thụy Đào Nguyên | CC BY-SA 3.0 | [Núi ở An Giang.jpg](https://commons.wikimedia.org/wiki/File:N%C3%BAi_%E1%BB%9F_An_Giang.jpg) |
| `that-son` | Bem photography (Flickr) | CC BY 2.0 | [Thất Sơn.jpg](https://commons.wikimedia.org/wiki/File:Th%E1%BA%A5t_S%C6%A1n.jpg) |
| `vo-bo-hong` | Bùi Thụy Đào Nguyên | CC BY-SA 3.0 | [Vồ Bồ Hong trên dỉnh núi Cấm.jpg](https://commons.wikimedia.org/wiki/File:V%E1%BB%93_B%E1%BB%93_Hong_tr%C3%AAn_d%E1%BB%89nh_n%C3%BAi_C%E1%BA%A5m.jpg) |
| `nui-cam-an-giang` | Tú Woody | CC BY-SA 4.0 | [Núi Cấm An Giang Việt Nam.jpg](https://commons.wikimedia.org/wiki/File:N%C3%BAi_C%E1%BA%A5m_An_Giang_Vi%E1%BB%87t_Nam.jpg) |
| `chua-phat-lon` | Bùi Thụy Đào Nguyên | CC BY-SA 3.0 | [Chùa Phật Lớn núi Cấm.jpg](https://commons.wikimedia.org/wiki/File:Ch%C3%B9a_Ph%E1%BA%ADt_L%E1%BB%9Bn_n%C3%BAi_C%E1%BA%A5m.jpg) |
| `cam-mountain` | TUIBAJAVE | CC BY-SA 4.0 | [Cấm mountain.jpg](https://commons.wikimedia.org/wiki/File:C%E1%BA%A5m_mountain.jpg) |

| Ảnh gốc (`legacy/goc/`) | Cỡ | Quyết định | Thay bằng | Lý do |
| --- | --- | --- | --- | --- |
| `Su-KTlan2/bai kt/anh dong/015.gif` | 50x50 | Thay | `hoa-svg-css-p4` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - chưa có ảnh mở phù hợp, thay minh hoạ tự làm. |
| `Su-KTlan2/bai kt/anh dong/nhac.gif` | 450x50 | Thay | `not-nhac-css-p4` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - chưa có ảnh mở phù hợp, thay minh hoạ tự làm. |
| `Su-KTlan2/bai kt/hinh/anh nen 1.jpg` | 284x177 | Gỡ | - | Ảnh web trong thư mục bài kiểm tra nhưng không trang nào dùng. |
| `Su-KTlan2/bai kt/hinh/anh nen.jpg` | 284x177 | Gỡ | - | Ảnh web trong thư mục bài kiểm tra nhưng không trang nào dùng. |
| `Su-KTlan2/bai kt/hinh/anh tri an 2.jpg` | 288x156 | Gỡ | - | Ảnh web trong thư mục bài kiểm tra nhưng không trang nào dùng. |
| `Su-KTlan2/bai kt/hinh/anh tri an 3.jpg` | 358x496 | Thay | `minh-hoa-svg-20-11-p2` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - chưa có ảnh mở phù hợp, thay minh hoạ tự làm. |
| `Su-KTlan2/bai kt/hinh/anh tri an 4.jpg` | 849x1163 | Thay | `minh-hoa-svg-20-11-p2` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - chưa có ảnh mở phù hợp, thay minh hoạ tự làm. |
| `Su-KTlan2/bai kt/hinh/anh tri an.jpg` | 259x194 | Thay | `minh-hoa-svg-20-11-p2` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - chưa có ảnh mở phù hợp, thay minh hoạ tự làm. |
| `Su-KTlan2/bai kt/hinh/anh.jpg` | 194x259 | Thay | `minh-hoa-svg-20-11-p2` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - chưa có ảnh mở phù hợp, thay minh hoạ tự làm. |
| `Su-KTlan2/bai kt/hinh/hinh nen 2.jpg` | 318x159 | Gỡ | - | Ảnh web trong thư mục bài kiểm tra nhưng không trang nào dùng. |
| `Su-KTlan2/bai kt/hinh/images.jpg` | 260x194 | Thay | `minh-hoa-svg-20-11-p2` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - chưa có ảnh mở phù hợp, thay minh hoạ tự làm. |
| `Su-KTlan2/bai kt/hinh/loi tri an.jpg` | 500x362 | Thay | `minh-hoa-svg-20-11-p2` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - chưa có ảnh mở phù hợp, thay minh hoạ tự làm. |
| `Su-KTlan2/bai kt/hinh/nen22.jpg` | 570x575 | Gỡ | - | Ảnh web trong thư mục bài kiểm tra nhưng không trang nào dùng. |
| `Su-KTlan2/bai kt/hinh/net but.jpg` | 1026x767 | Thay | `minh-hoa-svg-20-11-p2` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - chưa có ảnh mở phù hợp, thay minh hoạ tự làm. |
| `Su-KTlan2/bai kt/hinh/nhu loi tri an.jpg` | 639x511 | Thay | `minh-hoa-svg-20-11-p2` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - chưa có ảnh mở phù hợp, thay minh hoạ tự làm. |
| `Su-KTlan2/bai kt/hinh/on thay khac ghi.jpg` | 400x640 | Thay | `minh-hoa-svg-20-11-p2` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - chưa có ảnh mở phù hợp, thay minh hoạ tự làm. |
| `Su-KTlan2/bai kt/hinh/on thay tro xua.jpg` | 250x315 | Thay | `minh-hoa-svg-20-11-p2` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - chưa có ảnh mở phù hợp, thay minh hoạ tự làm. |
| `Su-KTlan2/bai kt/hinh/on thay.jpg` | 300x168 | Thay | `minh-hoa-svg-20-11-p2` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - chưa có ảnh mở phù hợp, thay minh hoạ tự làm. |
| `Su-KTlan2/bai kt/hinh/tri an thay.jpg` | 244x206 | Thay | `minh-hoa-svg-20-11-p2` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - chưa có ảnh mở phù hợp, thay minh hoạ tự làm. |
| `Su-KTlan2/bai kt/hinh/tri an.jpg` | 192x263 | Gỡ | - | Ảnh web trong thư mục bài kiểm tra nhưng không trang nào dùng. |
| `THK5/image/ConHo.jpg` | 182x243 | Gỡ | - | Ảnh có trong thư mục nhưng không trang nào dùng; nguồn web không rõ quyền. |
| `THK5/image/DanhThang.jpg` | 192x76 | Thay | `chua-phat-lon` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `THK5/image/DuongLenNuiCam.jpg` | 277x182 | Thay | `duong-len-nui-cam` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `THK5/image/HinhBanner.PNG` | 998x256 | Thay | `ho-thuy-liem-nui-cam + banner-css-p2` | Banner 2015 dùng nguyên ảnh + logo nhãn hiệu của doanh nghiệp du lịch (bên thứ ba) - dựng lại banner bằng ảnh mở + chữ "Khu du lịch Núi Cấm - Kính chào Quý khách!" bằng CSS, không logo. |
| `THK5/image/LOGO.PNG` | 239x136 | Gỡ | - | Logo nhãn hiệu doanh nghiệp du lịch (bên thứ ba) - không dùng nhãn hiệu người khác. |
| `THK5/image/Nuicamvedem.jpg` | 800x480 | Thay | `nui-cam-an-giang` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `THK5/image/SuoiThanhLong.jpg` | 107x80 | Gỡ | - | Ảnh có trong thư mục nhưng không trang nào dùng; nguồn web không rõ quyền. |
| `THK5/image/ToanCanhNC.jpg` | 306x165 | Thay | `cam-mountain` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `THK5/image/TuongDiLac.jpg` | 800x526 | Thay | `tuong-phat-di-lac` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `THK5/image/UuDaiNuiCam.jpg` | 660x440 | Gỡ | - | Ảnh minh hoạ bài báo AGO (bản quyền tòa soạn) - bài chỉ giữ trích dẫn ngắn + nguồn (Q4). |
| `banner_images/MYB_Banner1.jpg` | 816x220 | Gỡ | - | Ảnh mẫu đi kèm bộ banner Flash tải sẵn (quảng cáo tạp chí, bản quyền bên thứ ba); banner.swf không được trang nào nhúng. |
| `banner_images/MYB_Banner2.jpg` | 816x221 | Gỡ | - | Ảnh mẫu đi kèm bộ banner Flash tải sẵn (quảng cáo tạp chí, bản quyền bên thứ ba); banner.swf không được trang nào nhúng. |
| `banner_images/MYB_Banner3.jpg` | 816x221 | Gỡ | - | Ảnh mẫu đi kèm bộ banner Flash tải sẵn (quảng cáo tạp chí, bản quyền bên thứ ba); banner.swf không được trang nào nhúng. |
| `banner_images/MYB_Banner4.jpg` | 800x216 | Gỡ | - | Ảnh mẫu đi kèm bộ banner Flash tải sẵn (quảng cáo tạp chí, bản quyền bên thứ ba); banner.swf không được trang nào nhúng. |
| `data/fdsfds.jpg` | 800x480 | Gỡ | - | Bản trùng của ảnh GioiThieu1 (ảnh web), không trang nào dùng. |
| `image/Banner1.jpg` | 270x187 | Thay | `nui-cam-toan-canh` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `image/Banner2.jpg` | 259x194 | Thay | `chua-van-linh` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `image/Banner3.jpg` | 600x436 | Thay | `ho-thuy-liem-nui-cam` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `image/Banner4.jpg` | 259x194 | Thay | `lam-vien-nui-cam` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `image/Banner5.jpg` | 800x526 | Thay | `tuong-phat-di-lac` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `image/Banner6.jpg` | 263x192 | Thay | `duong-len-nui-cam` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `image/CongVaoCapTreo.jpg` | 259x194 | Thay | `lam-vien-nui-cam` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `image/DC.png` | 16x16 | Thay | `icon-svg-p2` | Biểu tượng 16px lấy từ web, đi kèm khối liên hệ có thông tin cá nhân (đã gỡ) - P2 dùng biểu tượng SVG tự vẽ nếu cần. |
| `image/DT.png` | 16x16 | Thay | `icon-svg-p2` | Biểu tượng 16px lấy từ web, đi kèm khối liên hệ có thông tin cá nhân (đã gỡ) - P2 dùng biểu tượng SVG tự vẽ nếu cần. |
| `image/DuongLenNui.jpg` | 107x80 | Gỡ | - | Ảnh nhỏ 107x80 không trang nào dùng; nguồn web không rõ quyền. |
| `image/Email.png` | 16x16 | Thay | `icon-svg-p2` | Biểu tượng 16px lấy từ web, đi kèm khối liên hệ có thông tin cá nhân (đã gỡ) - P2 dùng biểu tượng SVG tự vẽ nếu cần. |
| `image/GioiThieu1.jpg` | 800x480 | Thay | `nui-cam-an-giang` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `image/GioiThieu2.jpg` | 800x526 | Thay | `tuong-phat-di-lac` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `image/LOGO1.jpg` | 210x240 | Gỡ | - | Logo nhãn hiệu bên thứ ba ("Miền Phù Sa"), không trang nào dùng. |
| `image/ND1.jpg` | 310x163 | Thay | `phong-canh-nui-cam` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `image/ND2.jpg` | 281x179 | Thay | `tren-dinh-nui-cam` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `image/ND3.jpg` | 274x184 | Thay | `nui-o-an-giang` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `image/ND4.jpg` | 500x333 | Thay | `that-son` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `image/ND5.jpg` | 184x274 | Thay | `vo-bo-hong` | Ảnh 2015 lấy từ web khác, không rõ tác giả/giấy phép (kích thước thumbnail tìm kiếm ảnh hoặc ảnh của trang du lịch) - thay ảnh giấy phép mở cùng chủ đề. |
| `image/NDR1.jpg` | 240x133 | Gỡ | - | Banner liên kết doanh nghiệp/cổng du lịch bên thứ ba ở cột phải - gỡ (Q4); P2 thay bằng ô quảng cáo giả lập trỏ sản phẩm TsuMIND. |
| `image/NDR2.jpg` | 240x96 | Gỡ | - | Banner liên kết doanh nghiệp/cổng du lịch bên thứ ba ở cột phải - gỡ (Q4); P2 thay bằng ô quảng cáo giả lập trỏ sản phẩm TsuMIND. |
| `image/NDR3.jpg` | 240x96 | Gỡ | - | Banner liên kết doanh nghiệp/cổng du lịch bên thứ ba ở cột phải - gỡ (Q4); P2 thay bằng ô quảng cáo giả lập trỏ sản phẩm TsuMIND. |
| `image/NDR4.jpg` | 240x95 | Gỡ | - | Banner liên kết doanh nghiệp/cổng du lịch bên thứ ba ở cột phải - gỡ (Q4); P2 thay bằng ô quảng cáo giả lập trỏ sản phẩm TsuMIND. |
| `image/NDR5.jpg` | 50x50 | Gỡ | - | Biểu tượng nhỏ không trang nào dùng, nguồn không rõ. |
| `image/QCL1.jpg` | 271x186 | Gỡ | - | Ảnh quảng cáo trái (không trang nào dùng; vị trí đó là Flash nhúng ngoài) - quảng cáo bên thứ ba (Q4). |
| `image/QCL2.jpg` | 289x174 | Gỡ | - | Ảnh quảng cáo trái (không trang nào dùng; vị trí đó là Flash nhúng ngoài) - quảng cáo bên thứ ba (Q4). |
| `image/QCL3.jpg` | 300x168 | Gỡ | - | Ảnh quảng cáo trái (không trang nào dùng; vị trí đó là Flash nhúng ngoài) - quảng cáo bên thứ ba (Q4). |
| `image/QCL4.jpg` | 291x173 | Gỡ | - | Ảnh quảng cáo trái (không trang nào dùng; vị trí đó là Flash nhúng ngoài) - quảng cáo bên thứ ba (Q4). |
| `image/QCL5.jpg` | 259x194 | Gỡ | - | Ảnh quảng cáo trái (không trang nào dùng; vị trí đó là Flash nhúng ngoài) - quảng cáo bên thứ ba (Q4). |
| `image/QCL6.jpg` | 275x183 | Gỡ | - | Ảnh quảng cáo trái (không trang nào dùng; vị trí đó là Flash nhúng ngoài) - quảng cáo bên thứ ba (Q4). |
| `image/QCR1.jpg` | 274x184 | Gỡ | - | Ảnh cột quảng cáo phải trỏ website thiết kế bên thứ ba (quảng cáo - Q4; tên miền ghi ở docs/CONTENT_MAP.md). |
| `image/QCR2.jpg` | 259x194 | Gỡ | - | Ảnh cột quảng cáo phải trỏ website thiết kế bên thứ ba (quảng cáo - Q4; tên miền ghi ở docs/CONTENT_MAP.md). |
| `image/QCR3.jpg` | 259x194 | Gỡ | - | Ảnh cột quảng cáo phải trỏ website thiết kế bên thứ ba (quảng cáo - Q4; tên miền ghi ở docs/CONTENT_MAP.md). |
| `image/QCR4.jpg` | 275x183 | Gỡ | - | Ảnh cột quảng cáo phải trỏ website thiết kế bên thứ ba (quảng cáo - Q4; tên miền ghi ở docs/CONTENT_MAP.md). |
| `image/QCR5.jpg` | 259x194 | Gỡ | - | Ảnh cột quảng cáo phải trỏ website thiết kế bên thứ ba (quảng cáo - Q4; tên miền ghi ở docs/CONTENT_MAP.md). |
| `image/TinTuc.JPG` | 540x405 | Thay | `ho-thuy-liem` | Ảnh báo chí 2015 (bản quyền tòa soạn) - thay ảnh giấy phép mở cùng chủ đề. |
| `image/Untitled-1.gif` | 567x425 | Gỡ | - | Bản khác của logo nhãn hiệu bên thứ ba ("Miền Phù Sa"), không trang nào dùng. |
| `image/AnhBanner1.jpg` | thiếu tệp | Thay | `nen-mau-css-p2` | Tệp nền banner bị thiếu ngay từ bản 2015 (tham chiếu gãy) - thay nền màu bằng token CSS. |

Tên miền quảng cáo trong lý do "Gỡ" của `QCR*`: `vietdesigner.net`.

## 4. Hiệu ứng Flash và chuyển động (sinh từ `src/content/hieu-ung.json`)

| Hiệu ứng | Tệp gốc | Quyết định | Làm lại bằng | Trang | Lý do |
| --- | --- | --- | --- | --- | --- |
| `sao-roi` Sao rơi | `Code Sao/SAO RƠI.swf`, `Code Sao/SAO RƠI.fla`, `Code Sao/CODE SAO RƠI.txt`, `data/SaoRoi.swf`, `data/SaoRoi.fla`, `data/Sao.swf`, `data/Sao.fla`, `data/Untitled-1.swf`, `data/Untitled-2.fla` | Thay | canvas | trưng bày `/ve-do-an` | Hiệu ứng tự viết bằng ActionScript 2 (mã còn trong CODE SAO RƠI.txt). Sao.swf và Untitled-1.swf là bản thử cùng mã kèm chữ phông Thư pháp Công Thủy (không rõ quyền web - ADR-0002). |
| `sao-goc-noi` Ô sao lấp lánh góc phải dưới | `data/Sao1.swf`, `data/Sao1.fla` | Thay | canvas | nui-cam/trang-chu, nui-cam/gioi-thieu, nui-cam/ho-tro, nui-cam/tin-tuc | Ô nổi cố định góc phải dưới (148x91) có nút Ẩn/Mở; bản 2015 bấm vào dẫn sang website doanh nghiệp bên thứ ba - bản mới dẫn về trang cổng Tsu 2015. |
| `logo-thk5` Ô chữ động THK5 | `data/THK5.swf`, `data/THK5.fla` | Thay | css | nui-cam/trang-chu, nui-cam/gioi-thieu, nui-cam/ho-tro, nui-cam/tin-tuc | Ô 250x90 nền đen cạnh menu. Chữ dùng phông thương mại (Jokerman, Milano LET) và Thư pháp Công Thủy - dựng lại bằng phông mở (ADR-0002). Khung hình xuất ở P4. |
| `cac-thanh-vien` Khung chữ Các thành viên | `data/CacTV.swf`, `data/CacTV.fla` | Thay | css | nui-cam/ho-tro | Khung chữ trên trang Hỗ trợ giới thiệu thành viên nhóm. Không đưa tên thật (PLAN Q5) - bản mới chỉ ghi TsuMIND; P4 xem khung hình để giữ bố cục, không chép chữ. |
| `hoa-roi-theo-chuot` Di chuột hoa rơi | `data/DI CHUỘT HOA RƠI.swf`, `data/DI CHUỘT HOA RƠI.fla` | Thay | canvas | trưng bày `/ve-do-an` | Hiệu ứng tự làm, không trang nào nhúng ở 2015 - làm lại để trưng bày; tắt khi prefers-reduced-motion. |
| `dong-ho-so` Đồng hồ số | `data/DongHoSo.swf`, `data/DongHoSo.fla` | Thay | css | trưng bày `/ve-do-an` | Đồng hồ tự viết (getDay/getHours..., tên thứ tiếng Việt), phông Copperplate Gothic thương mại - làm lại bằng TypeScript + phông mở. |
| `logo-dong` Logo động | `data/LOGO1.swf`, `data/LOGO1.fla` | Thay | css | trưng bày `/ve-do-an` | Nhúng ảnh chụp có ghi nhiếp ảnh gia khác (siêu dữ liệu PhuongPhoto) - dựng lại bằng ảnh mở (anh-mo) + chuyển động CSS. |
| `logo-banner` Banner logo | `data/LOGOBanner.swf`, `data/LOGOBanner.fla` | Thay | css | trưng bày `/ve-do-an` | Nhúng ảnh chụp của nhiếp ảnh gia khác (siêu dữ liệu PhuongPhoto) - dựng lại bằng ảnh mở + CSS. |
| `banner-trinh-chieu` Banner trình chiếu | `banner_images/banner.swf`, `banner_images/swfobject.js`, `data.xml` | Thay | canvas | trưng bày `/ve-do-an` | Bộ banner Flash tải sẵn (mã + ảnh mẫu của bên thứ ba), không trang nào gọi; data.xml chứa tên người (gỡ theo Q6). Chỉ giữ thông số hành vi, dùng ảnh mở. |
| `hoa-sen-nhung-ngoai` Cột Flash hoa sen nhúng ngoài | `hoasen1.swf (nhúng từ website bên thứ ba, xem docs/CONTENT_MAP.md)` | Gỡ | khong | - | Flash của website khác nhúng trực tiếp làm cột quảng cáo trái - nội dung bên thứ ba (Q4), Flash ngừng hỗ trợ. |
| `chu-chay` Chữ chạy và ảnh chạy (marquee) | `<marquee> trong TrangChu/GioiThieu/HoTro/TinTuc.html và Su-KTlan2/*.html` | Thay | css | nui-cam/trang-chu, nui-cam/gioi-thieu, nui-cam/ho-tro, nui-cam/tin-tuc, 20-11/trang-chu, 20-11/loi-tri-an, 20-11/y-nghia | Thẻ <marquee> đã lỗi thời - làm lại bằng CSS animation, dừng khi rê chuột/focus, tắt khi prefers-reduced-motion. |

Tệp Flash nhúng ngoài bị gỡ (`hoa-sen-nhung-ngoai`): `http://d.violet.vn/uploads/resources/612/hoasen1.swf`.
Thông số sao rơi lấy từ `CODE SAO RƠI.txt`; thông số banner lấy từ `data.xml` (mục 5). Phông thương mại nhúng trong
`.swf` (Jokerman, Milano LET, Times New Roman, Copperplate Gothic) và ảnh chụp có ghi nhiếp ảnh gia khác trong
`LOGO1.swf`/`LOGOBanner.swf`: KHÔNG tái dùng (ADR-0002).

## 5. Tệp khác

| Tệp gốc | Quyết định | Lý do / dùng ở đâu |
| --- | --- | --- |
| `Su-KTlan2/nhac/Nguoi thay.mp3` | Gỡ | Bài hát có bản quyền (Q4); trang 20/11 chỉ dẫn nơi nghe |
| `data/An Giang Oi - Dong Dao.mp3` | Gỡ | Bài hát có bản quyền (Q4), không trang nào phát; nếu P2 cần nhắc tới chỉ ghi tên + chỉ dẫn nghe |
| `data.xml` | Thay | Cấu hình banner Flash: giữ thông số hành vi (`hieu-ung.json` `banner-trinh-chieu`); mục 1 chứa TÊN NGƯỜI THẬT (gỡ - Q6), 3 mục còn lại là chữ mẫu tiếng Anh của bộ banner; liên kết google.com mẫu bỏ |
| `banner_images/swfobject.js` | Gỡ | Thư viện nhúng Flash, được nạp ở 4 trang nhưng không gọi; Flash không còn |
| `Code Sao/CODE SAO RƠI.txt` | Thay | Mã ActionScript tự viết -> thông số `sao-roi`; trưng bày mã ở `/ve-do-an` (P2) là trích mã của chính đồ án, được phép |
| `Su-KTlan2/bai kt/bai kt lan 2.doc`, `lq bai kt.doc` | Gỡ | Đề/bài kiểm tra của trường (Q5, ngoài phạm vi - "tải về tệp `.doc` gốc") |
| `data/ThuphapCongthuy_Vectordep.vn.ttf` + `.zip` | Gỡ | Không có giấy phép web -> Dancing Script (ADR-0002 mục 1) |

## 6. Việc để lại cho Phase sau

- P2: hiển thị ghi công ảnh Commons (tác giả, giấy phép, liên kết) gần ảnh hoặc trang "Nguồn & bản quyền"; minh hoạ SVG
  cho 20/11 (`minh-hoa-svg-20-11-p2`), banner THK5 bằng CSS (`banner-css-p2`), biểu tượng SVG (`icon-svg-p2`); cài
  `@fontsource/dancing-script`; trang `/ve-do-an` nêu rõ khác biệt so với bản 2015 (ảnh mở, văn bản rút gọn, đã gỡ dữ liệu cá nhân).
- P4: xem khung hình từng `.swf` ở máy (không commit ảnh khung hình chứa nội dung bên thứ ba), dựng lại theo bảng mục 4.
- P8: rà lại toàn bộ bảng này trước phát hành (`LEGAL_COMPLIANCE.md`).
- Chủ dự án (tuỳ chọn): ảnh tự chụp/tư liệu gốc -> `legacy/bo-sung/`; bằng chứng quyền của nội dung nào muốn khôi phục nguyên văn.
