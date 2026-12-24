# ADR-0004 - Phần động, Worker quản trị riêng, tìm kiếm tự viết

- **Trạng thái**: Chấp nhận về kỹ thuật - 24/12/2026 (P5 tới P7). Mục 2 chờ chủ dự án duyệt tên miền trước khi triển khai.
- **Đã thay một phần**: mục 2 và phần lưu bút của mục 1 không còn hiệu lực, xem ADR-0007.
- **Căn cứ**: `docs/PLAN.md` P5, P6, P7; `.standards/docs/CONTROL_PLANE.md`; ADR-0037 của bộ quy ước, mục 2.3 và 2.3.1

## 1. Phần động (P5)

- Đường dẫn API và trang mới dùng tiếng Anh (`/api/guestbook`, `/guestbook/`) theo bộ quy ước 13.x, khác tên trong PLAN.
- Một Durable Object cho cả website, dùng WebSocket Hibernation. Chỉ một phòng nên trần là 5.000 kết nối; vượt thì trả 503
  và trang vẫn đọc được bình thường.
- IP không được lưu. Giới hạn 3 lời mỗi giờ dùng HMAC với bí mật dẫn xuất theo ngày, xoá sau khoảng 24 giờ.
- Dọn dữ liệu bằng alarm của Durable Object, không dùng cron.
- Giới hạn payload 2 KB tính trên phần nội dung, không tính mã Turnstile (mã dài tới 2.048 ký tự).
- `/guestbook/` không bật Trusted Types vì nạp script Turnstile của bên thứ ba. Chữ của khách chỉ đi qua `textContent`.

## 2. Trang quản trị (P6)

PLAN đặt trang quản trị ở `/quan-tri` trong Worker công khai. `CONTROL_PLANE.md` mục 1 cấm điều đó, nên:

- Quản trị là Worker riêng `tsu2015-quan-tri`, bản dựng riêng `dist-quan-tri/`. `scripts/dung-quan-tri.ts` làm hỏng bản dựng nếu
  mã quản trị lọt vào `dist/`.
- Worker chưa có tên miền. `CONTROL_PLANE.md` chỉ cho mở vùng điều hành ngoài `console.tsumind.com` khi chủ dự án ghi
  sản phẩm vào mục 4 của ADR-0037. **Đây là quyết định của chủ dự án.** Chưa có thì Worker không được triển khai.
  Chủ dự án chọn trang quản trị riêng ngày 24/12/2026 (`WEB-0048`); ngoại lệ là mục 7 của ADR-0037, chờ gộp.
- Theo phương án L3-A/L6-A: Access là lớp đăng nhập duy nhất, Worker kiểm lại JWT ở mọi yêu cầu kể cả tệp tĩnh, đường xoá
  (`/api/sensitive/`) đòi ứng dụng Access thứ hai với phiên 15 phút.
- Danh sách email là bí mật của Worker, không có bảng tài khoản: chỉ có một vai trò. Thêm vai trò thì phải thêm bảng.
- Thiếu bất kỳ cấu hình nào thì Worker trả 503 cho mọi yêu cầu.

**Rủi ro chấp nhận khi chỉ có một quản trị viên**: không có người thứ hai duyệt; mất hộp thư hoặc bộ xác thực là mất lối vào.
Điều kiện bù: bật MFA độc lập của Access, tắt One-time PIN (các bước ở `docs/HA_TANG.md`).

- Thông báo soạn bằng định dạng tối giản (đậm, nghiêng, liên kết https, ảnh trong kho) với ô nhập thường, không dùng trình
  soạn thảo HTML của `RICH_TEXT_EDITOR.md`: không lưu HTML nên không cần bộ lọc HTML.
- Ảnh AVIF còn siêu dữ liệu bị từ chối thay vì làm sạch, vì viết lại hộp `meta` dễ làm hỏng ảnh.

## 3. Tìm kiếm (P7)

PLAN chọn Pagefind. Pagefind cần `'wasm-unsafe-eval'` trong CSP và không so khớp bỏ dấu tiếng Việt theo `SEARCH_AND_FILTER.md`.
Website chỉ có khoảng 20 trang, nên dùng một chỉ mục JSON tĩnh sinh lúc dựng và bộ so khớp tự viết, giữ nguyên CSP.

Service worker lấy trang từ mạng trước, chỉ dùng bản đã lưu khi mất mạng hoặc mạng chậm quá 4 giây. PLAN ghi
"stale-while-revalidate"; cách đó cho người đọc thấy bản cũ ngay cả khi có mạng nên không dùng. Mọi trang chữ được lưu sẵn, ảnh chỉ
lưu khi đã xem. Cloudflare Web Analytics để TẮT như PLAN.
