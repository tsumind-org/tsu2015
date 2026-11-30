/**
 * Xoá EXIF/XMP/IPTC/chú thích khỏi ảnh trong thư mục (mặc định `src/assets`), ghi đè tại chỗ.
 *
 *   npm run xoa-exif               # xoá
 *   npm run xoa-exif -- --kiem     # chỉ kiểm, thoát mã 1 nếu còn siêu dữ liệu (dùng cho CI)
 *   npm run xoa-exif -- <thư mục>
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { xoaSieuDuLieu } from './lib/sieu-du-lieu.ts';

const DUOI = new Set(['.jpg', '.jpeg', '.png', '.gif']);

function duyet(thuMuc: string): string[] {
  const ra: string[] = [];
  for (const ten of readdirSync(thuMuc)) {
    const p = join(thuMuc, ten);
    if (statSync(p).isDirectory()) ra.push(...duyet(p));
    else if (DUOI.has(extname(ten).toLowerCase())) ra.push(p);
  }
  return ra;
}

const thamSo = process.argv.slice(2);
const chiKiem = thamSo.includes('--kiem');
const thuMuc = thamSo.find((t) => !t.startsWith('--')) ?? 'src/assets';

let loi = 0;
for (const tep of duyet(thuMuc)) {
  const goc = readFileSync(tep);
  const kq = xoaSieuDuLieu(goc);
  if (kq.daBo.length === 0) continue;
  const ten = relative(process.cwd(), tep);
  if (chiKiem) {
    console.error(`CÒN SIÊU DỮ LIỆU: ${ten} (${kq.daBo.join(', ')})`);
    loi++;
  } else {
    writeFileSync(tep, kq.du_lieu);
    console.log(`đã xoá ${kq.daBo.join(', ')}: ${ten} (${goc.length} -> ${kq.du_lieu.length} byte)`);
  }
}
if (loi > 0) {
  console.error(`${loi} ảnh còn siêu dữ liệu. Chạy: npm run xoa-exif`);
  process.exit(1);
}
console.log(chiKiem ? 'Không ảnh nào còn siêu dữ liệu.' : 'Xong.');
