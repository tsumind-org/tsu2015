/**
 * Lược đồ SQLite, mỗi phần tử là một bước nâng cấp chạy đúng một lần theo thứ tự. CHỈ THÊM phần tử mới ở cuối, không sửa phần tử đã
 * triển khai. Từ ADR-0007 chỉ còn dùng bảng `luot_xem`; các bảng khác giữ cấu trúc để bản cũ vẫn chạy được khi quay lại.
 */
export const LUOC_DO: readonly string[] = [
  `
-- Sổ lưu bút, lượt xem và giới hạn tần suất (PLAN P5). Không cột nào chứa IP, email hay định danh thiết bị.
CREATE TABLE luu_but (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ten TEXT NOT NULL CHECK (length(ten) BETWEEN 1 AND 40),
  loi TEXT NOT NULL CHECK (length(loi) BETWEEN 1 AND 500),
  trang_thai TEXT NOT NULL DEFAULT 'cho' CHECK (trang_thai IN ('cho', 'duyet', 'an')),
  tao_luc INTEGER NOT NULL,
  doi_luc INTEGER NOT NULL
) STRICT;
CREATE INDEX luu_but_trang_thai ON luu_but (trang_thai, id DESC);

CREATE TABLE luot_xem (
  ngay TEXT NOT NULL,
  trang TEXT NOT NULL,
  so INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (ngay, trang)
) STRICT, WITHOUT ROWID;

-- bam = HMAC(IP) với bí mật dẫn xuất theo ngày; dòng cũ hơn 24 giờ bị xoá (PhongTrucTiep.alarm).
CREATE TABLE gioi_han (
  bam TEXT NOT NULL,
  tao_luc INTEGER NOT NULL
) STRICT;
CREATE INDEX gioi_han_bam ON gioi_han (bam, tao_luc);
`,
  `
-- Phần động do trang quản trị ghi (PLAN P6): thông báo, thư viện ảnh, nhật ký kiểm toán.
CREATE TABLE thong_bao (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tieu_de TEXT NOT NULL CHECK (length(tieu_de) BETWEEN 1 AND 120),
  noi_dung TEXT NOT NULL CHECK (length(noi_dung) BETWEEN 1 AND 4000),
  cong_bo INTEGER NOT NULL DEFAULT 0 CHECK (cong_bo IN (0, 1)),
  tao_luc INTEGER NOT NULL,
  sua_luc INTEGER NOT NULL
) STRICT;

CREATE TABLE anh (
  ten TEXT PRIMARY KEY,
  loai TEXT NOT NULL,
  byte INTEGER NOT NULL,
  mo_ta TEXT NOT NULL CHECK (length(mo_ta) BETWEEN 1 AND 200),
  tao_luc INTEGER NOT NULL
) STRICT, WITHOUT ROWID;

-- Chuỗi băm: bam = SHA-256(bam_truoc + nội dung dòng). UNIQUE(bam_truoc) chặn hai dòng cùng nối vào một mắt xích.
CREATE TABLE nhat_ky (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  luc INTEGER NOT NULL,
  ai TEXT NOT NULL,
  viec TEXT NOT NULL,
  doi_tuong TEXT NOT NULL,
  chi_tiet TEXT NOT NULL,
  bam_truoc TEXT NOT NULL UNIQUE,
  bam TEXT NOT NULL UNIQUE
) STRICT;
CREATE TRIGGER nhat_ky_cam_sua BEFORE UPDATE ON nhat_ky
BEGIN
  SELECT RAISE(ABORT, 'nhat_ky chi them');
END;
CREATE TRIGGER nhat_ky_cam_xoa BEFORE DELETE ON nhat_ky
BEGIN
  SELECT RAISE(ABORT, 'nhat_ky chi them');
END;
`,
  `
-- Xoá lời gửi qua biểu mẫu lưu bút đã đóng (ADR-0007). Giữ bảng rỗng.
DELETE FROM luu_but;
`,
];

/** Đưa CSDL lên bản mới nhất. Mỗi bước nằm trong một giao dịch cùng dòng ghi số bản. */
export function nangCap(kho: DurableObjectStorage): void {
  kho.sql.exec('CREATE TABLE IF NOT EXISTS phien_ban (so INTEGER PRIMARY KEY, luc INTEGER NOT NULL) STRICT');
  const daCo = kho.sql.exec<{ so: number }>('SELECT coalesce(max(so), 0) AS so FROM phien_ban').one().so;
  LUOC_DO.slice(daCo).forEach((buoc, i) => {
    kho.transactionSync(() => {
      kho.sql.exec(buoc);
      kho.sql.exec('INSERT INTO phien_ban (so, luc) VALUES (?, ?)', daCo + i + 1, Date.now());
    });
  });
}
