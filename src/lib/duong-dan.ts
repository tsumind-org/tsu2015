/**
 * Tiện ích thuần (không phụ thuộc Astro) cho route, chuyển hướng 301 từ tên tệp 2015 và ghi công ảnh.
 * Dùng chung bởi trang Astro, `scripts/sinh-chuyen-huong.ts` và Vitest.
 */

/** Route của một trang: `/<site>/` (trang chủ site) hoặc `/<site>/<duongDan>/`. */
export function duongDanTrang(site: string, duongDan: string): string {
  return duongDan ? `/${site}/${duongDan}/` : `/${site}/`;
}

/** Đường dẫn tuyệt đối của tệp 2015 trên website cũ (`Su-KTlan2/TrangChu.html` -> `/Su-KTlan2/TrangChu.html`). */
export function duongDanGoc(tepGoc: string): string {
  return `/${tepGoc.replace(/^\/+/, '')}`;
}

export interface MucChuyenHuong {
  tu: string;
  den: string;
}

/**
 * Danh sách chuyển hướng 301 từ tên tệp gốc sang route mới. Thêm biến thể chữ thường vì máy chủ 2015 (Windows/IIS)
 * không phân biệt hoa thường, còn Cloudflare `_redirects` thì có.
 */
export function danhSachChuyenHuong(trang: readonly { site: string; duongDan: string; tepGoc: string }[]): MucChuyenHuong[] {
  const ra = new Map<string, string>();
  const them = (tu: string, den: string): void => {
    const cu = ra.get(tu);
    if (cu !== undefined && cu !== den) throw new Error(`Chuyển hướng trùng nguồn ${tu}: ${cu} / ${den}`);
    ra.set(tu, den);
  };
  for (const t of [...trang].sort((a, b) => a.tepGoc.localeCompare(b.tepGoc))) {
    const den = duongDanTrang(t.site, t.duongDan);
    const tu = duongDanGoc(t.tepGoc);
    them(tu, den);
    if (tu.toLowerCase() !== tu) them(tu.toLowerCase(), den);
  }
  return [...ra].map(([tu, den]) => ({ tu, den }));
}

/** Nội dung tệp `_redirects` (Cloudflare Workers static assets). */
export function noiDungRedirects(ds: readonly MucChuyenHuong[]): string {
  const dau = '# SINH TỰ ĐỘNG bởi scripts/sinh-chuyen-huong.ts - KHÔNG sửa tay. Tên tệp website 2015 -> route Tsu 2015.\n';
  return dau + ds.map((m) => `${m.tu} ${m.den} 301`).join('\n') + '\n';
}

/** Tên tệp ảnh mở (`src/assets/goc/...`) được chèn trong thân Markdown, theo thứ tự xuất hiện, không trùng. */
export function anhTrongThan(than: string): string[] {
  const ra: string[] = [];
  for (const m of than.matchAll(/!\[[^\]]*\]\([^)]*?assets\/goc\/[a-z0-9-]+\/([a-z0-9-]+\.(?:jpe?g|png|webp|avif))\)/g)) {
    if (!ra.includes(m[1]!)) ra.push(m[1]!);
  }
  return ra;
}

/** Thân Markdown đã có tiêu đề cấp 1 (`# ...`) chưa - nếu chưa, layout chèn h1 ẩn để mỗi trang có đúng 1 h1. */
export function coTieuDeCap1(than: string): boolean {
  return /^#\s+\S/m.test(than.replace(/^```[\s\S]*?^```/gm, ''));
}

/** Tên tệp từ đường dẫn ảnh (`../assets/goc/nui-cam/x.jpg` -> `x.jpg`). */
export function tenTep(duongDan: string): string {
  return duongDan.split(/[\\/]/).pop() ?? duongDan;
}
