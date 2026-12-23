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
