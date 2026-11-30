/**
 * Sinh `public/_redirects` (301 từ tên tệp website 2015 -> route mới) từ frontmatter `src/content/trang/**`.
 * `--kiem`: chỉ so sánh, lệch thì thoát 1 (chạy trong `npm run check`).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { danhSachChuyenHuong, noiDungRedirects } from '../src/lib/duong-dan.ts';
import { docTrang } from './kiem-noi-dung.ts';

const TEP = 'public/_redirects';

const trang = docTrang().map((t) => ({
  site: String(t.duLieu['site']),
  duongDan: String(t.duLieu['duongDan'] ?? ''),
  tepGoc: String(t.duLieu['tepGoc']),
}));
const moi = noiDungRedirects(danhSachChuyenHuong(trang));

if (process.argv.includes('--kiem')) {
  const cu = existsSync(TEP) ? readFileSync(TEP, 'utf8') : '';
  if (cu !== moi) {
    console.error(`sinh-chuyen-huong: ${TEP} lỗi thời - chạy \`npm run sinh-chuyen-huong\``);
    process.exit(1);
  }
  console.log(`sinh-chuyen-huong: ${TEP} khớp ${trang.length} trang`);
} else {
  writeFileSync(TEP, moi);
  console.log(`sinh-chuyen-huong: đã ghi ${TEP}`);
}
