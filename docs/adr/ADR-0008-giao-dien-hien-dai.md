# ADR-0008: Giao diện hiện đại, chỉ trưng bày nội dung năm 2015

- **Trạng thái**: chấp nhận 24/12/2026.
- **Thay**: ADR-0003 toàn bộ; ADR-0002 mục 1 (phông Dancing Script).

## Bối cảnh

Chủ dự án yêu cầu bỏ mọi chữ giới thiệu, giải thích viết thêm năm 2026, chỉ hiển thị nội dung người thật đã làm và sưu tầm năm 2015, đồng thời
thiết kế lại toàn bộ website theo hướng hiện đại. Chủ dự án chọn "hiện đại toàn bộ" (không giữ diện mạo 2015) và giao phần chọn phương án cụ thể.

## Quyết định

1. **Một khung chung** cho 13 trang đồ án (`src/layouts/KhungDoAn.astro`) thay ba bố cục bảng cũ. Mỗi đồ án phân biệt bằng một màu nhấn.
2. **Nội dung**: giữ bài viết, thơ, trích dẫn, biểu mẫu của năm 2015. Bỏ chữ viết thêm, quảng cáo giả lập, nền vàng, tiêu đề cyan. Nguồn ghi một
   dòng ở cuối bài; ghi công ảnh, văn bản, phông gom ở `/ve-do-an/#nguon`.
3. **Hiệu ứng 2015** (sao rơi, hoa rơi, chữ chạy, banner) chỉ chạy ở `/effects/`, có nút dừng và theo `prefers-reduced-motion`.
4. **Phông** tự lưu trữ: Be Vietnam Pro (giao diện), Lora (thơ, trích dẫn). `@font-face` khai ở `src/styles/phong.css` với hai bộ ký tự, vì CSS gộp
   của fontsource khai trùng ă, đ, ơ, ư làm trình duyệt tải thừa tệp.
5. **Ba chế độ** Sáng, Tối, Hệ thống bằng `light-dark()`. Mã màu chỉ nằm ở `src/styles/tokens.css`; tương phản kiểm ở cả hai chế độ.
6. Menu di động dùng `popover`, chạy được khi tắt JavaScript.

## Hệ quả

- Không còn kiểm thử so với bản gốc 2015. Đối chiếu nội dung vẫn ở `docs/CONTENT_MAP.md`.
- Muốn xem lại diện mạo 2015 thì lấy mã từ tag `v1.1.1`.
- Bảng màu vẫn riêng của repo, không theo token của hệ thiết kế chung (ghi ở `AGENTS.md` B.4).
