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
