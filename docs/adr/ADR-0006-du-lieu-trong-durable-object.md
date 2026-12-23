# ADR-0006: Dữ liệu nằm trong SQLite của Durable Object, không dùng D1

- **Trạng thái**: chấp nhận 24/12/2026. Thay dòng "Dữ liệu" của ADR-0001 (phần D1). R2 giữ nguyên.

## Bối cảnh

Lần triển khai đầu dừng ở bước tạo D1: tài khoản Cloudflare gói miễn phí đã hết số CSDL cho phép. Website này phải chạy với chi phí 0 đồng và không
được đụng CSDL của dự án khác.

## Quyết định

Mọi bảng nằm trong SQLite của Durable Object `PhongTrucTiep`, vốn đã có để đếm người xem và phát lời mới. Hai Worker gọi qua `src/worker/kho.ts`, cách gọi
giống D1. Lược đồ ở `src/worker/luoc-do.ts`, tự nâng cấp khi phòng khởi động.

## Hệ quả

- Không tốn suất D1. Hạn mức miễn phí của SQLite trong Durable Object: 5 GB, 5 triệu dòng đọc và 100.000 dòng ghi mỗi ngày.
- Mỗi lần gọi là một giao dịch; mọi thao tác ghi đi qua một điểm nên không có tranh chấp.
- Khôi phục về thời điểm bất kỳ trong 30 ngày, nhưng phải gọi bằng mã (`getBookmarkForTime`), không có lệnh wrangler.
- Mọi truy cập dồn về một phòng. Đủ cho website này; nếu tải lớn thì tách phần đọc.

## Đã loại

| Phương án | Vì sao |
| --- | --- |
| Xoá một D1 có sẵn | Dữ liệu của dự án khác |
| Dùng chung D1 của dự án khác | Lẫn dữ liệu cá nhân, lẫn quyền |
| Gói trả phí | Trái chi phí 0 đồng |
