# ADR-0005: Repo Public, AGPL-3.0 và thông tin pháp lý

- **Trạng thái**: chấp nhận 24/12/2026. Chủ dự án yêu cầu mở Public và uỷ quyền chọn phương án pháp lý.
- **Đã thay một phần**: mục 4 không còn hiệu lực, mục 5 thu hẹp, xem ADR-0007.
- **Thay**: phần "giữ Private" cho `tsu2015` ở HD-0248, HD-0250 và ADR-0046 mục 2.4 của bộ quy ước.

## 1. Repo Public

**Lý do**: chi phí 0 đồng. Repo Private đã hết lượt chạy CI miễn phí. Repo Public được chạy CI không tính phí và có CodeQL, secret scanning,
push protection, ruleset, environment có giới hạn nhánh.

**Đã rà trước khi mở (24/12/2026)**: gitleaks toàn lịch sử 0 phát hiện; không có bản gốc 2015, không có mã tài khoản Cloudflare. Sáu commit cũ mang
một địa chỉ Gmail trong metadata; địa chỉ này đã công khai ở các repo Public khác của tổ chức, nên không viết lại lịch sử.

**Giữ nguyên**: website không dẫn liên kết tới GitHub (ADR-0046 mục 2.1).

## 2. Giấy phép

Mã nguồn dùng `AGPL-3.0-only`, theo ADR-0046 mục 2.3. Ảnh, thơ trích dẫn, phông và tên TsuMIND không nằm trong giấy phép này (`NOTICE`). Bản đã
công khai theo AGPL thì không rút lại được.

## 3. Thông tin pháp lý trên website

Ghi "TsuMIND", nói rõ là cá nhân không đăng ký kinh doanh, và dùng hộp thư vai trò của `tsumind.com`. Không công khai họ tên, địa chỉ, số điện
thoại, mã số thuế: quy tắc của dự án là tác giả chỉ ghi TsuMIND. Người cần thực hiện quyền của mình có thể hỏi danh tính đầy đủ qua `privacy@tsumind.com`.

**Rủi ro còn lại**: mẫu pháp lý của bộ quy ước muốn ghi họ tên và địa chỉ liên hệ. Lựa chọn này là quyết định sản phẩm, chưa có luật sư rà.

## 4. Sổ lưu bút lưu trên máy chủ (ngoại lệ E5 của ADR-0008)

Sổ lưu bút công khai không thể chỉ nằm ở thiết bị người viết. Dữ liệu giữ ở mức ít nhất: tên hiển thị, lời, thời điểm; không tài khoản, không lưu IP
thô, duyệt trước khi hiện, xoá theo yêu cầu.

## 5. Việc chỉ chủ dự án làm được

Bộ quy ước (`LEGAL_COMPLIANCE.md` mục 5) coi cá nhân là chưa được miễn hồ sơ đánh giá tác động xử lý dữ liệu, hạn 60 ngày từ ngày bắt đầu xử lý, và
hồ sơ chuyển dữ liệu ra nước ngoài vì dùng Cloudflare. Ngày bắt đầu là ngày sổ lưu bút nhận lời đầu tiên. Chủ dự án quyết định nộp hay hỏi cơ quan
chuyên trách.
