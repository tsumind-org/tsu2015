# ADR-0003 - Giao diện 2015: bảng màu riêng, chỉ chế độ Sáng, 0 JavaScript

- **Trạng thái**: Bị thay bởi ADR-0008 (24/12/2026). Trước đó: chấp nhận 30/11/2026 (phiên P2)
- **Căn cứ**: PLAN Q1 (bảo tàng số, khôi phục nguyên vẹn bố cục), P2 (token từ màu gốc, chỉnh nhẹ màu chữ nếu < 4.5:1);
  `.standards/docs/DESIGN_SYSTEM.md` mục 1, `ACCESSIBILITY.md` mục 2, `SECURITY_BASELINE.md` (CSP)

## 1. Bối cảnh

Hệ thiết kế chung của TsuMIND (token `bg-base`, `text-primary`..., bản sắc theo sản phẩm, chế độ Sáng/Tối/Hệ thống)
dành cho giao diện ứng dụng. Tsu 2015 là **bảo tàng**: giá trị nằm ở việc giữ đúng diện mạo website năm 2015 (nền vàng
kem `#FFFFCC`, cyan `#00FFFF`, chữ chạy, bảng 1050-1200px, phông thư pháp). Áp bảng màu và chế độ Tối của hệ chung sẽ
xoá chính thứ cần trưng bày.

## 2. Quyết định

1. **Bảng token riêng** ở `src/styles/tokens.css`, lấy mã màu từ thuộc tính HTML của bản 2015; là nơi DUY NHẤT có mã
   màu (cổng `scripts/kiem-giao-dien.ts` chặn mã màu/`style=` ở mọi `.astro`/`.css` khác).
2. **Giữ ngưỡng tương phản của hệ chung** cho chữ (>= 4.5:1) và tiêu điểm (>= 3:1), đo bằng `scripts/kiem-tuong-phan.ts`
   (35 cặp) + axe trên trang thật. Màu gốc không đạt được chỉnh đậm nhẹ, ghi rõ trong `tokens.css` và trang `/ve-do-an`:
   - 20/11 tiêu đề cam `#FF6600` (2,9:1) -> `#B84A00`;
   - Núi Cấm chân trang `#009900` (3,7:1) -> `#007A00`; cột phải xám `#999999` (liên kết 3,3:1) -> `#C4C4C4`;
   - đen/trắng tuyệt đối `#000000`/`#FFFFFF` -> `#111111`/`#FAFAFA` (ACCESSIBILITY mục 2).
   Dòng `***` nhiều màu của Núi Cấm là trang trí, vẽ bằng CSS, không mang thông tin.
3. **Chỉ chế độ Sáng** (`color-scheme: light`). Không có chế độ Tối vì không có "bản 2015 tối" để trưng bày.
4. **0 JavaScript** ở P2: chữ chạy/banner chạy bằng CSS animation, có ô "Dừng" (checkbox + `:has()`, WCAG 2.2.2), dừng khi
   rê chuột/tiêu điểm, đứng yên khi `prefers-reduced-motion`. Cột quảng cáo trôi -> cột "quảng cáo giả lập" `position:
   sticky`, ẩn < 1000px như bản gốc.
5. **CSS luôn là tệp ngoài** (`build.inlineStylesheets: 'never'`), không thuộc tính `style` -> CSP P3/P8 không cần
   `'unsafe-inline'`.
6. **Ảnh**: ảnh mở dùng `<picture>` AVIF/WebP 1x/2x; ảnh trong thân Markdown được plugin `src/lib/rehype-anh.mjs` đặt rộng
   400px (bố cục 2015 hiển thị 300-400px) thay vì xuất nguyên 1280px. Ảnh 2015 không có thay thế mở -> minh hoạ SVG tự
   vẽ đúng `rong x cao` gốc (`MinhHoa.astro`), CLS = 0.

7. **Phông**: nạp `@fontsource/dancing-script/400.css` + `700.css` (có `unicode-range` cho latin, latin-ext, vietnamese;
   trình duyệt chỉ tải subset có ký tự trên trang). Bổ sung ADR-0002 mục 1: tệp theo subset (`latin-400.css`...) KHÔNG có
   `unicode-range`, nạp chung sẽ khai đè nhau.

## 3. Hệ quả

- Lệch hệ thiết kế chung ở mục 2.1 và 2.3 - ghi ở `AGENTS.md` B.4. Khi bộ quy ước có cổng `check-products` cho website,
  repo này khai ngoại lệ tham chiếu ADR này.
- Thêm màu = thêm token + cặp đo trong `kiem-tuong-phan.ts`; không được dùng mã màu ở component.
- Hiệu ứng P4 (Canvas) sẽ thêm JavaScript dạng island; trang chỉ đọc khi tắt hiệu ứng vẫn 0 JS (ngân sách PLAN).
