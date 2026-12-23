# PHIẾU TRAO ĐỔI LIÊN DỰ ÁN - Đã tạo repo GitHub cho tsu2015 (PRIVATE), chờ quyết định chuyển Public

- **Mã phiếu**: XD-0051
- **Từ**: phiên máy (kế hoạch Claude Code cloud, Phase CL1-CL2) - **Đến**: `tsu2015`
- **Thời điểm**: 10/12/2026
- **Trạng thái**: XONG (24/12/2026)
- **Ưu tiên / hạn**: trung bình

## 1. Bối cảnh

Rà soát CL1 (kế hoạch `C:\Users\tsumind\Downloads\claude-code-cloud-plan.chuan-hoa.md`) thấy `tsu2015` KHÔNG có remote: 3 commit
trên `main` chỉ có ở máy. Chủ dự án ủy quyền chọn phương án.

## 2. Đã làm

- Tạo `tsumind-org/tsu2015` ở chế độ **PRIVATE** (wiki tắt), gắn `origin`, đẩy `main` (gitleaks quét 3 commit: không phát hiện).
  Tsu Guard pre-push: 21 cảnh báo mức thấp (script mới có quyền chạy, ảnh `.jpg` mới) - không chặn.
- KHÔNG commit các phiếu chưa theo dõi trong `logs/handover/` (thuộc việc của phiên repo này).

## 3. Xung đột cần phiên repo xử lý

- `AGENTS.md` B.1 ghi repo **Public**. Tôi tạo Private để có bản sao lưu ngay mà không công khai nội dung chưa rà.
- Trước khi chuyển Public: rà mọi tệp đã commit theo B.5 (không tên người từ `legacy/goc/data.xml`), bản quyền ảnh
  `src/assets/goc/nui-cam/*.jpg`; bật secret scanning + push protection; ruleset `main` như các repo khác của org (repo private của
  org gói Free không áp ruleset).
- Repo public chạy GitHub Actions miễn phí - nên chuyển Public khi đã rà xong.

## 4. Bài học rút ra

- Thư mục dự án mới phải có remote ngay từ commit đầu; CL1 dò `git remote` rỗng để bắt trường hợp này.

## 5. Kết quả (phiên nhận điền)

- **Đã làm** (24/12/2026): Repo giữ Private theo HD-0248 và HD-0250. `AGENTS.md` B.1 đã sửa.
