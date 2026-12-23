/** Mốc số bản ghi mỗi trang. Tệp riêng, không kéo zod vào mã chạy ở trình duyệt (zod thử `new Function`, bị CSP chặn). */
export const MOC_TRANG = [10, 20, 50, 100, 200] as const;

/** Quy về mốc hợp lệ gần nhất không lớn hơn (DATA_TABLE.md mục 8.1). */
export function mocTrang(giaTri: string | undefined): number {
  const n = Number(giaTri);
  return MOC_TRANG.findLast((m) => m <= n) ?? 10;
}
