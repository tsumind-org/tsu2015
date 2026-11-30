/**
 * Cổng giao diện (P2): mã màu (hex, rgb/hsl, tên màu thông dụng trong thuộc tính) CHỈ được nằm trong
 * `src/styles/tokens.css`. Quét khối <style>, tệp .css và thuộc tính fill/stroke/color/bgcolor/style trong .astro.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const TEP_TOKEN = 'src/styles/tokens.css';
const MAU = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklch|oklab)\(/;
const THUOC_TINH = /\b(?:fill|stroke|color|bgcolor|stop-color)\s*=\s*["'](?!none|currentColor|transparent)[^"'{]+["']/;

function duyet(thuMuc: string, ra: string[] = []): string[] {
  if (!existsSync(thuMuc)) return ra;
  for (const ten of readdirSync(thuMuc)) {
    const p = join(thuMuc, ten);
    if (statSync(p).isDirectory()) duyet(p, ra);
    else ra.push(p);
  }
  return ra;
}

/** Trả danh sách lỗi `tệp:dòng: nội dung` cho một tệp nguồn. */
export function kiemTep(tep: string, noiDung: string): string[] {
  const loi: string[] = [];
  const laCss = tep.endsWith('.css');
  let trongStyle = false;
  noiDung.split('\n').forEach((dong, i) => {
    if (/<style[\s>]/.test(dong)) trongStyle = true;
    const vungCss = laCss || trongStyle;
    if (vungCss && MAU.test(dong.replace(/\/\*.*?\*\//g, ''))) loi.push(`${tep}:${i + 1}: mã màu ngoài tokens.css: ${dong.trim()}`);
    if (!laCss && !trongStyle && THUOC_TINH.test(dong)) loi.push(`${tep}:${i + 1}: thuộc tính màu cứng: ${dong.trim()}`);
    if (!laCss && /\sstyle\s*=\s*["{]/.test(dong)) loi.push(`${tep}:${i + 1}: thuộc tính style (CSP cấm inline): ${dong.trim()}`);
    if (/<\/style>/.test(dong)) trongStyle = false;
  });
  return loi;
}

export function kiemGiaoDien(goc = 'src'): string[] {
  return duyet(goc)
    .filter((p) => /\.(astro|css)$/.test(p) && p.replace(/\\/g, '/') !== TEP_TOKEN)
    .flatMap((p) => kiemTep(p, readFileSync(p, 'utf8')));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const loi = kiemGiaoDien();
  if (loi.length) {
    console.error(`kiem-giao-dien: ${loi.length} lỗi\n- ${loi.join('\n- ')}`);
    process.exit(1);
  }
  console.log('kiem-giao-dien: không có mã màu/style nội tuyến ngoài tokens.css');
}
