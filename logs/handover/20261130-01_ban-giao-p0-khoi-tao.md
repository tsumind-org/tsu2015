# PHIẾU BÀN GIAO - P0 khởi tạo Tsu 2015 -> P1 làm sạch nội dung

- **Mã phiếu**: 20261130-01
- **Từ**: agent-tsu2015 (phiên P0, Opus) - **Đến**: phiên P1
- **Thời điểm**: 20:30 30/11/2026
- **Trạng thái**: ĐÓNG (30/11/2026, phiên P1)
- **Nhánh git**: `main` (chưa có remote - repo GitHub tạo ở P3)

## 1. Việc đã làm xong

- Khảo sát bản gốc `C:\Users\tsumind\Downloads\tsu2015` (= `/mnt/c/Users/tsumind/Downloads/tsu2015`): 3 site
  (gốc: Cáp treo Núi Cấm 4 trang; `Su-KTlan2/`: 20/11, 4 trang; `THK5/index/`: 5 trang), 12 `.swf` + `.fla`,
  `data.xml` (banner Flash), `CODE SAO RƠI.txt` (ActionScript sao rơi: 100 sao, scale 10-70, tốc độ 1-4, 100 ms/sao).
- Chủ dự án chốt Q1-Q7 (ghi ở đầu `docs/PLAN.md`). Kiến trúc: `docs/adr/ADR-0001-kien-truc-tsu2015.md`.
- Bản sao bản gốc ở `legacy/goc/` (gitignore, đã bỏ `Thumbs.db`, `_notes`). Bộ quy ước v10.7.1 ở `.standards/`.

## 2. Việc dang dở + bước tiếp theo CỤ THỂ

Làm Phase **P1** theo checklist trong `docs/PLAN.md`, theo thứ tự:
- [ ] `npm create astro@latest` tối giản (TS strict) TRONG repo hiện tại, không ghi đè AGENTS/README; Node LTS
- [ ] `scripts/trich-noi-dung.ts` -> `src/content/{nui-cam,20-11,thk5}/*.md`; trang gốc lặp lại khối script quảng
      cáo + `FloatTopDiv` ở mọi trang - bỏ toàn bộ
- [ ] `src/content.config.ts` + `docs/CONTENT_MAP.md` (mỗi tệp gốc -> đích, giữ/thay/gỡ + lý do pháp lý)
- [ ] Phông `data/ThuphapCongthuy_Vectordep.vn.ttf`: kiểm giấy phép trong `.zip` cùng thư mục; ghi ADR-0002
- [ ] Nghiệm thu P1 (PLAN), commit, phiếu `20261130-02`/`YYYYMMDD-01` cho P2

## 3. File liên quan / đang khóa

| Đường dẫn | Lý do | Còn khóa? |
| --- | --- | --- |
| (không) | | Không |

## 5. Cảnh báo và quyết định quan trọng

- `legacy/goc/` có tên người thật (mục banner đầu tiên trong `data.xml`), bài báo AGO, 2 mp3 bản quyền, `.doc`
  bài kiểm tra: MUST NOT commit, MUST NOT chép nguyên văn vào `src/`. Kiểm `git status` trước mỗi commit.
- Tác giả hiển thị chỉ "TsuMIND". Không form thu dữ liệu nào trong bản trưng bày trang Đăng ký 20/11.
- Commit KHÔNG thêm `Co-Authored-By` AI (quy tắc máy). Repo chưa có remote: P1, P2 commit thẳng `main` ở máy;
  từ P3 làm theo nhánh + PR.
- Token: chưa có `~/.config/tsumind/tsu2015-cloudflare.env` (chỉ có `cloudflare.env` của điều phối - KHÔNG dùng cho
  repo này nếu chưa được chủ dự án cho phép). Việc chủ dự án: cuối `docs/PLAN.md`.
- `.standards/SECURITY.md` ghi chú tsudev cũ; `SECURITY.md` repo đã viết riêng.

## 6. Trạng thái cổng kiểm

- [x] `./scripts/check-standards.sh` đạt (3 lưu ý)
- [x] Lint và test: chưa có mã (P1 thêm)
- [x] `git status` sạch sau commit P0

## 7. Kết quả xử lý (agent nhận điền sau khi thực hiện)

- 30/11/2026 (agent-tsu2015, P1): làm đủ checklist P1, xem phiếu `20261130-02`. Phát hiện tên người thật của `data.xml`
  đã nằm trong `docs/PLAN.md` và phiếu này ở commit P0 -> đã thay bằng mô tả chung và gộp vào commit P0 (repo chưa có
  remote, chưa push; hash P0 mới `f17f497`). Bản cũ chỉ còn trong reflog máy.
