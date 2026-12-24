# ADR-0007: Nội dung nằm trong mã nguồn, không có trang quản trị

- **Trạng thái**: chấp nhận 24/12/2026.
- **Thay**: ADR-0004 mục 2 (trang quản trị) và phần lưu bút ở mục 1; ADR-0005 mục 4; phần R2, Turnstile, Access của ADR-0001.

## Bối cảnh

Chủ dự án quyết định: Tsu 2015 là sản phẩm độc lập, chỉ cần sửa nội dung hoặc mã nguồn rồi triển khai lên production, không cần cơ chế quản lý
hay phê duyệt.

## Quyết định

- Mọi nội dung nằm trong `src/content` và `src/pages`. Đẩy lên `main`, CI xanh thì tự triển khai.
- Gỡ Worker quản trị, Access, nhật ký kiểm toán, thông báo động, kho ảnh R2.
- Sổ lưu bút là trang tĩnh, đọc từ `src/content/luu-but.json`. Gỡ biểu mẫu gửi, API lưu bút và Turnstile. Lý do: nhận lời tự do mà không ai duyệt
  thì rác và nội dung xấu hiện thẳng lên website. Khách góp lời qua `contact@tsumind.com`.
- Giữ bộ đếm lượt xem và số người đang xem (Durable Object). Phần này tự chạy, không cần quản lý.

## Dữ liệu đã có

Biểu mẫu từng mở trong ngày 24/12/2026. Lời đã nhận, nếu có, vẫn nằm trong bảng `luu_but` của Durable Object, không hiện ra ngoài. Không bảng nào bị
xoá; xoá là quyết định của chủ dự án. `/privacy/` nêu rõ điều này.

Cập nhật 24/12/2026: chủ dự án giao xử lý, đã chọn xoá (website chưa có người dùng thật). Bước 3 của `LUOC_DO` xoá mọi dòng, giữ bảng rỗng.

## Hệ quả

- `/guestbook/` dùng chung CSP với mọi trang và có Trusted Types: website không còn nguồn bên thứ ba nào.
- Website không còn thu dữ liệu qua biểu mẫu. Hồ sơ ở ADR-0005 mục 5 chỉ cần xét lại nếu bảng `luu_but` có lời thật hoặc khi đăng lời khách gửi qua thư.
- Muốn mở lại phần động thì lấy mã từ tag `v1.0.0`.
